import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import {
  RnClassName,
  DatePickerOnChange,
  DatePickerType,
  PickerInputJSX,
  PickerValue,
  PickerAnimation,
  DatePresetValue,
  DateObjectUnits,
} from "../../interface/general";
import {
  convertDateObjectToDate,
  convertDateToDateObject,
  labelFormat,
} from "@rnwonder/simple-datejs/utils";
import {
  applyDateRangeProps,
  compareObjectDate,
  handleDateRange,
} from "@rnwonder/simple-datejs/datePicker";
import { DatePicker, DatePickerProps } from "../DatePicker";
import { IPopOverPositionX, IPopOverPositionY, Popover } from "../Popover";
import {
  boolAttr,
  cn,
  isEventInside,
  resolveTranslations,
} from "../../utils";
import { SelectorProps } from "../Selector";
import { defaultSelectorProps } from "../SelectorTwo";
import { useWritableDerived } from "../../hooks/useWritableDerived";
import { useRootRef } from "../../hooks/useRootRef";

export interface DatePickerInputSJProps
  extends
    Omit<
      DatePickerProps,
      | "ref"
      | "type"
      | "value"
      | "setAllowedComponents"
      | "close"
      | "handleOnChange"
      | "showSelectorTwo"
      | "setShowSelectorTwo"
      | "setSelectorTwoProps"
      | "selectorTwoProps"
      | "yearSelectorCount"
    >,
    Pick<RnClassName, "inputWrapperClass" | "inputClass"> {
  type?: DatePickerType;
  /** Controlled value (uncontrolled when omitted). */
  value?: PickerValue;
  /** Called with every new value (a useState setter works). */
  setValue?: (value: PickerValue) => void;
  onChange?: (data: DatePickerOnChange) => void;
  componentsToAllowOutsideClick?: Array<HTMLElement>;
  renderInput?: PickerInputJSX;
  pickerPositionX?: IPopOverPositionX;
  pickerPositionY?: IPopOverPositionY;
  placeholder?: string;
  onClose?: () => void;
  onOpen?: () => void;

  inputProps?: InputHTMLAttributes<HTMLInputElement>;
  /** Text of the default input, instead of the value's label. */
  inputLabel?: string;
  inputWrapperWidth?: CSSProperties["width"];
  multipleDatesSeparator?: string;
  rangeDatesSeparator?: string;

  alwaysShowRangeStartYear?: boolean;
  formatInputLabel?: string;
  formatInputLabelRangeStart?: string;
  formatInputLabelRangeEnd?: string;
  yearSelectorCount?: number;

  portalRef?: HTMLElement;
  setPortalRef?: (el: HTMLElement | undefined) => void;

  portalContainer?: HTMLElement;

  disableOpenAnimation?: boolean;

  /** Controlled open state (uncontrolled when omitted) and its setter. */
  open?: boolean;
  setOpen?: (value: boolean) => void;
  /** Open on mount (uncontrolled). */
  defaultOpen?: boolean;
  /** Class for the popover content (around the picker). */
  popoverClass?: string;
  /** Gap in px between the input and the popover (default 0). */
  popoverOffset?: number;
  /** Open/close animation settings (`disableOpenAnimation` turns it off). */
  animation?: PickerAnimation;
  /** Make the popover as wide as the input. */
  matchInputWidth?: boolean;
  /** Close with Escape (default true). */
  closeOnEscape?: boolean;
  /** Keep Tab inside the open popover (default true). */
  trapFocus?: boolean;
  /** Close when clicking outside (default true). */
  closeOnOutsideClick?: boolean;
  /** Let users type a date in the default input. */
  allowManualInput?: boolean;
  /**
   * Parse typed text (with allowManualInput). Return undefined for invalid text.
   * Default: Date parsing; range "start - end" using rangeDatesSeparator.
   */
  parseInput?: (text: string, type: DatePickerType) => DatePresetValue | undefined;
  /** Show a calendar button next to the default input. */
  showCalendarButton?: boolean;
  calendarButtonClass?: string;
  calendarButtonIcon?: ReactNode;
}

type DateRestrictions = Pick<
  DatePickerProps,
  "minDate" | "maxDate" | "disabledDays" | "enabledDays" | "disallowSameDayRange"
>;

/** Whether the calendar would show this date as disabled. */
const isDateBlocked = (date: DateObjectUnits, rules: DateRestrictions) =>
  applyDateRangeProps({
    year: date.year!,
    month: date.month!,
    day: { value: date.day!, month: "current" },
    startDay: undefined,
    endDay: undefined,
    multipleObject: [],
    hoverRangeValue: {},
    minDate: rules.minDate,
    maxDate: rules.maxDate,
    disabledDays: rules.disabledDays,
    enabledDays: rules.enabledDays,
  }).disabled;

/**
 * Whether a typed value passes the same checks as picking it in the calendar:
 * no disabled dates, and a range that the calendar's range rules accept.
 */
const isTypedValueAllowed = (
  data: DatePickerOnChange,
  rules: DateRestrictions,
): boolean => {
  if (data.type === "single") {
    return !!data.selectedDate && !isDateBlocked(data.selectedDate, rules);
  }
  if (data.type === "multiple") {
    return (data.multipleDates || []).every((date) => !isDateBlocked(date, rules));
  }
  const { startDate: start, endDate: end } = data;
  if (!start || isDateBlocked(start, rules)) return false;
  if (!end) return true;
  if (isDateBlocked(end, rules)) return false;
  // Pick the end in the calendar after the start: the range rules (disabled
  // or unavailable days inside it, disallowSameDayRange) reject it by not
  // returning an end.
  const result = handleDateRange({
    startDay: start,
    endDay: undefined,
    year: end.year!,
    month: end.month!,
    day: { value: end.day!, month: "current" },
    disabledDays: rules.disabledDays,
    enabledDays: rules.enabledDays,
    disallowSameDayRange: rules.disallowSameDayRange,
  });
  return !!result.end && !result.initial;
};

const toDateObject = (date: Date) => ({
  year: date.getFullYear(),
  month: date.getMonth(),
  day: date.getDate(),
});

/** Default parser for typed dates (allowManualInput). */
const defaultParseInput = (
  text: string,
  type: DatePickerType,
  rangeSeparator: string,
): DatePresetValue | undefined => {
  const parseOne = (part: string, fallbackYear?: number) => {
    const trimmed = part.trim();
    if (!trimmed) return undefined;
    // A date-only ISO string is that calendar day locally (`new Date` would
    // read it as UTC midnight, the previous day west of UTC).
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (iso) {
      const [year, month, day] = [Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])];
      const date = new Date(year, month, day);
      date.setFullYear(year);
      const valid = date.getMonth() === month && date.getDate() === day;
      return valid ? { year, month, day } : undefined;
    }
    const hasYear = /\d{4}/.test(trimmed);
    const parsed = new Date(
      hasYear || fallbackYear === undefined ? trimmed : `${trimmed} ${fallbackYear}`,
    );
    return isNaN(parsed.getTime()) ? undefined : toDateObject(parsed);
  };
  if (type === "range") {
    const [startText, endText = ""] = text.split(` ${rangeSeparator.trim()} `);
    const end = parseOne(endText);
    const start = parseOne(startText, end?.year);
    return start ? { start, end } : undefined;
  }
  if (type === "single") {
    const date = parseOne(text);
    return date ? { date } : undefined;
  }
  return undefined;
};

export const DatePickerGroup = forwardRef<HTMLDivElement, DatePickerInputSJProps>(
  function DatePickerGroup(props, ref) {
    const [value, setValue] = useState<PickerValue>({
      label: "",
      value: {},
    });
    // Open state: controlled with open/setOpen, otherwise internal.
    const [internalOpen, setInternalOpen] = useState<boolean>(
      () => !!props.defaultOpen,
    );
    const isShown = props.open !== undefined ? props.open : internalOpen;
    const setIsShown = (next: boolean) => {
      if (props.open === undefined) setInternalOpen(next);
      props.setOpen?.(next);
    };
    const t = useMemo(
      () => resolveTranslations(props.translations),
      [props.translations],
    );
    // Links the input (aria-controls) to the popover (role="dialog").
    const dialogId = useId();
    // Bumped after a typed date is committed so the open picker shows it.
    const [pickerVersion, setPickerVersion] = useState(1);
    const [allowedComponents, setAllowedComponents] = useState<HTMLElement[]>(
      [],
    );
    const [showSelectorTwo, setShowSelectorTwo] = useState(false);
    const [selectorTwoProps, setSelectorTwoProps] =
      useState<SelectorProps>(defaultSelectorProps);
    const setRootRef = useRootRef(ref, props.setRef);

    // JSON of the value the picker last wrote itself. Anything else was set
    // from outside (the app called setValue), see the sync effect below.
    const ownValueKey = useRef<string | undefined>(undefined);
    const pickerValue = props.value || value;
    const setPickerValue = (next: PickerValue) => {
      ownValueKey.current = JSON.stringify(next.value);
      (props.setValue || setValue)(next);
    };

    // `external`: the dates come from a value the app set (see the sync
    // below), so the stored label can be stale and must be rebuilt.
    const handleOnChange = (data: DatePickerOnChange, external?: boolean) => {
      if (data.type === "single") {
        const dateTime = convertDateObjectToDate(data?.selectedDate || {});
        const label = labelFormat({
          date: dateTime,
          option: props?.localeOptions || {
            month: "short",
            day: "numeric",
            year: "numeric",
          },
          format: props.formatInputLabel,
          locale: props.locale,
        });
        setPickerValue({
          value: {
            selected: dateTime?.toISOString() || "",
            selectedDateObject: data?.selectedDate || {},
          },
          label,
        });
      }

      if (data.type === "range") {
        const startDateTime = data.startDate
          ? convertDateObjectToDate(data.startDate)
          : undefined;
        const endDateTime = data.endDate
          ? convertDateObjectToDate(data.endDate)
          : undefined;

        let label = "";
        const startOptions: Intl.DateTimeFormatOptions = {
          month: "short",
          day: "numeric",
          year: "numeric",
          ...(props?.localeOptions || {}),
          ...(props?.alwaysShowRangeStartYear ? {} : { year: undefined }),
        };
        const endOptions: Intl.DateTimeFormatOptions = props?.localeOptions || {
          month: "short",
          day: "numeric",
          year: "numeric",
        };
        let startDateFormatted = "";
        let endDateFormatted = "";

        if (startDateTime && endDateTime) {
          if (startDateTime.getFullYear() === endDateTime.getFullYear()) {
            if (!props.alwaysShowRangeStartYear) startOptions.year = undefined;
          } else {
            startOptions.year = "numeric";
          }
          startDateFormatted = labelFormat({
            date: startDateTime,
            option: startOptions,
            format: props.formatInputLabelRangeStart,
            locale: props.locale,
          });
          endDateFormatted = labelFormat({
            date: endDateTime,
            option: endOptions,
            format: props.formatInputLabelRangeEnd,
            locale: props.locale,
          });
        }

        if (startDateTime && !endDateTime) {
          startDateFormatted = labelFormat({
            date: startDateTime,
            option: startOptions,
            format: props.formatInputLabelRangeStart,
            locale: props.locale,
          });
        }

        if (!startDateTime && endDateTime) {
          endDateFormatted = labelFormat({
            date: endDateTime,
            option: endOptions,
            format: props.formatInputLabelRangeEnd,
            locale: props.locale,
          });
        }
        label = `${startDateFormatted} ${
          props.rangeDatesSeparator || "-"
        } ${endDateFormatted}`;
        setPickerValue({
          value: {
            start: startDateTime?.toISOString() || "",
            startDateObject: data?.startDate || {},
            end: endDateTime?.toISOString() || "",
            endDateObject: data?.endDate || {},
          },
          label,
        });
      }

      if (data.type === "multiple") {
        const newMultipleDateObject = data.multipleDates || [];

        if (!external) {
          const savedMultipleDateObject =
            pickerValue.value.multipleDateObject || [];
          if (!pickerValue.label && newMultipleDateObject.length === 0) return;
          const sameDates =
            savedMultipleDateObject.length === newMultipleDateObject.length &&
            savedMultipleDateObject.every((date, index) =>
              compareObjectDate(date, newMultipleDateObject[index]),
            );
          if (sameDates && pickerValue.label) return;
        }

        const inputLabelValue = newMultipleDateObject.map((date) => {
          const dateTime = convertDateObjectToDate(date);
          return labelFormat({
            date: dateTime,
            option: props?.localeOptions || {
              month: "short",
              day: "numeric",
              year: "numeric",
            },
            format: props.formatInputLabel,
            locale: props.locale,
          });
        });

        const newMultipleDateISO = newMultipleDateObject.map(
          (date) => convertDateObjectToDate(date)?.toISOString() || "",
        );

        const arrangeDateISO = newMultipleDateISO.sort((a, b) => {
          return a.localeCompare(b);
        });

        // Copy first: sorting in place would reorder the caller's array.
        const arrangeDateObject = [...newMultipleDateObject].sort((a, b) => {
          const isoA = convertDateObjectToDate(a)?.toISOString() || "";
          const isoB = convertDateObjectToDate(b)?.toISOString() || "";
          return isoA.localeCompare(isoB);
        });

        setPickerValue({
          value: {
            multiple: arrangeDateISO,
            multipleDateObject: arrangeDateObject,
          },
          label: inputLabelValue.join(props.multipleDatesSeparator || ", "),
        });
      }
    };

    const handleChildrenClick = () => {
      setIsShown(true);
    };

    const renderCustomJSX = (renderJSX?: PickerInputJSX) => {
      if (!renderJSX) return undefined;
      if (typeof renderJSX === "function") {
        return (
          <>
            {renderJSX({
              value: pickerValue,
              showDate: handleChildrenClick,
            })}
          </>
        );
      }
      return <>{renderJSX}</>;
    };

    const inputJSX = renderCustomJSX(props.renderInput);

    /**
     * Rebuild the label and ISO strings of a value the picker didn't write.
     * Returns false when the value holds no date.
     */
    const syncFromValue = (
      valueData: PickerValue["value"],
      external?: boolean,
    ) => {
      if (valueData.selected || valueData.selectedDateObject) {
        const selectedDate = valueData.selected
          ? convertDateToDateObject(new Date(valueData.selected))
          : valueData.selectedDateObject;

        handleOnChange({ type: "single", selectedDate }, external);
        return true;
      }

      if (valueData.start || valueData.startDateObject) {
        const startDate = valueData.start
          ? convertDateToDateObject(new Date(valueData.start))
          : valueData.startDateObject;

        const endDate = valueData.end
          ? convertDateToDateObject(new Date(valueData.end))
          : valueData.endDateObject;

        handleOnChange({ type: "range", startDate, endDate }, external);
        return true;
      }

      if (valueData.multiple || valueData.multipleDateObject) {
        const multipleDateObject = valueData.multipleDateObject?.length
          ? valueData.multipleDateObject
          : valueData.multiple
            ? valueData.multiple.map((date) =>
                convertDateToDateObject(new Date(date)),
              )
            : undefined;

        if (!multipleDateObject?.length) return false;

        handleOnChange(
          { type: "multiple", multipleDates: multipleDateObject },
          external,
        );
        return true;
      }
      return false;
    };

    // Initial value: build its label and ISO strings. Later changes: a value
    // the picker wrote itself is skipped; one set from outside (the app
    // called setValue) gets its label rebuilt, and an open picker is
    // remounted so the calendar shows it. `seenKey` makes each value run
    // once (StrictMode runs effects twice; a parent may pass a new object
    // with the same dates on every render).
    const valueKey = JSON.stringify(pickerValue.value);
    const seenKey = useRef<string | undefined>(undefined);
    useEffect(() => {
      if (seenKey.current === valueKey) return;
      const first = seenKey.current === undefined;
      seenKey.current = valueKey;
      if (first) {
        ownValueKey.current = valueKey;
        syncFromValue(pickerValue.value);
        return;
      }
      if (valueKey === ownValueKey.current) return;
      ownValueKey.current = valueKey;
      const hasDate = syncFromValue(pickerValue.value, true);
      // Cleared from outside: drop a label left over from the old dates.
      if (!hasDate && pickerValue.label) {
        setPickerValue({ value: pickerValue.value, label: "" });
      }
      setPickerVersion((n) => n + 1);
    }, [valueKey]);

    const currentLabel =
      props.inputLabel || props.value?.label || value.label;
    // Typed text (allowManualInput); resets whenever the label or the value
    // changes, even to the same dates (Solid re-derives it on every write to
    // the value signal). A new source object marks each reset.
    const draftSource = useMemo(
      () => ({ text: currentLabel }),
      [currentLabel, pickerValue],
    );
    const [draftState, setDraftState] = useWritableDerived(draftSource);
    const draft = draftState.text;
    const setDraft = (text: string) => setDraftState({ text });

    const commitTypedValue = (text: string) => {
      const type = props.type || "single";
      if (text.trim() === currentLabel.trim()) return;
      const parsed = props.parseInput
        ? props.parseInput(text, type)
        : defaultParseInput(text, type, props.rangeDatesSeparator || "-");
      if (!parsed) {
        setDraft(currentLabel);
        return;
      }
      let data: DatePickerOnChange | undefined;
      if (type === "single" && parsed.date) {
        data = { type: "single", selectedDate: parsed.date };
      } else if (type === "range" && parsed.start) {
        data = { type: "range", startDate: parsed.start, endDate: parsed.end };
      } else if (type === "multiple" && parsed.dates) {
        data = { type: "multiple", multipleDates: parsed.dates };
      }
      if (!data || !isTypedValueAllowed(data, props)) {
        setDraft(currentLabel);
        return;
      }
      handleOnChange(data);
      props.onChange?.(data);
      setPickerVersion((n) => n + 1);
    };

    // The native `change` event (commit on leaving the field), as in Solid:
    // React's onChange fires on every keystroke.
    const [inputEl, setInputEl] = useState<HTMLInputElement | null>(null);
    const latest = useRef({ props, commitTypedValue });
    latest.current = { props, commitTypedValue };
    useEffect(() => {
      if (!inputEl) return;
      const onNativeChange = (e: Event) => {
        if (latest.current.props.allowManualInput) {
          latest.current.commitTypedValue(
            (e.currentTarget as HTMLInputElement).value,
          );
        }
      };
      inputEl.addEventListener("change", onNativeChange);
      return () => inputEl.removeEventListener("change", onNativeChange);
    }, [inputEl]);

    // The input's text is set as a property, like Solid does: a controlled
    // React input would also write a `value` attribute.
    const inputText = props.allowManualInput ? draft : currentLabel;
    useLayoutEffect(() => {
      if (inputEl && inputEl.value !== inputText) inputEl.value = inputText;
    }, [inputEl, inputText]);

    const { className: inputPropsClass, ...inputProps } =
      props.inputProps || {};

    return (
      <Popover
        isShown={isShown}
        setIsShown={setIsShown}
        onClose={() => {
          setAllowedComponents([]);
          setShowSelectorTwo(false);
          setSelectorTwoProps(defaultSelectorProps);
          props.onClose?.();
        }}
        disableOpenAnimation={props.disableOpenAnimation}
        animation={props.animation}
        offset={props.popoverOffset}
        useRefWidth={props.matchInputWidth}
        contentClassName={props.popoverClass}
        closeOnEscape={props.closeOnEscape}
        trapFocus={props.trapFocus}
        id={dialogId}
        ariaLabel={t.calendar}
        onOpen={() => {
          props.onOpen?.();
        }}
        content={({ close }: { close: () => void }) => (
          <DatePicker
            key={pickerVersion}
            {...props}
            type={props.type || "single"}
            value={pickerValue.value}
            handleOnChange={handleOnChange}
            onChange={props.onChange}
            maxDate={props.maxDate}
            minDate={props.minDate}
            setAllowedComponents={setAllowedComponents}
            close={close}
            yearSelectorCount={props.yearSelectorCount || 20}
            setShowSelectorTwo={setShowSelectorTwo}
            showSelectorTwo={showSelectorTwo}
            setSelectorTwoProps={setSelectorTwoProps}
            selectorTwoProps={selectorTwoProps}
            locale={props.locale || "en-US"}
            setRef={setRootRef}
          />
        )}
        portalContainer={props.portalContainer}
        onClickOutside={(e, setShown) => {
          if (props.closeOnOutsideClick === false) return;
          if (
            allowedComponents
              .concat(props.componentsToAllowOutsideClick || [])
              ?.some(
                (component) => !!e && !!component && isEventInside(e, component),
              )
          ) {
            return;
          }
          setShown?.(false);
        }}
        positionX={props.pickerPositionX}
        positionY={props.pickerPositionY}
        zIndex={props.zIndex}
        handleChildrenClick={inputJSX ? () => {} : undefined}
        width={props.inputWrapperWidth}
        className={cn(props.inputWrapperClass, "date-picker-input-wrapper")}
      >
        <div
          className={cn(
            "date-picker-input-area",
            props.showCalendarButton && "rn-flex rn-items-center rn-gap-x-1",
          )}
          data-date-picker-input-area="true"
          data-scope="date-picker"
          data-part="control"
        >
          {inputJSX}

          {!inputJSX && (
            <input
              ref={setInputEl}
              readOnly={!props.allowManualInput}
              type={"text"}
              data-scope="date-picker"
              data-part="input"
              role="combobox"
              aria-label={t.input}
              aria-haspopup={"dialog"}
              aria-expanded={boolAttr(isShown)}
              aria-controls={isShown ? dialogId : undefined}
              placeholder={props.placeholder}
              onChange={(e) => {
                if (props.allowManualInput) setDraft(e.currentTarget.value);
              }}
              onKeyDown={(e) => {
                if (props.allowManualInput && e.key === "Enter") {
                  commitTypedValue(e.currentTarget.value);
                }
              }}
              data-type={"date-picker-input"}
              {...inputProps}
              className={cn(
                `date-picker-input rn-w-full rn-px-1`,
                inputPropsClass,
                props.inputClass,
              )}
            />
          )}

          {props.showCalendarButton && (
            <button
              type="button"
              className={cn(
                "date-picker-calendar-trigger rn-flex rn-h-8 rn-w-8 rn-flex-shrink-0 rn-cursor-pointer rn-items-center rn-justify-center rn-rounded-md rn-border rn-border-solid rn-border-dp-border rn-bg-dp-surface rn-text-dp-text",
                props.calendarButtonClass,
              )}
              data-type={"date-picker-calendar-trigger"}
              aria-label={t.openCalendar}
              aria-haspopup={"dialog"}
              aria-expanded={boolAttr(isShown)}
              aria-controls={isShown ? dialogId : undefined}
            >
              {props.calendarButtonIcon || (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" />
                  <path d="M16 3v4" />
                  <path d="M8 3v4" />
                  <path d="M4 11h16" />
                  <path d="M11 15h1" />
                  <path d="M12 15v3" />
                </svg>
              )}
            </button>
          )}
        </div>
      </Popover>
    );
  },
);
