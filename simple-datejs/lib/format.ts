import { leadingZeros } from "./time";
import {
  DateObjectUnits,
  DateOption,
  Locale,
  LocaleOptions,
  MakeOptionalRequired,
} from "./types";
import { modifiedDate, numberFormatter } from "./localHelpers";

// Intl.DateTimeFormat construction is expensive; keep one per locale + shape.
const partFormatters = new Map<string, Intl.DateTimeFormat>();

const localeKey = (locale: Locale) =>
  Array.isArray(locale) ? locale.map(String).join(",") : String(locale);

const getPart = (
  date: Date,
  locale: Locale,
  options: Intl.DateTimeFormatOptions,
  type: Intl.DateTimeFormatPartTypes,
) => {
  const key = `${localeKey(locale)}|${JSON.stringify(options)}`;
  let formatter = partFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    partFormatters.set(key, formatter);
  }
  return (
    formatter.formatToParts(date).find((part) => part.type === type)?.value ??
    ""
  );
};

// Hours, minutes and seconds are plain numbers in the locale's digits (Intl
// date formats pad or suffix them differently from locale to locale).
const formatNumber = (value: number, locale: Locale, pad?: boolean) => {
  const text = numberFormatter(value, locale);
  return pad && [...text].length < 2
    ? numberFormatter(0, locale) + text
    : text;
};
const hour12 = (date: Date) => date.getHours() % 12 || 12;

type TokenFormatter = (date: Date, locale: Locale) => string;

/** Every token of the format string, keyed by the exact run of letters. */
const formatTokens: Record<string, TokenFormatter> = {
  yyyy: (date, locale) => getPart(date, locale, { year: "numeric" }, "year"),
  yy: (date, locale) => getPart(date, locale, { year: "2-digit" }, "year"),
  m: (date, locale) => getPart(date, locale, { month: "numeric" }, "month"),
  mm: (date, locale) => getPart(date, locale, { month: "2-digit" }, "month"),
  M: (date, locale) => getPart(date, locale, { month: "narrow" }, "month"),
  MM: (date, locale) => getPart(date, locale, { month: "short" }, "month"),
  MMM: (date, locale) => getPart(date, locale, { month: "long" }, "month"),
  d: (date, locale) => getPart(date, locale, { day: "numeric" }, "day"),
  dd: (date, locale) => getPart(date, locale, { day: "2-digit" }, "day"),
  D: (date, locale) => getPart(date, locale, { weekday: "narrow" }, "weekday"),
  DD: (date, locale) => getPart(date, locale, { weekday: "short" }, "weekday"),
  DDD: (date, locale) => getPart(date, locale, { weekday: "long" }, "weekday"),
  H: (date, locale) => formatNumber(date.getHours(), locale),
  HH: (date, locale) => formatNumber(date.getHours(), locale, true),
  h: (date, locale) => formatNumber(hour12(date), locale),
  hh: (date, locale) => formatNumber(hour12(date), locale, true),
  n: (date, locale) => formatNumber(date.getMinutes(), locale),
  nn: (date, locale) => formatNumber(date.getMinutes(), locale, true),
  s: (date, locale) => formatNumber(date.getSeconds(), locale),
  ss: (date, locale) => formatNumber(date.getSeconds(), locale, true),
  a: (date, locale) =>
    getPart(date, locale, { hour: "numeric", hour12: true }, "dayPeriod"),
};

const TOKEN_LETTERS = "ymMdDHhnsa";

/**
 * Format a date with a token string.
 *
 * Tokens: `yyyy` `yy` year; `m` `mm` month number; `M` `MM` `MMM` month name
 * (narrow, short, long); `d` `dd` day; `D` `DD` `DDD` weekday (narrow, short,
 * long); `H` `HH` 24-hour; `h` `hh` 12-hour; `n` `nn` minutes; `s` `ss`
 * seconds; `a` AM/PM.
 *
 * Any other text is kept as is, including a run of a token letter with a
 * length that is not a token (`yyy`). Put `~` in front of a token letter to
 * keep it (and the same letter repeated after it) as text: `~at` gives `at`.
 */
export const formatDateWithString = (
  dateToFormat: DateOption,
  format: string,
  locale: Locale = "en-US",
) => {
  const date = getJSDateFormat(dateToFormat);
  let result = "";
  let index = 0;

  while (index < format.length) {
    const char = format[index];
    const escaped = char === "~" && TOKEN_LETTERS.includes(format[index + 1]);
    const letter = escaped ? format[index + 1] : char;

    if (!TOKEN_LETTERS.includes(letter)) {
      result += char;
      index++;
      continue;
    }

    const start = escaped ? index + 1 : index;
    let end = start;
    while (format[end] === letter) end++;
    const run = format.slice(start, end);
    const token = escaped ? undefined : formatTokens[run];

    result += token ? token(date, locale) : run;
    index = end;
  }

  return result;
};

/**
 * Turn any supported input into a Date.
 *
 * A date-only string (`"2024-03-13"`) is that calendar day in the local time
 * zone, like the object form (`{ year: 2024, month: 2, day: 13 }`). Other
 * strings and numbers go through `new Date()`. Missing fields of an object
 * default to today's.
 */
export const getJSDateFormat = (date: DateOption): Date => {
  if (date instanceof Date) return date;
  if (typeof date === "number") return new Date(date);
  if (typeof date === "string") {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
    if (dateOnly) {
      return modifiedDate(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      );
    }
    return new Date(date);
  }
  return convertDateObjectToDate(date);
};

export const convertDateToDateObject = (
  date: Date,
): MakeOptionalRequired<DateObjectUnits> => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  return {
    year,
    month,
    day,
  };
};

export const convertDateObjectToDate = (date: DateObjectUnits): Date => {
  const now = new Date();
  const year = date?.year ?? now.getFullYear();
  const month = date?.month === 0 ? 0 : date?.month ?? now.getMonth();
  const day = date?.day ?? now.getDate();
  const result = new Date(year, month, day);

  // Use setFullYear to correctly handle years less than 100
  result.setFullYear(year);

  return result;
};

export const formatDate = (
  date: DateOption,
  options?: {
    localeOptions?: LocaleOptions;
    locale?: Locale;
    format?: string;
  },
) => {
  const { localeOptions, locale, format } = options || {};
  const newDate = getJSDateFormat(date);
  return labelFormat({
    date: newDate,
    option: localeOptions || {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
    locale,
    format,
  });
};

export const labelFormat = ({
  format,
  option,
  date,
  locale,
}: {
  date: Date;
  format?: string;
  option: LocaleOptions;
  locale?: Locale;
}) => {
  return format
    ? formatDateWithString(date, format, locale)
    : date.toLocaleDateString(locale ?? "en-US", option);
};

export const formatHourWithLeadingZero = (hour?: number) => {
  return hour === 0 ? 12 : hour !== undefined ? leadingZeros(hour) : "";
};

export const formatMinuteSecondWithLeadingZero = (minSec?: number) => {
  return minSec !== undefined ? leadingZeros(minSec) : "";
};
