import {
  Accessor,
  createEffect,
  createMemo,
  createSignal,
  onFlush,
  onSettled,
  Setter,
  Show,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { TimeAnalog } from "../TimeAnalog";
import { TimeColumns } from "../TimeColumns";
import {
  TimeMeridiem,
  ITimePickerFormat,
  TimeView,
  TimeClassName,
  TimeHourCycle,
  TimePickerVariant,
  TimeNumberRenderProps,
  TimePickerTranslations,
  ColorScheme,
  Locale,
} from "../../interface/general";
import { TimeAnalogGroupTop } from "../TimeAnalogGroupTop";
import { TimeAnalogBottom } from "../TimeAnalogBottom";
import {
  buildTimeLabel,
  cn,
  isTimeDisabled,
  resolveTimeTranslations,
  to24Hour,
} from "../../utils";
import {
  convert12HourTo24Hour,
  convert24HourTo12Hour,
  getAmPm,
  getCurrentTime,
} from "@rnwonder/simple-datejs/utils";

interface IRenderTimeJSXProps {
  view: Accessor<TimeView>;
  setView: Setter<TimeView>;
  meridiem: Accessor<TimeMeridiem>;
  setMeridiem: Setter<TimeMeridiem>;
  handleNext: () => void;
  handlePrev: () => void;
  time: Accessor<ITimePickerFormat | undefined>;
}

export type IRenderTimeJSX =
  | JSX.Element
  | ((props: IRenderTimeJSXProps) => JSX.Element);

/** Options shared by the time picker and the inline clock. */
export interface TimeClockOptions extends TimeClassName {
  allowedView?: TimeView[];
  onChange?: (time: ITimePickerFormat) => void;
  /** Fired once the last allowed view is picked (not on every drag step). */
  onCommit?: (time: ITimePickerFormat) => void;
  setCurrentTimeOnOpen?: boolean;
  arrowsColor?: string;
  prevIcon?: JSX.Element;
  nextIcon?: JSX.Element;
  shouldCloseOnSelect?: boolean;
  hideTopArea?: boolean;
  hideBottomArea?: boolean;
  /** Hide the "HH" / "MM" / "SS" label in the top area. */
  hideViewLabel?: boolean;
  setAllowedComponents?: Setter<HTMLElement[]>;
  topAreaJSX?: IRenderTimeJSX;
  bottomAreaJSX?: IRenderTimeJSX;
  leftAreaJSX?: IRenderTimeJSX;
  rightAreaJSX?: IRenderTimeJSX;
  noButtonAnimation?: boolean;
  /** 12 (default, with AM/PM) or 24 (inner ring 13 to 00, no AM/PM). */
  hourCycle?: TimeHourCycle;
  /** "analog" clock (default) or scrollable "columns". */
  variant?: TimePickerVariant;
  /** Clock diameter in px (default 237). Also the columns' height. */
  clockSize?: number;
  /** Only minutes / seconds that are multiples of this can be picked. */
  minuteStep?: number;
  secondStep?: number;
  /** Earliest / latest selectable time (24-hour values). */
  minTime?: ITimePickerFormat;
  maxTime?: ITimePickerFormat;
  /** Return true to disable a (partial, 24-hour) time. */
  disabledTimes?: (time: ITimePickerFormat) => boolean;
  /** Locale for the clock's digits (numbering systems such as ar-EG work). */
  locale?: Locale;
  /** Custom content of each clock number. */
  renderNumber?: (props: TimeNumberRenderProps) => JSX.Element;
  /** Every user-facing string. */
  translations?: Partial<TimePickerTranslations>;
  /** Force light/dark for this picker, or follow the system setting. */
  colorScheme?: ColorScheme;
  /** Selected number / hand / active AM-PM colour (sets --rn-tp-hand). */
  primaryColor?: string;
  /** Text colour on the selected number / AM-PM (sets --rn-tp-hand-text). */
  primaryTextColor?: string;
  /** Background of the picker (sets --rn-dp-surface on it). */
  backgroundColor?: string;
}

export interface ITimeAnalogGroupProps extends TimeClockOptions {
  value: ITimePickerFormat;
  handleTimeChange: (time: ITimePickerFormat, meridiem: TimeMeridiem) => void;
  close: () => void;
  setIsShown: Setter<boolean>;
}

export const TimeAnalogGroup = (props: ITimeAnalogGroupProps) => {
  const allowedView = createMemo<TimeView[]>(
    () => props.allowedView || ["hour", "minute"],
  );
  const t = createMemo(() => resolveTimeTranslations(props.translations));
  const is24 = () => props.hourCycle === 24;
  // Writable derived signal: the initial view follows `allowedView`.
  const [view, setView] = createSignal<TimeView>(() => {
    const allowed = props.allowedView;
    if (!allowed?.includes("hour") && allowed?.includes("minute")) {
      return "minute";
    }
    if (
      !allowed?.includes("hour") &&
      !allowed?.includes("minute") &&
      allowed?.includes("second")
    ) {
      return "second";
    }
    return "hour";
  });
  const [meridiem, setMeridiem] = createSignal<TimeMeridiem>("AM");
  const [selectedHour, setSelectedHour] = createSignal<number>();
  const [selectedMinute, setSelectedMinute] = createSignal<number>();
  const [selectedSeconds, setSelectedSeconds] = createSignal<number>();
  const time = createMemo<ITimePickerFormat | undefined>(() => ({
    hour:
      selectedHour() !== undefined
        ? convert12HourTo24Hour(selectedHour()!, meridiem())
        : undefined,
    minute: selectedMinute(),
    second: selectedSeconds(),
  }));

  // colorScheme="system": follow prefers-color-scheme.
  const [prefersDark, setPrefersDark] = createSignal(false);
  onSettled(() => {
    if (props.colorScheme !== "system") return;
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setPrefersDark(media.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    media.addEventListener?.("change", listener);
    return () => media.removeEventListener?.("change", listener);
  });
  const colorScheme = () =>
    props.colorScheme === "system"
      ? prefersDark()
        ? "dark"
        : "light"
      : props.colorScheme;

  // Set the initial selection from the value (or the current time).
  onSettled(() => {
    let currentTime: any = {};

    if (props.setCurrentTimeOnOpen) {
      currentTime = getCurrentTime();
    }
    const allowed = allowedView();

    if (allowed.includes("hour")) {
      if (props.value.hour === undefined) {
        if (!props.setCurrentTimeOnOpen) return;
        setSelectedHour(currentTime.hour);
        setMeridiem(currentTime.meridiem);
      } else {
        setMeridiem(getAmPm(props.value.hour));
        setSelectedHour(convert24HourTo12Hour(props.value.hour));
      }
    }

    if (allowed.includes("minute")) {
      if (props.value.minute === undefined) {
        if (!props.setCurrentTimeOnOpen) return;
        setSelectedMinute(currentTime.minute);
      } else {
        setSelectedMinute(props.value.minute);
      }
    }

    if (allowed.includes("second")) {
      if (props.value.second === undefined) {
        if (!props.setCurrentTimeOnOpen) return;
        setSelectedSeconds(currentTime.second);
      } else {
        setSelectedSeconds(props.value.second);
      }
    }

    if (allowed.includes("hour")) return;
    if (allowed.includes("minute")) {
      setView("minute");
      return;
    }
    if (allowed.includes("second")) {
      setView("second");
    }
  });

  // Emit whenever the selection changes and something is selected.
  createEffect(
    () => ({
      hour: selectedHour(),
      minute: selectedMinute(),
      second: selectedSeconds(),
      meridiem: meridiem(),
    }),
    (selected) => {
      if (
        selected.hour === undefined &&
        selected.minute === undefined &&
        selected.second === undefined
      )
        return;
      props.onChange?.({
        hour:
          selected.hour !== undefined
            ? convert12HourTo24Hour(selected.hour, selected.meridiem)
            : undefined,
        minute: selected.minute,
        second: selected.second,
      });

      props.handleTimeChange(
        {
          hour: selected.hour,
          minute: selected.minute,
          second: selected.second,
        },
        selected.meridiem,
      );
    },
  );

  // The last allowed view was picked: commit (and close if asked).
  const commit = () => {
    // After the pending flush, so the final selection's onChange runs first.
    onFlush(() => {
      const final = untrack(time) || {};
      if (isFullTimeDisabled(final)) return;
      props.onCommit?.(final);
      // close() (not setIsShown) so a keyboard commit returns focus to the input.
      if (props.shouldCloseOnSelect) props.close?.();
    });
  };

  const handleNext = () => {
    if (view() === "hour" && allowedView().includes("minute")) {
      setView("minute");
      return;
    }
    if (view() === "minute" && allowedView().includes("second")) {
      setView("second");
      return;
    }
    commit();
  };

  const handlePrev = () => {
    if (view() === "second" && allowedView().includes("minute")) {
      setView("minute");
      return;
    }
    if (view() === "minute" && allowedView().includes("hour")) {
      setView("hour");
    }
  };

  const lastView = () => {
    const allowed = allowedView();
    return allowed.includes("second")
      ? "second"
      : allowed.includes("minute")
        ? "minute"
        : "hour";
  };

  // Whether a value of a view can't be picked. Hour values are 12-hour (0 = 12)
  // or 24-hour depending on hourCycle.
  const isDisabled = (pickView: TimeView, value: number) => {
    if (
      !props.minTime &&
      !props.maxTime &&
      !props.disabledTimes &&
      !(props.minuteStep && props.minuteStep > 1) &&
      !(props.secondStep && props.secondStep > 1)
    ) {
      return false;
    }
    const hour24 = to24Hour(selectedHour(), meridiem());
    // The whole time this pick would give, with the other fields already chosen.
    const candidate: ITimePickerFormat =
      pickView === "hour"
        ? {
            hour: is24() ? value : convert12HourTo24Hour(value, meridiem()),
            minute: selectedMinute(),
            second: selectedMinute() === undefined ? undefined : selectedSeconds(),
          }
        : pickView === "minute"
          ? { hour: hour24, minute: value, second: selectedSeconds() }
          : { hour: hour24, minute: selectedMinute(), second: value };
    if (!allowedView().includes("hour")) delete candidate.hour;
    return isTimeDisabled(candidate, pickView, props);
  };

  const hasTimeLimits = () =>
    !!(props.minTime || props.maxTime || props.disabledTimes);

  /** Whether a complete 24-hour time breaks minTime, maxTime or disabledTimes. */
  const isFullTimeDisabled = (full: ITimePickerFormat) => {
    if (!hasTimeLimits()) return false;
    const candidate = { ...full };
    if (!allowedView().includes("hour")) delete candidate.hour;
    // "hour": no step checks, those belong to the minute/second views.
    return isTimeDisabled(candidate, "hour", props);
  };

  /**
   * AM/PM changed on its own (buttons, A/P keys, the meridiem column). If the
   * current hour isn't allowed in the other half of the day, move to the
   * closest hour there that is, so the time stays valid but the other half
   * stays reachable. Nothing changes when no hour there is allowed.
   */
  const changeMeridiem = (next: TimeMeridiem) => {
    const hour = untrack(selectedHour);
    if (hour === undefined) {
      setMeridiem(next);
      return;
    }
    const minute = untrack(selectedMinute);
    const second = untrack(selectedSeconds);
    const fits = (hour12: number) =>
      !isFullTimeDisabled({
        hour: convert12HourTo24Hour(hour12, next),
        minute,
        second,
      });
    if (fits(hour)) {
      setMeridiem(next);
      return;
    }
    const wanted = convert12HourTo24Hour(hour, next);
    const closest = Array.from({ length: 12 }, (_, i) => i + 1)
      .filter(fits)
      .sort(
        (a, b) =>
          Math.abs(convert12HourTo24Hour(a, next) - wanted) -
          Math.abs(convert12HourTo24Hour(b, next) - wanted),
      )[0];
    if (closest === undefined) return;
    setSelectedHour(closest);
    setMeridiem(next);
  };

  const selectedLabel = () => {
    const current = time();
    if (
      selectedHour() === undefined &&
      selectedMinute() === undefined &&
      selectedSeconds() === undefined
    ) {
      return "";
    }
    return buildTimeLabel({
      time: { hour: selectedHour(), minute: current?.minute, second: current?.second },
      meridiem: meridiem(),
      allowedView: allowedView(),
      t: t(),
      hourCycle: props.hourCycle,
    }).trim();
  };

  const renderCustomJSX = (renderJSX?: IRenderTimeJSX) => {
    if (!renderJSX) return undefined;
    if (typeof renderJSX === "function") {
      // Run the user's render function like a component body (untracked).
      const content = untrack(() =>
        renderJSX({
          handleNext,
          handlePrev,
          setView,
          view,
          meridiem,
          setMeridiem,
          time,
        }),
      );
      return <div data-type="custom-jsx">{content}</div>;
    }
    return <div data-type="custom-jsx">{renderJSX}</div>;
  };

  const topAreaJSX = createMemo(() => renderCustomJSX(props.topAreaJSX));
  const bottomAreaJSX = createMemo(() => renderCustomJSX(props.bottomAreaJSX));
  const leftAreaJSX = createMemo(() => renderCustomJSX(props.leftAreaJSX));
  const rightAreaJSX = createMemo(() => renderCustomJSX(props.rightAreaJSX));

  const selection = {
    meridiem,
    setMeridiem,
    changeMeridiem,
    selectedHour,
    selectedMinute,
    selectedSeconds,
    setSelectedHour,
    setSelectedMinute,
    setSelectedSeconds,
  };

  return (
    <div
      class={cn(
        `
          time-picker-wrapper
          rn-select-none
          rn-rounded-[var(--rn-dp-radius)]
          rn-border-t
          rn-border-solid
          rn-border-dp-border
          rn-bg-dp-surface
          rn-px-[1rem]
          rn-pb-[0.5rem]
          rn-pt-[0.625rem]
          rn-shadow-lg
          dark:rn-border-dp-border
          dark:rn-bg-dp-surface
          `,
        props.timePickerWrapperClass,
      )}
      data-scope={"time-picker"}
      data-type={"time-picker-wrapper"}
      data-variant={props.variant || "analog"}
      data-rn-color-scheme={colorScheme()}
      style={{
        ...(props.primaryColor && { "--rn-tp-hand": props.primaryColor }),
        ...(props.primaryTextColor && {
          "--rn-tp-hand-text": props.primaryTextColor,
        }),
        ...(props.backgroundColor && {
          "--rn-dp-surface": props.backgroundColor,
        }),
      }}
    >
      <Show when={topAreaJSX()}>{topAreaJSX()}</Show>
      <div class={"rn-flex rn-flex-row"}>
        <Show when={leftAreaJSX()}>{leftAreaJSX()}</Show>
        <Show
          when={props.variant === "columns"}
          fallback={
            <div>
              <Show when={!props.hideTopArea}>
                <TimeAnalogGroupTop
                  {...props}
                  view={view}
                  allowedView={allowedView()}
                  handleNext={handleNext}
                  handlePrev={handlePrev}
                  t={t}
                />
              </Show>

              <TimeAnalog
                {...props}
                {...selection}
                allowedView={allowedView()}
                view={view}
                handleNext={handleNext}
                isDisabled={isDisabled}
                t={t}
                selectedLabel={selectedLabel}
              />

              <Show
                when={
                  allowedView().includes("hour") && !props.hideBottomArea && !is24()
                }
                keyed
              >
                <TimeAnalogBottom {...props} meridiem={meridiem} setMeridiem={changeMeridiem} t={t} />
              </Show>
            </div>
          }
        >
          <TimeColumns
            {...props}
            {...selection}
            allowedView={allowedView()}
            isDisabled={isDisabled}
            t={t}
            onPick={(pickedView) => {
              if (pickedView === lastView()) commit();
            }}
          />
        </Show>
        <Show when={rightAreaJSX()}>{rightAreaJSX()}</Show>
      </div>

      <Show when={bottomAreaJSX()}>{bottomAreaJSX()}</Show>
    </div>
  );
};
