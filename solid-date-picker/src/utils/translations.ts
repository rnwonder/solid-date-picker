import {
  DatePickerTranslations,
  TimePickerTranslations,
} from "../interface/general";

/** Default (English) strings. Same text the picker always used. */
export const defaultTranslations: DatePickerTranslations = {
  prevMonth: "Move backward to switch to the previous month",
  nextMonth: "Move forward to switch to the next month.",
  chooseDate: (date) => "Choose " + date,
  calendar: "calendar",
  input: "date picker input",
  selectMonth: "Select a month",
  selectYear: "Select a year",
  monthSelectorTopLabel: "Select A Month",
  prevYears: (count) => `Show previous ${count} years.`,
  nextYears: (count) => `Show next ${count} years.`,
  switchToMonthView: "Switch to month view",
  switchToYearView: "Switch to year view",
  weekNumberHeader: "Wk",
  openCalendar: "Open calendar",
  presets: "Presets",
  invalidWeekStartDay: "Invalid weekStartDay prop! Must be between 0 and 6.",
};

/** Merge user translations over the defaults. */
export const resolveTranslations = (
  translations?: Partial<DatePickerTranslations>,
): DatePickerTranslations =>
  translations ? { ...defaultTranslations, ...translations } : defaultTranslations;

/** Default (English) time picker strings. */
export const defaultTimeTranslations: TimePickerTranslations = {
  hourLabel: "HH",
  minuteLabel: "MM",
  secondLabel: "SS",
  am: "AM",
  pm: "PM",
  minutes: (count) => (count === 1 ? "min" : "mins"),
  seconds: (count) => (count === 1 ? "sec" : "secs"),
  input: "time picker input",
  prevView: "Move backward to switch to the previous time view",
  nextView: "Move forward to switch to the next time view.",
  numberLabel: (value, view) => `${value} ${view}s`,
  clock: (view, selectedLabel) =>
    selectedLabel
      ? `Select ${view}s. Selected time is ${selectedLabel}`
      : `Select ${view}s`,
  openClock: "Open time picker",
  clear: "Clear time",
  timePicker: "time picker",
};

/** Merge user time picker translations over the defaults. */
export const resolveTimeTranslations = (
  translations?: Partial<TimePickerTranslations>,
): TimePickerTranslations =>
  translations
    ? { ...defaultTimeTranslations, ...translations }
    : defaultTimeTranslations;
