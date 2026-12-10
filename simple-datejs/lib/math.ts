import {
  convertDateToDateObject,
  getJSDateFormat,
  labelFormat,
} from "./format";
import {
  DateMathDiff,
  DateMathDiffUnit,
  DateOption,
  DateTimeObject,
  Locale,
  LocaleOptions,
} from "./types";

class DateMath {
  private readonly date: Date;

  private constructor(date: Date) {
    this.date = date;
  }

  static set(date: DateOption) {
    const formattedDate = getJSDateFormat(date);
    return new DateMath(formattedDate);
  }

  /**
   * Add to the date. Years, months and days move on the local calendar (the
   * time of day is kept, and a day that doesn't exist in the target month is
   * clamped: 31 January + 1 month is the last day of February). Hours,
   * minutes and seconds are exact amounts of time.
   */
  plus(options: DateTimeObject): DateMath {
    return this.shift(options, 1);
  }

  /** Subtract from the date. Same rules as `plus`. */
  minus(options: DateTimeObject): DateMath {
    return this.shift(options, -1);
  }

  private shift(options: DateTimeObject, sign: 1 | -1): DateMath {
    const {
      day = 0,
      month = 0,
      year = 0,
      hour = 0,
      minute = 0,
      second = 0,
    } = options;
    const newDate = new Date(this.date.getTime());

    const months = sign * (year * 12 + month);
    if (months) {
      const dayOfMonth = newDate.getDate();
      newDate.setDate(1);
      newDate.setMonth(newDate.getMonth() + months);
      // setFullYear, not the Date constructor, which reads years 0-99 as 1900-1999.
      const lastDay = new Date(newDate.getTime());
      lastDay.setFullYear(newDate.getFullYear(), newDate.getMonth() + 1, 0);
      const daysInMonth = lastDay.getDate();
      newDate.setDate(Math.min(dayOfMonth, daysInMonth));
    }
    if (day) newDate.setDate(newDate.getDate() + sign * day);

    const milliseconds = sign * (hour * 3600 + minute * 60 + second) * 1000;
    if (milliseconds) newDate.setTime(newDate.getTime() + milliseconds);

    return new DateMath(newDate);
  }

  diffNow(units?: DateMathDiffUnit[]) {
    return this.diff(new DateMath(new Date()), units);
  }

  /**
   * Difference between two dates. Milliseconds to hours are exact time; days
   * and weeks count local calendar days (a day with a daylight saving change
   * is still one day); months, quarters and years compare the local calendar
   * month of each date. Every unit is unsigned, so the order of the two
   * dates does not matter.
   */
  diff(
    other: DateMath,
    units: DateMathDiffUnit[] = ["milliseconds"],
  ): DateMathDiff {
    const diffObject: DateMathDiff = {};

    const milliseconds = Math.abs(this.date.getTime() - other.date.getTime());
    const calendarDays =
      Math.abs(wallClockTime(this.date) - wallClockTime(other.date)) /
      (1000 * 60 * 60 * 24);
    const months = Math.abs(
      (this.date.getFullYear() - other.date.getFullYear()) * 12 +
        (this.date.getMonth() - other.date.getMonth()),
    );

    if (units.includes("milliseconds")) {
      diffObject["milliseconds"] = milliseconds;
    }
    if (units.includes("seconds")) {
      diffObject["seconds"] = milliseconds / 1000;
    }
    if (units.includes("minutes")) {
      diffObject["minutes"] = milliseconds / (1000 * 60);
    }
    if (units.includes("hours")) {
      diffObject["hours"] = milliseconds / (1000 * 60 * 60);
    }
    if (units.includes("days")) {
      diffObject["days"] = calendarDays;
    }
    if (units.includes("weeks")) {
      diffObject["weeks"] = calendarDays / 7;
    }
    if (units.includes("months")) {
      diffObject["months"] = months;
    }
    if (units.includes("quarters")) {
      diffObject["quarters"] = months / 3;
    }
    if (units.includes("years")) {
      diffObject["years"] = months / 12;
    }

    return diffObject;
  }

  toString(options?: {
    format?: string;
    localeOptions?: LocaleOptions;
    locale?: Locale;
  }) {
    const { localeOptions, locale, format } = options || {};
    return labelFormat({
      date: this.date,
      option: localeOptions || {
        month: "short",
        day: "numeric",
        year: "numeric",
      },
      locale,
      format,
    });
  }

  toObject() {
    return convertDateToDateObject(this.date);
  }

  toJSDate() {
    return this.date;
  }

  toMillis() {
    return this.date.getTime();
  }

  toISO() {
    return this.date.toISOString();
  }
}

/** The date's local wall-clock time, as if the time zone had no offset. */
const wallClockTime = (date: Date) =>
  date.getTime() - date.getTimezoneOffset() * 60 * 1000;

export default DateMath;
