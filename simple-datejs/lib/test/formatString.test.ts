import { describe, expect, test } from "vitest";
import { formatDate, formatDateWithString, getJSDateFormat } from "../format";

// Monday 1 March 2021, 15:07:09 local time.
const afternoon = new Date(2021, 2, 1, 15, 7, 9);
// Friday 5 February 2021, 00:05:03 local time.
const midnight = new Date(2021, 1, 5, 0, 5, 3);
const noon = new Date(2021, 1, 5, 12, 0, 0);

describe("formatDateWithString: time tokens", () => {
  test("12-hour tokens don't repeat the meridiem", () => {
    expect(formatDateWithString(afternoon, "h:nn a")).toBe("3:07 PM");
    expect(formatDateWithString(afternoon, "hh:nn:ss a")).toBe("03:07:09 PM");
  });

  test("midnight and noon on the 12-hour clock", () => {
    expect(formatDateWithString(midnight, "h a")).toBe("12 AM");
    expect(formatDateWithString(noon, "h a")).toBe("12 PM");
  });

  test("24-hour tokens", () => {
    expect(formatDateWithString(afternoon, "H:nn")).toBe("15:07");
    expect(formatDateWithString(afternoon, "HH:nn:ss")).toBe("15:07:09");
    expect(formatDateWithString(midnight, "H:nn")).toBe("0:05");
    expect(formatDateWithString(midnight, "HH:nn:ss")).toBe("00:05:03");
  });

  test("unpadded minutes and seconds", () => {
    expect(formatDateWithString(afternoon, "n s")).toBe("7 9");
    expect(formatDateWithString(midnight, "n s")).toBe("5 3");
  });
});

describe("formatDateWithString: date tokens", () => {
  test("every date token", () => {
    expect(formatDateWithString(midnight, "yyyy yy")).toBe("2021 21");
    expect(formatDateWithString(midnight, "m mm M MM MMM")).toBe(
      "2 02 F Feb February",
    );
    expect(formatDateWithString(midnight, "d dd D DD DDD")).toBe(
      "5 05 F Fri Friday",
    );
  });

  test("a value is never read again as a token", () => {
    // "Monday", "March" and "PM" all contain token letters.
    expect(formatDateWithString(afternoon, "DDD a MMM")).toBe(
      "Monday PM March",
    );
    expect(formatDateWithString(afternoon, "MMM DDD")).toBe("March Monday");
  });

  test("date and time together", () => {
    expect(formatDateWithString(afternoon, "DD, d MM yyyy, hh:nn a")).toBe(
      "Mon, 1 Mar 2021, 03:07 PM",
    );
  });
});

describe("formatDateWithString: text and escaping", () => {
  test("text without token letters is kept", () => {
    expect(formatDateWithString(afternoon, "[yyyy] / (mm) - dd!")).toBe(
      "[2021] / (03) - 01!",
    );
  });

  test("~ keeps a token letter as text", () => {
    expect(formatDateWithString(afternoon, "~at")).toBe("at");
    expect(formatDateWithString(afternoon, "h:nn a ~at d MM")).toBe(
      "3:07 PM at 1 Mar",
    );
  });

  test("~ covers the same letter repeated after it, nothing more", () => {
    expect(formatDateWithString(afternoon, "~dd")).toBe("dd");
    // French style "15h07": the h is text, nn is still a token.
    expect(formatDateWithString(afternoon, "H~hnn")).toBe("15h07");
    expect(formatDateWithString(afternoon, "~d~ay d")).toBe("day 1");
  });

  test("~ before anything else is kept", () => {
    expect(formatDateWithString(afternoon, "~ yyyy ~T")).toBe("~ 2021 ~T");
  });

  test("a run with a length that is not a token is kept", () => {
    expect(formatDateWithString(afternoon, "yyy y yyyyy")).toBe("yyy y yyyyy");
    expect(formatDateWithString(afternoon, "ddd mmm aa")).toBe("ddd mmm aa");
    expect(formatDateWithString(afternoon, "DDDD MMMM HHH")).toBe(
      "DDDD MMMM HHH",
    );
  });

  test("empty format", () => {
    expect(formatDateWithString(afternoon, "")).toBe("");
  });
});

describe("formatDateWithString: locales", () => {
  const dayPeriod = (date: Date, locale: string) =>
    new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true })
      .formatToParts(date)
      .find((part) => part.type === "dayPeriod")!.value;

  test("AM/PM uses the locale's wording", () => {
    for (const locale of ["es-ES", "ja-JP", "ar-EG", "de-DE"]) {
      const period = dayPeriod(afternoon, locale);
      expect(period).not.toBe("");
      expect(formatDateWithString(afternoon, "a", locale)).toBe(period);
    }
  });

  test("numbers come without the locale's date suffixes", () => {
    // ja-JP formats a lone year as "2021年"; a token is only the number.
    expect(formatDateWithString(midnight, "yyyy/m/d", "ja-JP")).toBe(
      "2021/2/5",
    );
    expect(formatDateWithString(midnight, "yyyy年m月d日", "ja-JP")).toBe(
      "2021年2月5日",
    );
  });

  test("names follow the locale", () => {
    expect(formatDateWithString(midnight, "DDD - MMM - yyyy", "es-MX")).toBe(
      "viernes - febrero - 2021",
    );
    expect(formatDateWithString(midnight, "d MMM", "fr-FR")).toBe("5 février");
  });

  test("digits follow the locale's numbering system", () => {
    const result = formatDateWithString(
      afternoon,
      "dd/mm/yyyy HH:nn",
      "ar-EG-u-nu-arab",
    );
    expect(result).toBe("٠١/٠٣/٢٠٢١ ١٥:٠٧");
  });
});

describe("getJSDateFormat", () => {
  test("a date-only string is that day in the local time zone", () => {
    const date = getJSDateFormat("2018-03-13");
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([
      2018, 2, 13,
    ]);
    expect([date.getHours(), date.getMinutes()]).toEqual([0, 0]);
    expect(formatDate("2018-03-13", { format: "d MMM yyyy" })).toBe(
      "13 March 2018",
    );
    expect(formatDate("2018-03-13")).toBe("Mar 13, 2018");
  });

  test("first and last day of a year stay in that year", () => {
    expect(formatDate("2024-01-01", { format: "dd/mm/yyyy" })).toBe(
      "01/01/2024",
    );
    expect(formatDate("2024-12-31", { format: "dd/mm/yyyy" })).toBe(
      "31/12/2024",
    );
  });

  test("a string with a time is left to Date", () => {
    const instant = "2018-03-13T10:20:30Z";
    expect(getJSDateFormat(instant).getTime()).toBe(Date.parse(instant));
    const local = "2018-03-13T10:20:30";
    expect(getJSDateFormat(local).getHours()).toBe(10);
  });

  test("numbers are timestamps and Dates are returned as they are", () => {
    expect(getJSDateFormat(1612134000000).getTime()).toBe(1612134000000);
    const date = new Date(2021, 1, 1);
    expect(getJSDateFormat(date)).toBe(date);
  });

  test("a date object is a local day", () => {
    const date = getJSDateFormat({ year: 2024, month: 0, day: 5 });
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([
      2024, 0, 5,
    ]);
  });

  test("missing fields of a date object default to today's", () => {
    const today = new Date();
    const onlyYear = getJSDateFormat({ year: 2001, month: 0, day: 1 });
    expect(onlyYear.getFullYear()).toBe(2001);

    const onlyDay = getJSDateFormat({ day: 1 });
    expect(Number.isNaN(onlyDay.getTime())).toBe(false);
    expect([onlyDay.getFullYear(), onlyDay.getMonth(), onlyDay.getDate()]).toEqual(
      [today.getFullYear(), today.getMonth(), 1],
    );

    const yearAndMonth = getJSDateFormat({ year: 2024, month: 0 });
    expect(Number.isNaN(yearAndMonth.getTime())).toBe(false);
    expect([yearAndMonth.getFullYear(), yearAndMonth.getMonth()]).toEqual([
      2024, 0,
    ]);
  });

  test("years below 100 are kept", () => {
    expect(getJSDateFormat({ year: 99, month: 1, day: 3 }).getFullYear()).toBe(
      99,
    );
  });
});
