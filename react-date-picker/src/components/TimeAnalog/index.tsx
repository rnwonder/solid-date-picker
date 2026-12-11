import { Fragment, useCallback, useRef } from "react";
import { useIsomorphicLayoutEffect } from "../../hooks/useIsomorphicLayoutEffect";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  TouchEvent as ReactTouchEvent,
} from "react";
import {
  TimeMeridiem,
  TimeView,
  TimeClassName,
  TimeHourCycle,
  TimeNumberRenderProps,
  TimePickerTranslations,
  Locale,
} from "../../interface/general";
import { TimeNumber } from "../TimeNumber";
import { cn, from24Hour, to24Hour } from "../../utils";

export interface ITimePickerAnalog extends TimeClassName {
  view: TimeView;
  allowedView: TimeView[];
  handleNext: () => void;
  meridiem: TimeMeridiem;
  setMeridiem: (meridiem: TimeMeridiem) => void;
  /** AM/PM picked on its own; ignored when the resulting time isn't allowed. */
  changeMeridiem: (meridiem: TimeMeridiem) => void;
  selectedHour: number | undefined;
  selectedMinute: number | undefined;
  selectedSeconds: number | undefined;
  setSelectedHour: (value: number | undefined) => void;
  setSelectedMinute: (value: number | undefined) => void;
  setSelectedSeconds: (value: number | undefined) => void;
  /** Whether a value of a view can't be picked (hour value in the current cycle). */
  isDisabled: (view: TimeView, value: number) => boolean;
  t: TimePickerTranslations;
  /** Current label, for the clock's aria-label. */
  selectedLabel: string;
  hourCycle?: TimeHourCycle;
  clockSize?: number;
  locale?: Locale;
  renderNumber?: (props: TimeNumberRenderProps) => ReactNode;
}

const DEFAULT_CLOCK_SIZE = 237;
const formatters = new Map<string, Intl.NumberFormat>();
const formatNumber = (value: number, locale: Locale | undefined, digits: number) => {
  const key = `${String(locale || "en-US")}|${digits}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale || "en-US", {
      minimumIntegerDigits: digits,
      useGrouping: false,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(value);
};
const pad2 = (value: number) => String(value).padStart(2, "0");

// --- numbers --------------------------------------------------------------
const positions12 = Array.from({ length: 12 }, (_, i) => i);
const positions60 = Array.from({ length: 60 }, (_, i) => i);
// Value at a ring position (position 0 is at 3 o'clock).
const attr12 = (index: number) => (index + 3) % 12;
const attr60 = (index: number) => (index + 15) % 60;

export const TimeAnalog = (props: ITimePickerAnalog) => {
  // Drag-to-pick state. Never rendered, so refs updated in the pointer
  // handlers (no effect needed to react to the release).
  const isPicking = useRef(false);
  const touched = useRef(false);

  const is24 = props.hourCycle === 24;
  const size = props.clockSize || DEFAULT_CLOCK_SIZE;
  const radius = size / 2 - 18.5;
  const innerRadius = radius * 0.62;
  const hour24 = to24Hour(props.selectedHour, props.meridiem);

  // The number handlers below stay the same function for the clock's
  // lifetime (the memoised numbers don't re-render because of them) and read
  // the latest props from here.
  const latest = useRef(props);
  useIsomorphicLayoutEffect(() => {
    latest.current = props;
  });

  const setHour = (value: number) => {
    const current = latest.current;
    if (current.hourCycle === 24) {
      const { hour, meridiem } = from24Hour(value);
      current.setSelectedHour(hour);
      current.setMeridiem(meridiem);
      return;
    }
    current.setSelectedHour(value);
  };

  const setValue = (type: TimeView, value: number) => {
    if (type === "hour") setHour(value);
    if (type === "minute") latest.current.setSelectedMinute(value);
    if (type === "second") latest.current.setSelectedSeconds(value);
  };

  // Pointer/mouse released: if the user was dragging the hand, move on to the
  // next view (touch input does that in handleTouchEnd instead).
  const endPress = useCallback(() => {
    if (!isPicking.current) return;
    isPicking.current = false;
    if (touched.current) {
      touched.current = false;
      return;
    }
    latest.current.handleNext();
  }, []);

  const handleClick = useCallback((type: TimeView, value?: number) => {
    if (value === undefined || latest.current.isDisabled(type, value)) return;
    setValue(type, value);
    latest.current.handleNext();
  }, []);

  const handlePointerEnter = useCallback(
    (
      e: ReactPointerEvent<HTMLButtonElement>,
      type: TimeView,
      value?: number,
    ) => {
      if (value === undefined || e.pressure <= 0) return;
      if (latest.current.isDisabled(type, value)) return;
      setValue(type, value);
      isPicking.current = true;
    },
    [],
  );

  const handleTouchEnd = useCallback(
    (
      _e: ReactTouchEvent<HTMLButtonElement>,
      type: TimeView,
      value?: number,
    ) => {
      if (value === undefined) return;
      handleClick(type, value);
    },
    [],
  );

  const onTouchStart = useCallback(() => {
    touched.current = true;
  }, []);

  const innerHand =
    is24 &&
    props.view === "hour" &&
    hour24 !== undefined &&
    (hour24 === 0 || hour24 > 12);

  const linePosition = (() => {
    if (props.view === "hour") {
      return `rotateZ(${(props.selectedHour || 0) * 30}deg)`;
    }
    if (props.view === "minute") {
      return `rotateZ(${(props.selectedMinute || 0) * 6}deg)`;
    }
    if (props.view === "second") {
      return `rotateZ(${(props.selectedSeconds || 0) * 6}deg)`;
    }
    return "rotateZ(0deg)";
  })();

  const showHand =
    (props.view === "hour" && props.selectedHour !== undefined) ||
    (props.view === "minute" && props.selectedMinute !== undefined) ||
    (props.view === "second" && props.selectedSeconds !== undefined);

  // --- keyboard -----------------------------------------------------------
  // Values of the current view in ascending order.
  const keyboardValues = () => {
    if (props.view === "hour") {
      return is24
        ? Array.from({ length: 24 }, (_, i) => i)
        : Array.from({ length: 12 }, (_, i) => i + 1);
    }
    return Array.from({ length: 60 }, (_, i) => i);
  };
  const currentKeyboardValue = () => {
    if (props.view === "hour") {
      if (is24) return hour24;
      const hour = props.selectedHour;
      return hour === 0 ? 12 : hour;
    }
    return props.view === "minute"
      ? props.selectedMinute
      : props.selectedSeconds;
  };

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    const view = props.view;
    const values = keyboardValues();
    const count = values.length;
    const current = currentKeyboardValue();
    const index = current === undefined ? -1 : values.indexOf(current);

    if ((e.key === "Enter" || e.key === " ") && current !== undefined) {
      e.preventDefault();
      props.handleNext();
      return;
    }
    if (
      !is24 &&
      props.allowedView.includes("hour") &&
      (e.key === "a" || e.key === "A" || e.key === "p" || e.key === "P")
    ) {
      e.preventDefault();
      props.changeMeridiem(e.key.toLowerCase() === "a" ? "AM" : "PM");
      return;
    }

    let start: number;
    let direction: 1 | -1;
    switch (e.key) {
      case "ArrowUp":
      case "ArrowRight":
        start = index + 1;
        direction = 1;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        start = index === -1 ? count - 1 : index - 1;
        direction = -1;
        break;
      case "PageUp":
        start = index + 5;
        direction = 1;
        break;
      case "PageDown":
        start = index === -1 ? count - 5 : index - 5;
        direction = -1;
        break;
      case "Home":
        start = 0;
        direction = 1;
        break;
      case "End":
        start = count - 1;
        direction = -1;
        break;
      default:
        return;
    }
    e.preventDefault();
    for (let step = 0; step < count; step++) {
      const value = values[(((start + step * direction) % count) + count) % count];
      if (!props.isDisabled(view, value)) {
        setValue(view, value);
        return;
      }
    }
  };

  const commonNumberProps = {
    onMouseUp: endPress,
    onPointerEnter: handlePointerEnter,
    onTouchStart,
    onTouchEnd: handleTouchEnd,
    onPointerUp: endPress,
    onPointerCancel: endPress,
    onClick: handleClick,
    renderNumber: props.renderNumber,
    timeAnalogNumberSelectedClass: props.timeAnalogNumberSelectedClass,
    className: props.timeAnalogNumberClass,
  };

  const hourNumber = (index: number, inner?: boolean) => {
    const attr = attr12(index);
    // Emitted value: the 12-hour value (0 = 12) or the 24-hour value.
    const value = !is24
      ? attr
      : inner
        ? attr === 0
          ? 0
          : attr + 12
        : attr === 0
          ? 12
          : attr;
    const display = is24 ? value : attr === 0 ? 12 : attr;
    const label =
      is24 && inner && value === 0
        ? formatNumber(0, props.locale, 2)
        : formatNumber(display, props.locale, 1);
    const selected = is24
      ? hour24 === value
      : props.selectedHour === attr ||
        (props.selectedHour === 12 && attr === 0);
    return (
      <TimeNumber
        key={`${inner ? "inner" : "outer"}-${index}`}
        {...commonNumberProps}
        type={"hour"}
        index={index}
        total={12}
        radius={inner ? innerRadius : radius}
        inner={inner}
        value={value}
        label={label}
        ariaLabel={props.t.numberLabel(pad2(display), "hour")}
        dataValue={is24 ? value : attr}
        selected={selected}
        disabled={props.isDisabled("hour", value)}
      />
    );
  };

  const minuteSecondNumber = (index: number, type: TimeView) => {
    const value = attr60(index);
    const label = index % 5 !== 0 ? "" : formatNumber(value, props.locale, 2);
    const selected =
      (type === "minute" ? props.selectedMinute : props.selectedSeconds) ===
      value;
    return (
      <TimeNumber
        key={index}
        {...commonNumberProps}
        type={type}
        index={index}
        total={60}
        radius={radius}
        value={value}
        label={label}
        ariaLabel={props.t.numberLabel(pad2(value), type)}
        dataValue={value}
        selected={selected}
        disabled={props.isDisabled(type, value)}
      />
    );
  };

  return (
    <div
      className={cn(
        `
        time-analog-wrapper
        rn-select-none
        rn-relative
        rn-flex
        rn-h-[237px]
        rn-w-[237px]
        rn-items-center
        rn-justify-center
        rn-rounded-full
        rn-bg-tp-face
        dark:rn-bg-tp-face
        `,
        props.timeAnalogWrapperClass,
      )}
      style={
        props.clockSize
          ? { width: `${props.clockSize}px`, height: `${props.clockSize}px` }
          : undefined
      }
      data-time-analog-wrapper="true"
      data-view={props.view}
      aria-label={props.t.clock(props.view, props.selectedLabel)}
      role={"listbox"}
      tabIndex={0}
      onMouseUp={endPress}
      onKeyDown={handleKeyDown}
    >
      <div
        className={cn(
          `
          time-analog-center-hand
          rn-left-[calc(50%
          -
          1px)]
          rn-absolute rn-bottom-1/2 rn-h-[39%]
          rn-w-[2px]
          rn-origin-center-bottom
          rn-bg-tp-hand
          dark:rn-bg-tp-hand
          `,
          {
            "rn-hidden": !showHand,
            "rn-block": showHand,
          },
          props.timeAnalogClockHandClass,
        )}
        style={{
          transform: linePosition,
          ...(innerHand && {
            height: `${((innerRadius - 8) / size) * 100}%`,
          }),
        }}
        data-time-analog-center-hand="true"
      />
      <div
        className={cn(
          `
          time-analog-center-dot
          rn-absolute
          rn-left-1/2
          rn-top-1/2
          rn-h-[5px]
          rn-w-[5px] rn--translate-x-1/2
          rn--translate-y-1/2 rn-transform rn-rounded-full
          rn-bg-tp-hand
          dark:rn-bg-tp-hand
          `,
          props.timeAnalogClockCenterDotClass,
        )}
        data-time-analog-center-dot="true"
      />

      <div
        className={cn(`
          rn-relative
          rn-h-[50px]
          rn-w-[50px]
          rn-bg-transparent
      `)}
      >
        {/* One keyed group per view: switching views remounts the numbers,
            like Solid's <Show keyed>. */}
        {props.view === "hour" && (
          <Fragment key="hour">
            {positions12.map((index) => hourNumber(index))}
            {is24 && positions12.map((index) => hourNumber(index, true))}
          </Fragment>
        )}

        {props.view === "minute" && (
          <Fragment key="minute">
            {positions60.map((index) => minuteSecondNumber(index, "minute"))}
          </Fragment>
        )}

        {props.view === "second" && (
          <Fragment key="second">
            {positions60.map((index) => minuteSecondNumber(index, "second"))}
          </Fragment>
        )}
      </div>
    </div>
  );
};
