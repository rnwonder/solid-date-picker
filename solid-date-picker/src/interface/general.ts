import { Accessor, Setter } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DatePickerInputSJProps } from "../components/DatePickerGroup";
import type { ITimeAnalogPickerProps } from "../components/TimeAnalogPicker";
import { CalendarAreaProps } from "../components/CalendarArea";
import { MonthSelectorExportProps } from "../components/MonthSelectorExport";
import { YearSelectorExportProps } from "../components/YearSelectorExport";
import { PopoverProps } from "../components/Popover";
import { ModalProps } from "../components/CustomPortal";
import { DatePickerStandAloneProps } from "../components/CalendarExport";

export interface DateObjectUnits {
  // a year, such as 1987
  year?: number;
  // a month, 0-11 (January is 0, like Date.getMonth())
  month?: number;
  // a day of the month, 1-31, depending on the month
  day?: number;
  // day of the year, 1-365 or 366
}

export type MonthStatus = "prev" | "current" | "next";

export interface MonthDaysObject<T = string> {
  value: T;
  month: MonthStatus;
}

export type DatePickerType = "single" | "range" | "multiple";

export type DatePickerOnChange =
  | {
      selectedDate?: DateObjectUnits;
      type: "single";
    }
  | {
      startDate?: DateObjectUnits;
      endDate?: DateObjectUnits;
      type: "range";
    }
  | {
      multipleDates?: DateObjectUnits[];
      type: "multiple";
    };

export interface PickerValue {
  value: PickerAloneValue;
  label: string;
}

export interface PickerAloneValue {
  start?: string;
  startDateObject?: DateObjectUnits;
  end?: string;
  endDateObject?: DateObjectUnits;
  selected?: string;
  selectedDateObject?: DateObjectUnits;
  multiple?: string[];
  multipleDateObject?: DateObjectUnits[];
}

export interface PickerInputJSXProps {
  value: Accessor<PickerValue>;
  showDate: () => void;
}

export interface TimeInputJSXProps {
  value: Accessor<TimeValue>;
  showTime: () => void;
}

export type PickerInputJSX =
  | JSX.Element
  | ((props: PickerInputJSXProps) => JSX.Element);

export type TimeInputJSX =
  | JSX.Element
  | ((props: TimeInputJSXProps) => JSX.Element);

export interface PickerRenderJSXProps {
  month: Accessor<number>;
  setMonth: Setter<number>;
  year: Accessor<number>;
  setYear: Setter<number>;
  selectedDate: Accessor<DateObjectUnits | undefined>;
  endDate: Accessor<DateObjectUnits | undefined>;
  multipleDates: Accessor<DateObjectUnits[] | undefined>;
  handleNextMonth: () => void;
  handlePrevMonth: () => void;
  handleDayClick: HandleDayClick;
  setRefToAllowOutsideClick: Setter<HTMLDivElement | undefined>;
  close: () => void;
  /** Select a date (type="single"), as if it was clicked. */
  selectDate: (date: DateObjectUnits) => void;
  /** Select a range (type="range"). */
  selectRange: (start: DateObjectUnits, end?: DateObjectUnits) => void;
  /** Select dates (type="multiple"). */
  selectDates: (dates: DateObjectUnits[]) => void;
}

export type HandleDayClick = (
  day: MonthDaysObject<number>,
  month: Accessor<number>,
  year: Accessor<number>,
  nextMonth: boolean,
) => void;

export type PickerRenderJSX =
  | JSX.Element
  | ((props: PickerRenderJSXProps) => JSX.Element);

export type IMonthSelectorType = "short" | "long";

export type IMonthYearSelectorFlexDirection = "row" | "column";

export interface YearRange {
  start: number;
  end: number;
}

export type Locale = Intl.LocalesArgument;
export type LocaleOptions = Intl.DateTimeFormatOptions;

export interface RnColor {
  primaryColor?: string;
  primaryTextColor?: string;
  secondaryColor?: string;
  secondaryTextColor?: string;

  textColor?: string;
  arrowsColor?: string;

  weekEndDayBgColor?: string;
  weekEndDayTextColor?: string;

  weekDaysNameColor?: string;

  backgroundColor?: string;
}

export interface SelectorColorsAndClassNames
  extends Pick<
      RnColor,
      | "primaryColor"
      | "primaryTextColor"
      | "textColor"
      | "backgroundColor"
      | "arrowsColor"
    >,
    Pick<
      RnClassName,
      | "monthYearTriggerBtnClass"
      | "monthYearTriggerBtnWrapperClass"
      | "monthYearSelectorWrapperClass"
      | "monthYearOptionBtnClass"
      | "monthYearOptionBtnActiveClass"
      | "selectorTopAreaClass"
      | "selectorPrevNextBtnClass"
      | "monthYearOptionsWrapperClass"
    > {}

export type DateArray =
  | MakeOptionalRequired<DateObjectUnits>
  | {
      start: MakeOptionalRequired<DateObjectUnits>;
      end: MakeOptionalRequired<DateObjectUnits>;
    };

export type MakeOptionalRequired<T> = {
  [K in keyof T]-?: T[K];
};

export interface ApplyDateRange {
  dayRangeEnd: boolean;
  dayRangeStartEnd: undefined | boolean;
  dayRangeStart: boolean;
  dayRangeBetween: boolean;
  daysCurrent: boolean;
  daysNotCurrentMonth: boolean;
  isWeekend: boolean;
  isSaturday: boolean;
  isSunday: boolean;
  customDayClass?: string;
  isMultipleSelected: boolean;
  hidden: boolean;
  disabled: boolean;
  dayRangeEndHover: boolean;
  date: string;
  dateValue: string;
}

export interface CustomDaysClassName
  extends MakeOptionalRequired<DateObjectUnits> {
  className: string;
  /** Extra class while this day is selected (e.g. to keep its text readable on the selected background). */
  activeClassName?: string;
}

export type WeekDaysType = "short" | "single" | "double";

export type SelectorType = "full-size" | "compact-dropdown";

/**
 * "separate" (default): independent month and year selectors.
 * "combined": one header button that drills down day -> month -> year views,
 * with prev/next stepping by month, year or 10 years (like solid-ui / Ark UI v4).
 */
export type MonthYearSelectorMode = "separate" | "combined";

export type CalendarView = "day" | "month" | "year";

export interface HoverRangeValue {
  start?: DateObjectUnits;
  end?: DateObjectUnits;
}

/** Props passed to `renderDay`. */
export interface DayRenderProps {
  /** The day's full date (0-based month). */
  date: MakeOptionalRequired<DateObjectUnits>;
  /** The day number as displayed (locale digits). */
  label: string;
  /** Selection / range / today / weekend / disabled state of the day. */
  state: ApplyDateRange;
}

/** Custom content for a day button (dots, prices, badges...). */
export type RenderDay = (props: DayRenderProps) => JSX.Element;

/** Order of the prev/next buttons and the month/year selectors in the header. */
export type HeaderLayout = "split" | "arrows-end" | "arrows-start";

/** With several months shown: one shared header, or a title above each month. */
export type MultiMonthHeader = "shared" | "per-month";

/** Popover open/close animation. */
export interface PickerAnimation {
  /** Milliseconds (default 150). */
  duration?: number;
  /** CSS easing (default "ease"). */
  easing?: string;
  /** Keyframes for opening (default fade + scale from 0.95). */
  enterKeyframes?: Keyframe[];
  /** Keyframes for closing (default: the reverse of opening). */
  exitKeyframes?: Keyframe[];
}

/** "light" / "dark" force a scheme for the picker; "system" follows prefers-color-scheme. */
export type ColorScheme = "light" | "dark" | "system";

/** Value applied by a preset or by the `select*` helpers of custom JSX. */
export interface DatePresetValue {
  /** type="single" */
  date?: DateObjectUnits;
  /** type="range" */
  start?: DateObjectUnits;
  end?: DateObjectUnits;
  /** type="multiple" */
  dates?: DateObjectUnits[];
}

export interface DatePreset {
  label: string;
  value: DatePresetValue | (() => DatePresetValue);
}

/** Every user-facing string, for i18n and accessibility. */
export interface DatePickerTranslations {
  prevMonth: string;
  nextMonth: string;
  /** aria-label of a day button. `date` is the full date in the picker's locale, e.g. "Thursday, June 20, 2024". */
  chooseDate: (date: string) => string;
  calendar: string;
  input: string;
  selectMonth: string;
  selectYear: string;
  monthSelectorTopLabel: string;
  prevYears: (count: number) => string;
  nextYears: (count: number) => string;
  switchToMonthView: string;
  switchToYearView: string;
  weekNumberHeader: string;
  openCalendar: string;
  presets: string;
  invalidWeekStartDay: string;
}

export interface RnClassName {
  inputClass?: string;
  inputWrapperClass?: string;
  datePickerWrapperClass?: string;
  datePickerTopAreaClass?: string;
  prevNextMonthBtnClass?: string;
  prevMonthBtnClass?: string;
  nextMonthBtnClass?: string;
  datePickerTopMonthYearAreaClass?: string;
  monthYearTriggerBtnClass?: string;
  monthYearTriggerBtnWrapperClass?: string;
  monthYearSelectorWrapperClass?: string;
  monthYearOptionBtnClass?: string;
  monthYearOptionBtnActiveClass?: string;
  datePickerBodyAreaClass?: string;
  calendarWrapperClass?: string;
  calendarOneAreaClass?: string;
  calendarTwoAreaClass?: string;
  calendarDividerClass?: string;
  weekNamesRowClass?: string; //
  weekNamesClass?: string;
  daysRowClass?: string; //
  daysWrapperClass?: string;
  daysBtnClass?: string;
  daysActiveRangeBetweenBtnClass?: string;
  daysActivePrimaryBtnClass?: string;
  currentDayBtnClass?: string;
  weekEndDaysBtnClass?: string;
  sundaysBtnClass?: string;
  saturdaysBtnClass?: string;
  daysNotInCurrentMonthBtnClass?: string;
  daysActiveRangeStartBtnClass?: string;
  daysActiveRangeEndBtnClass?: string;

  daysActiveRangeStartWrapperClass?: string;
  daysActiveRangeEndWrapperClass?: string;
  daysActivePrimaryWrapperClass?: string;
  daysActiveRangeBetweenWrapperClass?: string;

  datePickerCalendarDaysArea?: string;

  /** Disabled day buttons. */
  disabledDayBtnClass?: string;
  /** Day button that is the hovered (not yet picked) end of a range. */
  rangeHoverBtnClass?: string;
  /** Wrapper of today's cell. */
  todayWrapperClass?: string;
  /** Week number cells (`showWeekNumbers`). */
  weekNumberClass?: string;
  /** Per-month titles (`multiMonthHeader="per-month"`). */
  monthHeaderClass?: string;
  /** Title row of the full-size month/year selector. */
  selectorTopAreaClass?: string;
  /** Prev/next buttons of the full-size year selector. */
  selectorPrevNextBtnClass?: string;
  /** Containers of the full-size month/year options. */
  monthYearOptionsWrapperClass?: string;
  /** Presets list (`presets`) and each preset button. */
  presetsClass?: string;
  presetBtnClass?: string;
}

export interface DatePickerDayClassNames
  extends Pick<
    RnClassName,
    | "weekNamesClass"
    | "daysWrapperClass"
    | "daysActivePrimaryWrapperClass"
    | "datePickerBodyAreaClass"
    | "daysActivePrimaryBtnClass"
    | "daysActiveRangeBetweenBtnClass"
    | "daysActiveRangeEndBtnClass"
    | "daysActiveRangeStartBtnClass"
    | "daysActiveRangeStartWrapperClass"
    | "daysActiveRangeEndWrapperClass"
    | "daysActiveRangeBetweenWrapperClass"
    | "daysBtnClass"
    | "currentDayBtnClass"
    | "weekEndDaysBtnClass"
    | "sundaysBtnClass"
    | "saturdaysBtnClass"
    | "daysNotInCurrentMonthBtnClass"
    | "disabledDayBtnClass"
    | "rangeHoverBtnClass"
    | "todayWrapperClass"
  > {}

export interface DatePickerDayColors
  extends Omit<RnColor, "arrowsColor" | "backgroundColor"> {}

export interface DatePickerDayClassNamesAndColors
  extends DatePickerDayColors,
    DatePickerDayClassNames {}

export interface CalendarDaysClassNamesAndColors
  extends DatePickerDayColors,
    DatePickerDayClassNames,
    Pick<
      RnClassName,
      "daysRowClass" | "datePickerCalendarDaysArea" | "weekNumberClass"
    > {}

export type DateOption = Date | DateObjectUnits | string | number;

export type DateMathDiffUnit =
  | "milliseconds"
  | "seconds"
  | "minutes"
  | "hours"
  | "days"
  | "weeks"
  | "months"
  | "quarters"
  | "years";

export interface DateMathDiff
  extends Partial<Record<DateMathDiffUnit, number>> {}

export interface DateTimeObject extends DateObjectUnits, ITimePickerFormat {}

export interface ITimePickerFormat {
  hour?: number;
  minute?: number;
  second?: number;
}

export type TimeView = "hour" | "minute" | "second";

export type TimeMeridiem = "AM" | "PM";

export interface TimeValue {
  value: ITimePickerFormat;
  label: string;
}

/** 12-hour clock with AM/PM, or 24-hour clock (inner ring 13 to 00). */
export type TimeHourCycle = 12 | 24;

/** Analog clock, or scrollable columns (hours / minutes / seconds / AM-PM). */
export type TimePickerVariant = "analog" | "columns";

/** Props passed to `renderNumber` (custom clock number content). */
export interface TimeNumberRenderProps {
  /** The value (hour in the current cycle, minute or second). */
  value: number;
  /** The default label ("" for minutes/seconds between the 5-step labels). */
  label: string;
  view: TimeView;
  selected: boolean;
  disabled: boolean;
}

/** Every user-facing string of the time picker. Functions build dynamic text. */
export interface TimePickerTranslations {
  hourLabel: string;
  minuteLabel: string;
  secondLabel: string;
  am: string;
  pm: string;
  /** Label suffix when only minutes are shown, e.g. "5 mins". */
  minutes: (count: number) => string;
  /** Label suffix when seconds are the last part, e.g. "12 secs". */
  seconds: (count: number) => string;
  input: string;
  prevView: string;
  nextView: string;
  /** aria-label of a clock number, e.g. "03 hours". */
  numberLabel: (value: string, view: TimeView) => string;
  /** aria-label of the clock. */
  clock: (view: TimeView, selectedLabel: string) => string;
  openClock: string;
  clear: string;
  /** Accessible name of the time picker popover (role="dialog"). */
  timePicker: string;
}

export interface TimeClassName {
  /** View label ("HH" / "MM" / "SS") in the top area. */
  timeViewLabelClass?: string;
  /** Class added to the selected clock number. */
  timeAnalogNumberSelectedClass?: string;
  /** Class added to the active AM/PM button. */
  timePickerMeridiemBtnActiveClass?: string;
  /** Columns variant: wrapper, each column, column labels, options, selected option. */
  timeColumnsClass?: string;
  timeColumnClass?: string;
  timeColumnLabelClass?: string;
  timeColumnOptionClass?: string;
  timeColumnOptionActiveClass?: string;
  prevTimeViewBtnClass?: string;
  nextTimeViewBtnClass?: string;
  prevNextTimeViewBtnClass?: string;
  timeAnalogNumberClass?: string;
  timeAnalogWrapperClass?: string;
  timeAnalogClockHandClass?: string;
  timeAnalogClockCenterDotClass?: string;
  timePickerWrapperClass?: string;
  timePickerTopAreaClass?: string;
  timePickerBottomAreaClass?: string;
  timePickerMeridiemBtnClass?: string;
}

// lib type exports
export interface DatePickerProps extends DatePickerInputSJProps {}
/** Props of the public TimePicker (`@rnwonder/.../timePicker` default export). */
export interface TimePickerProps extends ITimeAnalogPickerProps {}
export interface MonthSelectorProps extends MonthSelectorExportProps {}
export interface YearSelectorProps extends YearSelectorExportProps {}
export interface RnPortalProps extends ModalProps {}
export type { CalendarAreaProps, PopoverProps, DatePickerStandAloneProps };
