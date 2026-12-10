import { describe, expect, test } from "vitest";
import DateMath from "../math";

describe("DateMath.diff", () => {
  // Exact amounts of time: use instants so the result is the same everywhere.
  const instant1 = "2017-02-13T00:00:00Z";
  const instant2 = "2018-03-13T00:00:00Z";
  // Calendar units: date-only strings are local calendar days.
  const date1 = "2017-02-13";
  const date2 = "2018-03-13";

  test("should return the difference between two dates in milliseconds", () => {
    expect(DateMath.set(instant2).diff(DateMath.set(instant1)))
      .toMatchInlineSnapshot(`
      {
        "milliseconds": 33955200000,
      }
    `);
  });
  test("should return the difference between two dates in seconds", () => {
    expect(DateMath.set(instant2).diff(DateMath.set(instant1), ["seconds"]))
      .toMatchInlineSnapshot(`
      {
        "seconds": 33955200,
      }
    `);
  });
  test("should return the difference between two dates in hours", () => {
    expect(DateMath.set(instant2).diff(DateMath.set(instant1), ["hours"]))
      .toMatchInlineSnapshot(`
      {
        "hours": 9432,
      }
    `);
  });
  test("should return the difference between two dates in days", () => {
    expect(DateMath.set(date2).diff(DateMath.set(date1), ["days"]))
      .toMatchInlineSnapshot(`
      {
        "days": 393,
      }
    `);
  });
  test("should return the difference between two dates in weeks", () => {
    expect(DateMath.set(date2).diff(DateMath.set(date1), ["weeks"]))
      .toMatchInlineSnapshot(`
      {
        "weeks": 56.142857142857146,
      }
    `);
  });
  test("should return the difference between two dates in months", () => {
    expect(DateMath.set(date2).diff(DateMath.set(date1), ["months"]))
      .toMatchInlineSnapshot(`
      {
        "months": 13,
      }
    `);
  });
  test("should return the difference between two dates in quarters", () => {
    expect(DateMath.set(date2).diff(DateMath.set(date1), ["quarters"]))
      .toMatchInlineSnapshot(`
      {
        "quarters": 4.333333333333333,
      }
    `);
  });
  test("should return the difference between two dates in years", () => {
    expect(DateMath.set(date2).diff(DateMath.set(date1), ["years"]))
      .toMatchInlineSnapshot(`
      {
        "years": 1.0833333333333333,
      }
    `);
  });
  test("should return the difference between two dates in all", () => {
    // The exact-time units between two local midnights depend on daylight
    // saving, so compare them with what the Date objects say.
    const milliseconds =
      new Date(2018, 2, 13).getTime() - new Date(2017, 1, 13).getTime();

    expect(
      DateMath.set(date2).diff(DateMath.set(date1), [
        "milliseconds",
        "seconds",
        "minutes",
        "hours",
        "days",
        "weeks",
        "quarters",
        "years",
      ]),
    ).toEqual({
      days: 393,
      hours: milliseconds / 3600000,
      milliseconds,
      minutes: milliseconds / 60000,
      quarters: 4.333333333333333,
      seconds: milliseconds / 1000,
      weeks: 56.142857142857146,
      years: 1.0833333333333333,
    });
  });
});

describe("DateMath.plus", () => {
  test("Add 2 days to a given date and return date in ISO string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    // Local midnight, whatever the time zone.
    expect(DateMath.set(date).plus({ day: 2 }).toISO()).toBe(
      new Date(2023, 1, 16).toISOString(),
    );
  });

  test("Add 2 days to a given date and return date in object", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(DateMath.set(date).plus({ day: 2 }).toObject())
      .toMatchInlineSnapshot(`
      {
        "day": 16,
        "month": 1,
        "year": 2023,
      }
    `);
  });

  test("Add 2 days to a given date and return date in millisecond string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(DateMath.set(date).plus({ day: 2 }).toMillis()).toBe(
      new Date(2023, 1, 16).getTime(),
    );
  });

  test("Add 2 days to a given date and return date in JSDate string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(DateMath.set(date).plus({ day: 2 }).toJSDate()).toBeInstanceOf(Date);
  });

  test("Add 2 days to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).plus({ day: 2 }).toString(),
    ).toMatchInlineSnapshot('"Feb 16, 2023"');
  });
  test("Add 2 years to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).plus({ year: 2 }).toString(),
    ).toMatchInlineSnapshot('"Feb 14, 2025"');
  });
  test("Add 2 months to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).plus({ month: 2 }).toString(),
    ).toMatchInlineSnapshot('"Apr 14, 2023"');
  });
  test("Add 24 hours to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).plus({ hour: 24 }).toString(),
    ).toMatchInlineSnapshot('"Feb 15, 2023"');
  });
  test("Add 1440 minutes to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).plus({ minute: 1440 }).toString(),
    ).toMatchInlineSnapshot('"Feb 15, 2023"');
  });

  test("Add 86400 seconds to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date)
        .plus({ second: 86400 })
        .toString({ format: "DDD, MMM dd yyyy" }),
    ).toMatchInlineSnapshot('"Wednesday, February 15 2023"');
  });

  test("Add 2 years, 2 months, 2 days, 24 hours, 1440 minutes and 86400 seconds to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date)
        .plus({
          year: 2,
          month: 2,
          day: 2,
          hour: 24,
          minute: 1440,
          second: 86400,
        })
        .toString(),
    ).toMatchInlineSnapshot('"Apr 19, 2025"');
  });
});

describe("DateMath.minus", () => {
  test("Subtract 2 days to a given date and return date in ISO string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(DateMath.set(date).minus({ day: 2 }).toISO()).toBe(
      new Date(2023, 1, 12).toISOString(),
    );
  });

  test("Subtract 2 days to a given date and return date in object string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(DateMath.set(date).minus({ day: 2 }).toObject())
      .toMatchInlineSnapshot(`
          {
            "day": 12,
            "month": 1,
            "year": 2023,
          }
        `);
  });

  test("Subtract 2 days to a given date and return date in millisecond string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(DateMath.set(date).minus({ day: 2 }).toMillis()).toBe(
      new Date(2023, 1, 12).getTime(),
    );
  });

  test("Subtract 2 days to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).minus({ day: 2 }).toString(),
    ).toMatchInlineSnapshot('"Feb 12, 2023"');
  });
  test("Subtract 2 years to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).minus({ year: 2 }).toString(),
    ).toMatchInlineSnapshot('"Feb 14, 2021"');
  });
  test("Subtract 2 months to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).minus({ month: 2 }).toString(),
    ).toMatchInlineSnapshot('"Dec 14, 2022"');
  });
  test("Subtract 24 hours to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).minus({ hour: 24 }).toString(),
    ).toMatchInlineSnapshot('"Feb 13, 2023"');
  });
  test("Subtract 1440 minutes to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).minus({ minute: 1440 }).toString(),
    ).toMatchInlineSnapshot('"Feb 13, 2023"');
  });

  test("Subtract 86400 seconds to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date).minus({ second: 86400 }).toString(),
    ).toMatchInlineSnapshot('"Feb 13, 2023"');
  });

  test("Subtract 2 years, 2 months, 2 days, 24 hours, 1440 minutes and 86400 seconds to a given date and return date in string format string", () => {
    const date = { month: 1, day: 14, year: 2023 };

    expect(
      DateMath.set(date)
        .minus({
          year: 2,
          month: 2,
          day: 2,
          hour: 24,
          minute: 1440,
          second: 86400,
        })
        .toString({ localeOptions: { dateStyle: "full" } }),
    ).toMatchInlineSnapshot('"Wednesday, December 9, 2020"');
  });
});
