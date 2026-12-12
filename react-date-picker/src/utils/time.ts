import {
  convert12HourTo24Hour,
  convert24HourTo12Hour,
  getAmPm,
} from "@rnwonder/simple-datejs/utils";
import {
  formatHourWithLeadingZero,
  formatMinuteSecondWithLeadingZero,
} from "@rnwonder/simple-datejs/datePicker";
import {
  ITimePickerFormat,
  TimeHourCycle,
  TimeMeridiem,
  TimePickerTranslations,
  TimeView,
} from "../interface/general";

/** 12-hour value + meridiem -> 24-hour value. */
export const to24Hour = (hour: number | undefined, meridiem: TimeMeridiem) =>
  hour === undefined ? undefined : convert12HourTo24Hour(hour, meridiem);

/** 24-hour value -> 12-hour value (0 means 12) + meridiem. */
export const from24Hour = (hour: number) => ({
  hour: convert24HourTo12Hour(hour),
  meridiem: getAmPm(hour) as TimeMeridiem,
});

const pad2 = (value: number | undefined) =>
  String(value ?? 0).padStart(2, "0");

interface TimeLabelOptions {
  /** Hour in 12-hour form (as stored by the clock), minute, second. */
  time: ITimePickerFormat;
  meridiem: TimeMeridiem;
  allowedView?: TimeView[];
  t: TimePickerTranslations;
  hourCycle?: TimeHourCycle;
}

/** The input label. Same output as the original picker for the defaults. */
export const buildTimeLabel = ({
  time,
  meridiem,
  allowedView,
  t,
  hourCycle,
}: TimeLabelOptions) => {
  const is24 = hourCycle === 24;
  const hourText = () =>
    is24
      ? pad2(to24Hour(time.hour, meridiem))
      : `${formatHourWithLeadingZero(time.hour!)}`;
  const meridiemText = is24 ? "" : meridiem === "AM" ? t.am : t.pm;
  let label = "";
  let suffix = "";

  if (!allowedView) {
    // No dangling colon while only the hour is picked ("08 AM", not "08: AM").
    label =
      time.minute === undefined
        ? hourText()
        : `${hourText()}:${formatMinuteSecondWithLeadingZero(time.minute)}`;
    suffix = meridiemText;
  }
  if (allowedView?.includes("hour")) {
    label = hourText();
    suffix = meridiemText;
    if (
      (allowedView.includes("minute") &&
        (time.minute || time.minute !== undefined)) ||
      (allowedView.includes("second") &&
        (time.second || time.second !== undefined))
    ) {
      label += `:`;
    }
  } else if (allowedView) {
    if (allowedView.includes("minute") && !allowedView.includes("second")) {
      suffix = t.minutes(time.minute!);
    }
    if (allowedView.includes("second")) {
      suffix = t.seconds(time.second!);
    }
  }

  if (allowedView?.includes("minute")) {
    label += `${formatMinuteSecondWithLeadingZero(time.minute!)}`;
    if (
      allowedView.includes("second") &&
      (time.second || time.second !== undefined)
    ) {
      label += `:`;
    }
  }
  if (allowedView?.includes("second")) {
    label += `${formatMinuteSecondWithLeadingZero(time.second!)}`;
  }
  label += ` ${suffix}`;
  return is24 ? label.trim() : label;
};

/**
 * Default parser for typed times: "3:30 PM", "3pm", "15:30", "15:30:20",
 * "7:05:09 am". Returns a 24-hour value, or undefined when invalid.
 */
export const defaultParseTime = (
  text: string,
): ITimePickerFormat | undefined => {
  const match = text
    .trim()
    .match(/^(\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?\s*([ap])\.?\s*m?\.?$|^(\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?$/i);
  if (!match) return undefined;
  const meridiem = match[4]?.toLowerCase();
  const hour = Number(meridiem ? match[1] : match[5]);
  const minute = Number((meridiem ? match[2] : match[6]) ?? 0);
  const second = (meridiem ? match[3] : match[7]) as string | undefined;
  if (minute > 59 || (second !== undefined && Number(second) > 59)) {
    return undefined;
  }
  let hour24 = hour;
  if (meridiem) {
    if (hour < 1 || hour > 12) return undefined;
    hour24 = convert12HourTo24Hour(hour, meridiem === "p" ? "PM" : "AM");
  } else if (hour > 23) {
    return undefined;
  }
  return {
    hour: hour24,
    minute,
    ...(second !== undefined ? { second: Number(second) } : {}),
  };
};

export interface TimeConstraints {
  minTime?: ITimePickerFormat;
  maxTime?: ITimePickerFormat;
  disabledTimes?: (time: ITimePickerFormat) => boolean;
  minuteStep?: number;
  secondStep?: number;
}

const FIELDS = ["hour", "minute", "second"] as const;

/** Compare a (partial) time with a bound over the fields the time has. */
const compareTime = (time: ITimePickerFormat, bound: ITimePickerFormat) => {
  for (const field of FIELDS) {
    const value = time[field];
    if (value === undefined) return 0;
    const limit = bound[field] ?? 0;
    if (value !== limit) return value < limit ? -1 : 1;
  }
  return 0;
};

/**
 * Whether a candidate (24-hour, partial) time can't be picked: off-step for its
 * view, before minTime, after maxTime, or rejected by disabledTimes.
 */
export const isTimeDisabled = (
  candidate: ITimePickerFormat,
  view: TimeView,
  constraints: TimeConstraints,
) => {
  const { minTime, maxTime, disabledTimes, minuteStep, secondStep } =
    constraints;
  if (view === "minute" && minuteStep && minuteStep > 1) {
    if ((candidate.minute ?? 0) % minuteStep !== 0) return true;
  }
  if (view === "second" && secondStep && secondStep > 1) {
    if ((candidate.second ?? 0) % secondStep !== 0) return true;
  }
  if (candidate.hour !== undefined) {
    if (minTime && compareTime(candidate, minTime) < 0) return true;
    if (maxTime && compareTime(candidate, maxTime) > 0) return true;
  }
  return !!disabledTimes?.(candidate);
};
