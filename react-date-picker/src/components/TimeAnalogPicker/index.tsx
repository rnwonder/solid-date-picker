import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useIsomorphicLayoutEffect } from "../../hooks/useIsomorphicLayoutEffect";
import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import { IPopOverPositionX, IPopOverPositionY, Popover } from "../Popover";
import { ITimeAnalogGroupProps, TimeAnalogGroup } from "../TimeAnalogGroup";
import {
  TimeInputJSX,
  TimeMeridiem,
  ITimePickerFormat,
  TimeValue,
  PickerAnimation,
} from "../../interface/general";
import {
  boolAttr,
  buildTimeLabel,
  cn,
  defaultParseTime,
  from24Hour,
  isTimeDisabled,
  resolveTimeTranslations,
} from "../../utils";
import { convert12HourTo24Hour } from "@rnwonder/simple-datejs/utils";
import { useWritableDerived } from "../../hooks/useWritableDerived";

export interface ITimeAnalogPickerProps
  extends Omit<
    ITimeAnalogGroupProps,
    "handleTimeChange" | "value" | "close" | "setIsShown"
  > {
  /** Controlled value (uncontrolled when omitted). */
  value?: TimeValue;
  /** Called with every new value (a useState setter works). */
  setValue?: (value: TimeValue) => void;
  onClose?: () => void;
  onOpen?: () => void;

  /** Text of the default input, instead of the value's label. */
  inputLabel?: string;
  placeholder?: string;
  inputClass?: string;
  inputWrapperClass?: string;

  renderInput?: TimeInputJSX;
  pickerPositionX?: IPopOverPositionX;
  pickerPositionY?: IPopOverPositionY;

  inputProps?: InputHTMLAttributes<HTMLInputElement>;
  inputWrapperWidth?: CSSProperties["width"];
  zIndex?: number;

  /** Custom input label (time is 24-hour). Default: "03:30 PM" style labels. */
  formatLabel?: (time: ITimePickerFormat, meridiem: TimeMeridiem) => string;
  /** Controlled open state (uncontrolled when omitted) and its setter. */
  open?: boolean;
  setOpen?: (value: boolean) => void;
  /** Open on mount (uncontrolled). */
  defaultOpen?: boolean;
  /** Class for the popover content around the picker. */
  popoverClass?: string;
  /** Gap in px between the input and the popover. */
  popoverOffset?: number;
  /** Open/close animation settings. */
  animation?: PickerAnimation;
  /** Turn off the open/close animation. */
  disableOpenAnimation?: boolean;
  /** Make the popover as wide as the input. */
  matchInputWidth?: boolean;
  /** Close with Escape (default true). */
  closeOnEscape?: boolean;
  /** Keep Tab inside the open popover (default true). */
  trapFocus?: boolean;
  /** Close when clicking outside (default true). */
  closeOnOutsideClick?: boolean;
  /** Let users type a time ("3:30 PM", "15:30"); committed on Enter / blur. */
  allowManualInput?: boolean;
  /** Custom parser for typed text; return a 24-hour time or undefined. */
  parseInput?: (text: string) => ITimePickerFormat | undefined;
  /** Clock button next to the default input. */
  showClockButton?: boolean;
  clockButtonClass?: string;
  clockButtonIcon?: ReactNode;
  /** Clear button in the default input when a time is set. */
  clearable?: boolean;
  clearButtonClass?: string;
}

const TimeAnalogPicker = (props: ITimeAnalogPickerProps) => {
  // Open state: controlled with open/setOpen, otherwise internal.
  const [internalOpen, setInternalOpen] = useState<boolean>(
    () => !!props.defaultOpen,
  );
  const isShown = props.open !== undefined ? props.open : internalOpen;
  const setIsShown = (next: boolean) => {
    if (props.open === undefined) setInternalOpen(next);
    props.setOpen?.(next);
  };
  const [value, setValue] = useState<TimeValue>({
    value: {},
    label: "",
  });
  // Bumped after a typed / cleared value so the open clock shows it.
  const [version, setVersion] = useState(1);
  const t = useMemo(
    () => resolveTimeTranslations(props.translations),
    [props.translations],
  );
  // Links the input (aria-controls) to the popover (role="dialog").
  const dialogId = useId();

  const makeLabel = (time: ITimePickerFormat, meridiem: TimeMeridiem) => {
    if (props.formatLabel) {
      return props.formatLabel(
        {
          ...time,
          hour:
            time.hour !== undefined
              ? convert12HourTo24Hour(time.hour, meridiem)
              : undefined,
        },
        meridiem,
      );
    }
    return buildTimeLabel({
      time,
      meridiem,
      allowedView: props.allowedView,
      t,
      hourCycle: props.hourCycle,
    });
  };

  // JSON of the value the picker last wrote itself. Anything else was set from
  // outside (the app called setValue), see the sync effect below.
  const ownValueKey = useRef<string | undefined>(undefined);
  const pickerValue = props.value || value;
  const setPickerValue = (next: TimeValue) => {
    ownValueKey.current = JSON.stringify(next.value);
    (props.setValue || setValue)(next);
  };

  const handleTimeChange = (
    time: ITimePickerFormat,
    meridiem: TimeMeridiem,
  ) => {
    setPickerValue({
      value: {
        ...time,
        hour:
          time.hour !== undefined
            ? convert12HourTo24Hour(time.hour, meridiem)
            : undefined,
      },
      label: makeLabel(time, meridiem),
    });
  };

  const currentLabel =
    props.inputLabel || props.value?.label || value.label;
  // Typed text (allowManualInput); resets whenever the label or the value
  // changes (Solid re-derives it on every write to the value signal).
  const [draft, setDraft] = useWritableDerived<string>(currentLabel, [
    currentLabel,
    pickerValue,
  ]);

  const setTime24 = (time: ITimePickerFormat) => {
    const meridiem: TimeMeridiem =
      time.hour !== undefined ? from24Hour(time.hour).meridiem : "AM";
    handleTimeChange(
      {
        ...time,
        hour: time.hour !== undefined ? from24Hour(time.hour).hour : undefined,
      },
      meridiem,
    );
    props.onChange?.(time);
    setVersion((n) => n + 1);
  };

  const commitTypedValue = (text: string) => {
    if (text.trim() === currentLabel.trim()) return;
    const parsed = props.parseInput
      ? props.parseInput(text)
      : defaultParseTime(text);
    const allowed = props.allowedView || ["hour", "minute"];
    const invalid =
      !parsed ||
      (["hour", "minute", "second"] as const).some(
        (view) => allowed.includes(view) && parsed[view] === undefined,
      ) ||
      isTimeDisabled(parsed, "second", props) ||
      (parsed.minute !== undefined &&
        isTimeDisabled(parsed, "minute", props));
    if (invalid) {
      setDraft(currentLabel);
      return;
    }
    const time: ITimePickerFormat = {};
    for (const view of ["hour", "minute", "second"] as const) {
      if (allowed.includes(view)) time[view] = parsed![view];
    }
    setTime24(time);
  };

  const clear = () => {
    setPickerValue({ value: {}, label: "" });
    props.onChange?.({});
    setDraft("");
    setVersion((n) => n + 1);
  };

  /**
   * Rebuild the label of a value the picker didn't write (time is 24-hour).
   * A value with no time clears a leftover label.
   */
  const syncFromValue = (current: TimeValue) => {
    const time = current.value || {};
    const hasTime =
      time.hour !== undefined ||
      time.minute !== undefined ||
      time.second !== undefined;
    if (!hasTime) {
      if (current.label) setPickerValue({ value: time, label: "" });
      return;
    }
    const meridiem: TimeMeridiem =
      time.hour !== undefined ? from24Hour(time.hour).meridiem : "AM";
    handleTimeChange(
      {
        ...time,
        hour: time.hour !== undefined ? from24Hour(time.hour).hour : undefined,
      },
      meridiem,
    );
  };

  // Initial value: build its label. Later changes: a value the picker wrote
  // itself is skipped; one set from outside gets its label rebuilt, and an
  // open clock is remounted to show it. `seenKey` makes each value run once
  // (StrictMode runs effects twice; a parent may pass a new object with the
  // same time on every render).
  const valueKey = JSON.stringify(pickerValue.value);
  const seenKey = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (seenKey.current === valueKey) return;
    const first = seenKey.current === undefined;
    seenKey.current = valueKey;
    if (first) {
      ownValueKey.current = valueKey;
      syncFromValue(pickerValue);
      return;
    }
    if (valueKey === ownValueKey.current) return;
    ownValueKey.current = valueKey;
    syncFromValue(pickerValue);
    setVersion((n) => n + 1);
  }, [valueKey]);

  const renderCustomJSX = (renderJSX?: TimeInputJSX) => {
    if (!renderJSX) return undefined;
    if (typeof renderJSX === "function") {
      return (
        <>
          {renderJSX({
            value: pickerValue,
            showTime: () => setIsShown(true),
          })}
        </>
      );
    }
    return <>{renderJSX}</>;
  };

  const inputJSX = renderCustomJSX(props.renderInput);
  const withButtons = props.showClockButton || props.clearable;

  // The native `change` event (commit on leaving the field), as in Solid:
  // React's onChange fires on every keystroke.
  const [inputEl, setInputEl] = useState<HTMLInputElement | null>(null);
  const latest = useRef({ props, commitTypedValue });
  useIsomorphicLayoutEffect(() => {
    latest.current = { props, commitTypedValue };
  });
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
  useIsomorphicLayoutEffect(() => {
    if (inputEl && inputEl.value !== inputText) inputEl.value = inputText;
  }, [inputEl, inputText]);

  const { className: inputPropsClass, ...inputProps } = props.inputProps || {};

  return (
    <Popover
      isShown={isShown}
      setIsShown={setIsShown}
      handleChildrenClick={inputJSX ? () => {} : undefined}
      onClose={() => {
        props.onClose?.();
      }}
      onOpen={() => {
        props.onOpen?.();
      }}
      onClickOutside={
        props.closeOnOutsideClick === false ? () => {} : undefined
      }
      content={({ close }: { close: () => void }) => (
        <TimeAnalogGroup
          key={version}
          {...props}
          value={pickerValue.value}
          handleTimeChange={handleTimeChange}
          close={close}
          setIsShown={setIsShown}
        />
      )}
      positionX={props.pickerPositionX}
      positionY={props.pickerPositionY}
      zIndex={props.zIndex}
      width={props.inputWrapperWidth}
      className={cn(props.inputWrapperClass, "time-picker-input-wrapper")}
      contentClassName={props.popoverClass}
      offset={props.popoverOffset}
      animation={props.animation}
      disableOpenAnimation={props.disableOpenAnimation}
      useRefWidth={props.matchInputWidth}
      closeOnEscape={props.closeOnEscape}
      trapFocus={props.trapFocus}
      id={dialogId}
      ariaLabel={t.timePicker}
    >
      <div
        className={cn(
          "time-picker-input-area",
          withButtons && "rn-flex rn-items-center rn-gap-x-1",
        )}
        data-time-picker-input-area="true"
        data-scope="time-picker"
        data-part="control"
      >
        {inputJSX}

        {!inputJSX && (
          <input
            ref={setInputEl}
            readOnly={!props.allowManualInput}
            data-scope="time-picker"
            data-type={"time-picker-input"}
            data-part="input"
            role="combobox"
            aria-label={t.input}
            aria-haspopup={"dialog"}
            aria-expanded={boolAttr(isShown)}
            aria-controls={isShown ? dialogId : undefined}
            placeholder={props.placeholder}
            type="text"
            onChange={(e) => {
              if (props.allowManualInput) setDraft(e.currentTarget.value);
            }}
            onKeyDown={(e) => {
              if (props.allowManualInput && e.key === "Enter") {
                commitTypedValue(e.currentTarget.value);
              }
            }}
            {...inputProps}
            className={cn(
              `time-picker-input rn-w-full rn-px-1`,
              inputPropsClass,
              props.inputClass,
            )}
          />
        )}

        {props.clearable && currentLabel && (
          <button
            type="button"
            className={cn(
              "time-picker-clear-btn rn-flex rn-h-6 rn-w-6 rn-flex-shrink-0 rn-cursor-pointer rn-items-center rn-justify-center rn-rounded-full rn-border-0 rn-bg-transparent rn-text-dp-text-muted",
              props.clearButtonClass,
            )}
            data-type={"time-picker-clear-btn"}
            aria-label={t.clear}
            onClick={(e) => {
              // Clear without opening the popover.
              e.stopPropagation();
              clear();
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}

        {props.showClockButton && (
          <button
            type="button"
            className={cn(
              "time-picker-clock-trigger rn-flex rn-h-8 rn-w-8 rn-flex-shrink-0 rn-cursor-pointer rn-items-center rn-justify-center rn-rounded-md rn-border rn-border-solid rn-border-dp-border rn-bg-dp-surface rn-text-dp-text",
              props.clockButtonClass,
            )}
            data-type={"time-picker-clock-trigger"}
            aria-label={t.openClock}
            aria-haspopup={"dialog"}
            aria-expanded={boolAttr(isShown)}
            aria-controls={isShown ? dialogId : undefined}
          >
            {props.clockButtonIcon || (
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
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 3" />
              </svg>
            )}
          </button>
        )}
      </div>
    </Popover>
  );
};

export default TimeAnalogPicker;
