import {
  Locale,
  MakeOptionalRequired,
  MonthDaysObject,
} from "../interface/general";
import { numberFormatter } from "@rnwonder/simple-datejs/datePicker";

export const convertFormattedNumberBackToNumber = (
  locale: Locale,
  value: MakeOptionalRequired<MonthDaysObject>,
): MonthDaysObject<number> => {
  // Helper function to convert a single character
  const convertDigit = (char: string): number => {
    if (!isNaN(Number(char))) {
      return Number(char);
    }

    for (let i = 0; i <= 9; i++) {
      if (numberFormatter(i, locale) === char) {
        return i;
      }
    }

    throw new Error(`Unrecognized digit '${char}' for locale '${locale}'`);
  };

  // Convert each character in the value string and combine them
  let numericValue = 0;
  let multiplier = 1;

  // Remove common thousands separators from the value string
  const cleanValue = value.value.replace(/[,٬.’  '\s]/g, "");

  for (let i = cleanValue.length - 1; i >= 0; i--) {
    const digit = convertDigit(cleanValue[i]);
    numericValue += digit * multiplier;
    multiplier *= 10;
  }

  return {
    ...value,
    value: numericValue,
  };
};

/**
 * Solid 2.0 renders `true` as an empty attribute and removes `false`.
 * The themes and consumers rely on `"true"`/`"false"` values for data-* and
 * aria-* attributes (as in Solid 1.x), so stringify booleans explicitly.
 */
export const boolAttr = (
  value: boolean | null | undefined,
): "true" | "false" | undefined =>
  value === undefined || value === null ? undefined : value ? "true" : "false";

/** Shallow equality for flat objects (used to skip re-renders of unchanged cells). */
export const shallowEqual = <T extends object>(a: T, b: T): boolean => {
  if (a === b) return true;
  const keys = Object.keys(a) as (keyof T)[];
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => Object.is(a[key], b[key]));
};

// Month names per locale + format. Computing them with toLocaleDateString is
// costly and the month selector remounts on every month change.
const monthNamesCache = new Map<string, string[]>();

const localeKey = (locale: Locale) =>
  Array.isArray(locale) ? locale.map(String).join(",") : String(locale);

export const getMonthNames = (
  locale: NonNullable<Locale>,
  format: string,
): string[] => {
  const key = `${localeKey(locale)}|${format}`;
  let names = monthNamesCache.get(key);
  if (!names) {
    names = Array.from({ length: 12 }, (_, i) =>
      new Date(0, i + 1, 0).toLocaleDateString(locale, {
        month: format as Intl.DateTimeFormatOptions["month"],
      }),
    );
    monthNamesCache.set(key, names);
  }
  return names;
};

const monthYearFormatters = new Map<string, Intl.DateTimeFormat>();

const DEFAULT_MONTH_YEAR_FORMAT: Intl.DateTimeFormatOptions = {
  month: "long",
  year: "numeric",
};

/**
 * Header label for the "combined" month/year selector, e.g. "June 2010", or
 * "June – July 2010" when several months are displayed.
 */
export const formatMonthYearLabel = (
  year: number,
  month: number,
  locale: Locale,
  monthsShown: number | boolean = 1,
  options: Intl.DateTimeFormatOptions = DEFAULT_MONTH_YEAR_FORMAT,
): string => {
  const count = typeof monthsShown === "boolean" ? (monthsShown ? 2 : 1) : monthsShown;
  const key = `${localeKey(locale || "en-US")}|${JSON.stringify(options)}`;
  let formatter = monthYearFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale || "en-US", options);
    monthYearFormatters.set(key, formatter);
  }
  const toDate = (y: number, m: number) => {
    const date = new Date(y, m, 1);
    date.setFullYear(y);
    return date;
  };
  const start = toDate(year, month);
  if (count <= 1) return formatter.format(start);
  const endMonthIndex = month + count - 1;
  const end = toDate(year + Math.floor(endMonthIndex / 12), endMonthIndex % 12);
  return typeof formatter.formatRange === "function"
    ? formatter.formatRange(start, end)
    : `${formatter.format(start)} - ${formatter.format(end)}`;
};

const fullDateFormatters = new Map<string, Intl.DateTimeFormat>();

/**
 * A date as screen readers should announce it, e.g. "Thursday, June 20, 2024".
 * Runs for every day cell, so the formatter is kept per locale.
 */
export const formatFullDate = (date: Date, locale: Locale): string => {
  const key = localeKey(locale || "en-US");
  let formatter = fullDateFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale || "en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    fullDateFormatters.set(key, formatter);
  }
  return formatter.format(date);
};

/** Month and year `offset` months after (month, year). */
export const addMonths = (month: number, year: number, offset: number) => {
  const index = month + offset;
  return {
    month: ((index % 12) + 12) % 12,
    year: year + Math.floor(index / 12),
  };
};

/** ISO-8601 week number of a date. */
export const getISOWeekNumber = (date: Date): number => {
  const target = new Date(date.getTime());
  target.setHours(0, 0, 0, 0);
  // Thursday of this week decides the year.
  target.setDate(target.getDate() + 3 - ((target.getDay() + 6) % 7));
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((target.getTime() - firstThursday.getTime()) / 86400000 -
        3 +
        ((firstThursday.getDay() + 6) % 7)) /
        7,
    )
  );
};

/** activeClassName of the customDaysClassName entry for this date, if any. */
export const getCustomDayActiveClass = (
  customDaysClassName: { year: number; month: number; day: number; activeClassName?: string }[] | undefined,
  date: Date,
): string | undefined =>
  customDaysClassName?.find(
    (custom) =>
      custom.year === date.getFullYear() &&
      custom.month === date.getMonth() &&
      custom.day === date.getDate(),
  )?.activeClassName;
