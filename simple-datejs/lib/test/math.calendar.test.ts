import { describe, expect, test } from "vitest";
import DateMath from "../math";

// Calendar arithmetic must give the same calendar result in every time zone.
// Run with `pnpm run test:tz` to check several of them.

const ymd = (math: DateMath) => {
  const { year, month, day } = math.toObject();
  return [year, month, day];
};
const local = (year: number, month: number, day: number, ...time: number[]) =>
  new Date(year, month, day, ...(time as []));

describe("DateMath.set", () => {
  test("a date-only string is that local day", () => {
    expect(ymd(DateMath.set("2018-03-13"))).toEqual([2018, 2, 13]);
    expect(ymd(DateMath.set("2024-01-01"))).toEqual([2024, 0, 1]);
    expect(ymd(DateMath.set("2024-12-31"))).toEqual([2024, 11, 31]);
    expect(DateMath.set("2018-03-13").toString()).toBe("Mar 13, 2018");
  });

  test("a date object is that local day", () => {
    expect(DateMath.set({ year: 2023, month: 1, day: 14 }).toMillis()).toBe(
      local(2023, 1, 14).getTime(),
    );
  });
});

describe("DateMath.plus / minus on the calendar", () => {
  test("month clamping uses the real length of February in years 0-99", () => {
    // Year 0 is a leap year; JavaScript's Date would read it as 1900, which isn't.
    expect(ymd(DateMath.set({ year: 0, month: 0, day: 31 }).plus({ month: 1 }))).toEqual([0, 1, 29]);
    expect(ymd(DateMath.set({ year: 1, month: 0, day: 31 }).plus({ month: 1 }))).toEqual([1, 1, 28]);
    expect(ymd(DateMath.set({ year: 4, month: 2, day: 31 }).minus({ month: 1 }))).toEqual([4, 1, 29]);
  });

  test("adding days moves whole calendar days", () => {
    // Around the 2026 daylight saving changes in Europe and North America.
    for (const [month, day] of [
      [2, 7],
      [2, 8],
      [2, 28],
      [2, 29],
      [9, 24],
      [9, 25],
      [9, 31],
      [10, 1],
    ]) {
      const start = DateMath.set({ year: 2026, month, day });
      expect(ymd(start.plus({ day: 1 }))).toEqual(ymd(DateMath.set(local(2026, month, day + 1))));
      expect(ymd(start.minus({ day: 1 }))).toEqual(ymd(DateMath.set(local(2026, month, day - 1))));
    }
  });

  test("the first of a month plus one month is the first of the next", () => {
    for (let month = 0; month < 12; month++) {
      expect(
        ymd(DateMath.set({ year: 2026, month, day: 1 }).plus({ month: 1 })),
      ).toEqual(month === 11 ? [2027, 0, 1] : [2026, month + 1, 1]);
      expect(
        ymd(DateMath.set({ year: 2026, month, day: 1 }).minus({ month: 1 })),
      ).toEqual(month === 0 ? [2025, 11, 1] : [2026, month - 1, 1]);
    }
  });

  test("a day missing from the target month is clamped to its last day", () => {
    const jan31 = { year: 2023, month: 0, day: 31 };
    expect(ymd(DateMath.set(jan31).plus({ month: 1 }))).toEqual([2023, 1, 28]);
    expect(ymd(DateMath.set(jan31).plus({ month: 3 }))).toEqual([2023, 3, 30]);
    expect(ymd(DateMath.set(jan31).plus({ month: 13 }))).toEqual([2024, 1, 29]);
    expect(
      ymd(DateMath.set({ year: 2023, month: 2, day: 31 }).minus({ month: 1 })),
    ).toEqual([2023, 1, 28]);
    expect(
      ymd(DateMath.set({ year: 2024, month: 2, day: 31 }).minus({ month: 1 })),
    ).toEqual([2024, 1, 29]);
  });

  test("29 February plus or minus a year", () => {
    const leapDay = { year: 2024, month: 1, day: 29 };
    expect(ymd(DateMath.set(leapDay).plus({ year: 1 }))).toEqual([2025, 1, 28]);
    expect(ymd(DateMath.set(leapDay).minus({ year: 1 }))).toEqual([2023, 1, 28]);
    expect(ymd(DateMath.set(leapDay).plus({ year: 4 }))).toEqual([2028, 1, 29]);
  });

  test("across a year boundary", () => {
    expect(
      ymd(DateMath.set({ year: 2025, month: 11, day: 31 }).plus({ day: 1 })),
    ).toEqual([2026, 0, 1]);
    expect(
      ymd(DateMath.set({ year: 2026, month: 0, day: 1 }).minus({ day: 1 })),
    ).toEqual([2025, 11, 31]);
    expect(
      ymd(DateMath.set({ year: 2025, month: 10, day: 15 }).plus({ month: 3 })),
    ).toEqual([2026, 1, 15]);
  });

  test("the time of day is kept", () => {
    const start = DateMath.set(local(2026, 5, 10, 10, 30, 15));
    for (const options of [{ day: 45 }, { month: 5 }, { year: 2 }]) {
      const result = start.plus(options).toJSDate();
      expect([
        result.getHours(),
        result.getMinutes(),
        result.getSeconds(),
      ]).toEqual([10, 30, 15]);
    }
  });

  test("years, months and days are applied together", () => {
    expect(
      ymd(
        DateMath.set({ year: 2023, month: 1, day: 14 }).plus({
          year: 2,
          month: 2,
          day: 2,
        }),
      ),
    ).toEqual([2025, 3, 16]);
    expect(
      ymd(
        DateMath.set({ year: 2023, month: 1, day: 14 }).minus({
          year: 2,
          month: 2,
          day: 2,
        }),
      ),
    ).toEqual([2020, 11, 12]);
  });

  test("the original is not changed", () => {
    const start = DateMath.set({ year: 2023, month: 1, day: 14 });
    start.plus({ day: 5, month: 1, hour: 3 });
    start.minus({ year: 1 });
    expect(ymd(start)).toEqual([2023, 1, 14]);
  });
});

describe("DateMath.plus / minus exact time", () => {
  test("hours, minutes and seconds are exact amounts of time", () => {
    const start = DateMath.set(local(2026, 2, 7, 12, 0, 0));
    expect(start.plus({ hour: 24 }).toMillis() - start.toMillis()).toBe(
      24 * 3600 * 1000,
    );
    expect(start.plus({ minute: 90 }).toMillis() - start.toMillis()).toBe(
      90 * 60 * 1000,
    );
    expect(start.toMillis() - start.minus({ second: 45 }).toMillis()).toBe(
      45 * 1000,
    );
    expect(
      start.plus({ hour: 1, minute: 1, second: 1 }).toMillis() -
        start.toMillis(),
    ).toBe(3661 * 1000);
  });
});

describe("DateMath.diff on the calendar", () => {
  test("days between two dates are whole numbers", () => {
    // Both ranges contain a daylight saving change in many time zones.
    expect(
      DateMath.set("2026-03-31").diff(DateMath.set("2026-03-01"), ["days"]),
    ).toEqual({ days: 30 });
    expect(
      DateMath.set("2026-11-30").diff(DateMath.set("2026-10-01"), [
        "days",
        "weeks",
      ]),
    ).toEqual({ days: 60, weeks: 60 / 7 });
    expect(
      DateMath.set({ year: 2026, month: 11, day: 31 }).diff(
        DateMath.set({ year: 2026, month: 0, day: 1 }),
        ["days"],
      ),
    ).toEqual({ days: 364 });
  });

  test("days keep the time of day into account", () => {
    expect(
      DateMath.set(local(2026, 5, 11, 12)).diff(
        DateMath.set(local(2026, 5, 10, 0)),
        ["days"],
      ),
    ).toEqual({ days: 1.5 });
  });

  test("months, quarters and years use the local calendar month", () => {
    // The first and last moments of a month belong to that month everywhere.
    const startOfMarch = DateMath.set(local(2026, 2, 1, 0, 0, 0));
    const endOfMarch = DateMath.set(local(2026, 2, 31, 23, 59, 59));
    const startOfJanuary = DateMath.set(local(2025, 0, 1, 0, 0, 0));

    expect(endOfMarch.diff(startOfMarch, ["months"])).toEqual({ months: 0 });
    expect(startOfMarch.diff(startOfJanuary, ["months"])).toEqual({
      months: 14,
    });
    expect(endOfMarch.diff(startOfJanuary, ["months"])).toEqual({ months: 14 });
    expect(
      startOfMarch.diff(startOfJanuary, ["months", "quarters", "years"]),
    ).toEqual({ months: 14, quarters: 14 / 3, years: 14 / 12 });
  });

  test("every unit is unsigned, whichever date comes first", () => {
    const earlier = DateMath.set(local(2025, 0, 1, 12));
    const later = DateMath.set(local(2026, 2, 1, 12));
    const units = ["days", "weeks", "months", "quarters", "years"] as const;
    expect(earlier.diff(later, [...units])).toEqual(
      later.diff(earlier, [...units]),
    );
    expect(earlier.diff(later, ["months"])).toEqual({ months: 14 });
    expect(earlier.diff(later, ["milliseconds"]).milliseconds).toBeGreaterThan(
      0,
    );
  });

  test("plus then diff round-trips", () => {
    const start = DateMath.set("2026-01-15");
    expect(start.plus({ day: 100 }).diff(start, ["days"])).toEqual({
      days: 100,
    });
    expect(start.plus({ month: 7 }).diff(start, ["months"])).toEqual({
      months: 7,
    });
  });
});
