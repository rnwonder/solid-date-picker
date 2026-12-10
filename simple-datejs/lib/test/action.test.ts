import { describe, expect, test } from "vitest";
import { handleDateRange } from "../action";
import { MonthDaysObject } from "../types";

const d = (year: number, month: number, day: number) => ({ year, month, day });
const cell = (
  value: number,
  month: MonthDaysObject["month"] = "current",
): MonthDaysObject => ({ value, month });

// The calendar shows February 2024 unless a test says otherwise.
const view = { year: 2024, month: 1 };

describe("handleDateRange: picking", () => {
  test("the first click sets the start", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(10),
        startDay: undefined,
        endDay: undefined,
      }),
    ).toEqual({ start: d(2024, 1, 10), end: undefined, initial: true });
  });

  test("a click with a complete range starts a new one", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(22),
        startDay: d(2024, 1, 10),
        endDay: d(2024, 1, 15),
      }),
    ).toEqual({ start: d(2024, 1, 22), end: undefined, initial: true });
  });

  test("the second click after the start sets the end", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(15),
        startDay: d(2024, 1, 10),
        endDay: undefined,
      }),
    ).toEqual({ start: d(2024, 1, 10), end: d(2024, 1, 15) });
  });

  test("the second click before the start swaps them", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(3),
        startDay: d(2024, 1, 10),
        endDay: undefined,
      }),
    ).toEqual({ start: d(2024, 1, 3), end: d(2024, 1, 10) });
  });

  test("the same day twice is a one-day range", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(10),
        startDay: d(2024, 1, 10),
        endDay: undefined,
      }),
    ).toEqual({ start: d(2024, 1, 10), end: d(2024, 1, 10) });
  });

  test("disallowSameDayRange keeps only the start", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(10),
        startDay: d(2024, 1, 10),
        endDay: undefined,
        disallowSameDayRange: true,
      }),
    ).toEqual({ start: d(2024, 1, 10) });
  });

  test("year and month can be accessors", () => {
    expect(
      handleDateRange({
        year: () => 2024,
        month: () => 1,
        day: cell(15),
        startDay: d(2024, 1, 10),
        endDay: undefined,
      }),
    ).toEqual({ start: d(2024, 1, 10), end: d(2024, 1, 15) });
  });
});

describe("handleDateRange: days of the adjacent months", () => {
  test("a next-month cell", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(2, "next"),
        startDay: d(2024, 1, 25),
        endDay: undefined,
      }),
    ).toEqual({ start: d(2024, 1, 25), end: d(2024, 2, 2) });
  });

  test("a previous-month cell", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(30, "prev"),
        startDay: undefined,
        endDay: undefined,
      }),
    ).toEqual({ start: d(2024, 0, 30), end: undefined, initial: true });
  });

  test("a next-month cell in December belongs to the next year", () => {
    expect(
      handleDateRange({
        year: 2025,
        month: 11,
        day: cell(2, "next"),
        startDay: d(2025, 11, 28),
        endDay: undefined,
      }),
    ).toEqual({ start: d(2025, 11, 28), end: d(2026, 0, 2) });
  });

  test("a previous-month cell in January belongs to the previous year", () => {
    expect(
      handleDateRange({
        year: 2026,
        month: 0,
        day: cell(29, "prev"),
        startDay: d(2026, 0, 5),
        endDay: undefined,
      }),
    ).toEqual({ start: d(2025, 11, 29), end: d(2026, 0, 5) });
  });
});

describe("handleDateRange: disabled and enabled days", () => {
  const disabledDays = [d(2024, 1, 14)];

  test("a range over a disabled day restarts from the clicked day", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(20),
        startDay: d(2024, 1, 10),
        endDay: undefined,
        disabledDays,
      }),
    ).toEqual({ start: d(2024, 1, 20), initial: true });
  });

  test("a backwards range over a disabled day restarts too", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(10),
        startDay: d(2024, 1, 20),
        endDay: undefined,
        disabledDays,
      }),
    ).toEqual({ start: d(2024, 1, 10), initial: true });
  });

  test("a range that stops before the disabled day is fine", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(13),
        startDay: d(2024, 1, 10),
        endDay: undefined,
        disabledDays,
      }),
    ).toEqual({ start: d(2024, 1, 10), end: d(2024, 1, 13) });
  });

  test("a disabled range of days", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(5, "next"),
        startDay: d(2024, 1, 10),
        endDay: undefined,
        disabledDays: [{ start: d(2024, 1, 27), end: d(2024, 2, 2) }],
      }),
    ).toEqual({ start: d(2024, 2, 5), initial: true });
  });

  test("hovering over a disabled day keeps only the start", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(20),
        startDay: d(2024, 1, 10),
        endDay: undefined,
        disabledDays,
        hover: true,
      }),
    ).toEqual({ start: d(2024, 1, 10) });
  });

  test("a range must stay inside the enabled days", () => {
    const enabledDays = [{ start: d(2024, 1, 5), end: d(2024, 1, 15) }];
    expect(
      handleDateRange({
        ...view,
        day: cell(15),
        startDay: d(2024, 1, 5),
        endDay: undefined,
        enabledDays,
      }),
    ).toEqual({ start: d(2024, 1, 5), end: d(2024, 1, 15) });
    expect(
      handleDateRange({
        ...view,
        day: cell(18),
        startDay: d(2024, 1, 5),
        endDay: undefined,
        enabledDays,
      }),
    ).toEqual({ start: d(2024, 1, 18), initial: true });
  });

  test("a long range across a daylight saving change", () => {
    // 1 March to 30 April 2026: clocks change in between in many zones.
    expect(
      handleDateRange({
        year: 2026,
        month: 3,
        day: cell(30),
        startDay: d(2026, 2, 1),
        endDay: undefined,
        disabledDays: [d(2026, 4, 1)],
      }),
    ).toEqual({ start: d(2026, 2, 1), end: d(2026, 3, 30) });
    expect(
      handleDateRange({
        year: 2026,
        month: 3,
        day: cell(30),
        startDay: d(2026, 2, 1),
        endDay: undefined,
        disabledDays: [d(2026, 2, 29)],
      }),
    ).toEqual({ start: d(2026, 3, 30), initial: true });
  });
});

describe("handleDateRange: hover", () => {
  test("hovering after the start previews the end", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(18),
        startDay: d(2024, 1, 10),
        endDay: undefined,
        hover: true,
      }),
    ).toEqual({ start: d(2024, 1, 10), end: d(2024, 1, 18) });
  });

  test("hovering without a start changes nothing", () => {
    expect(
      handleDateRange({
        ...view,
        day: cell(18),
        startDay: undefined,
        endDay: undefined,
        hover: true,
      }),
    ).toEqual({ start: undefined, end: undefined });
  });

  test("an incomplete start is returned as it is", () => {
    const startDay = { year: 2024, month: 1 };
    expect(
      handleDateRange({
        ...view,
        day: cell(18),
        startDay,
        endDay: undefined,
      }),
    ).toEqual({ start: startDay, end: undefined });
  });
});
