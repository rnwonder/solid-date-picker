import { describe, expect, test } from "vitest";
import {
  breakArrayIntoSubArrays,
  generateYearsArray,
  getDatePickerRefactoredMonth,
  getDatePickerRefactoredYear,
  getMonthDaysArray,
  getOnChangeSingleData,
  getRefactoredNextDate,
  getRefactoredPrevDate,
} from "../generate";

const values = (
  days: ReturnType<typeof getMonthDaysArray>,
  status: "prev" | "current" | "next",
) => days.filter((day) => day.month === status).map((day) => Number(day.value));

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

describe("getMonthDaysArray", () => {
  test("February 2024, week starting on Sunday", () => {
    // 1 February 2024 is a Thursday; the month has 29 days.
    const days = getMonthDaysArray(1, 2024);
    expect(days).toHaveLength(35);
    expect(values(days, "prev")).toEqual([28, 29, 30, 31]);
    expect(values(days, "current")).toEqual(range(1, 29));
    expect(values(days, "next")).toEqual([1, 2]);
    expect(days.map((day) => day.month).join(",")).toMatch(
      /^(prev,)*(current,)+(next,?)*$/,
    );
  });

  test("February 2024, week starting on Monday", () => {
    const days = getMonthDaysArray(1, 2024, { weekStartDay: 1 });
    expect(days).toHaveLength(35);
    expect(values(days, "prev")).toEqual([29, 30, 31]);
    expect(values(days, "next")).toEqual([1, 2, 3]);
  });

  test("a month that starts on the first day of the week has no previous days", () => {
    // 1 September 2024 is a Sunday.
    const days = getMonthDaysArray(8, 2024);
    expect(values(days, "prev")).toEqual([]);
    expect(days[0]).toEqual({ value: "1", month: "current" });
    expect(days).toHaveLength(35);
    expect(values(days, "next")).toEqual(range(1, 5));
  });

  test("a week start after the month's first weekday adds a leading row", () => {
    // 1 September 2024 is a Sunday; a week starting on Monday shows 6 days of August.
    const days = getMonthDaysArray(8, 2024, { weekStartDay: 1 });
    expect(values(days, "prev")).toEqual(range(26, 31));
    expect(days).toHaveLength(42);
  });

  test("a month that needs six rows", () => {
    // 1 March 2025 is a Saturday and March has 31 days.
    const days = getMonthDaysArray(2, 2025);
    expect(days).toHaveLength(42);
    expect(values(days, "prev")).toEqual(range(23, 28));
    expect(values(days, "next")).toEqual(range(1, 5));
  });

  test("January shows December of the previous year", () => {
    // 1 January 2025 is a Wednesday.
    const days = getMonthDaysArray(0, 2025);
    expect(values(days, "prev")).toEqual([29, 30, 31]);
  });

  test("days are formatted in the locale's digits", () => {
    const days = getMonthDaysArray(1, 2024, { locale: "ar-EG-u-nu-arab" });
    expect(days.find((day) => day.month === "current")?.value).toBe("١");
    expect(days.filter((day) => day.month === "current").at(-1)?.value).toBe(
      "٢٩",
    );
  });

  test("every month from 2019 to 2031, every week start", () => {
    for (let year = 2019; year <= 2031; year++) {
      for (let month = 0; month < 12; month++) {
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        const firstWeekday = new Date(year, month, 1).getDay();

        for (let weekStartDay = 0; weekStartDay < 7; weekStartDay++) {
          const days = getMonthDaysArray(month, year, { weekStartDay });
          const label = `${year}-${month + 1} (week start ${weekStartDay})`;
          const prev = values(days, "prev");
          const next = values(days, "next");

          expect([35, 42], label).toContain(days.length);
          expect(values(days, "current"), label).toEqual(range(1, daysInMonth));
          // The first day of the month sits under its weekday.
          expect(prev.length, label).toBe((firstWeekday - weekStartDay + 7) % 7);
          // Previous days end on the last day of the previous month.
          expect(prev, label).toEqual(
            range(daysInPrevMonth - prev.length + 1, daysInPrevMonth),
          );
          expect(next, label).toEqual(range(1, next.length));
          // prev, then current, then next: nothing interleaved.
          expect(
            days.map((day) => day.month),
            label,
          ).toEqual([
            ...prev.map(() => "prev"),
            ...range(1, daysInMonth).map(() => "current"),
            ...next.map(() => "next"),
          ]);
        }
      }
    }
  });
});

describe("month and year of a cell", () => {
  test("getDatePickerRefactoredMonth", () => {
    expect(getDatePickerRefactoredMonth(5, "current")).toBe(5);
    expect(getDatePickerRefactoredMonth(5, "prev")).toBe(4);
    expect(getDatePickerRefactoredMonth(5, "next")).toBe(6);
    expect(getDatePickerRefactoredMonth(0, "prev")).toBe(11);
    expect(getDatePickerRefactoredMonth(11, "next")).toBe(0);
  });

  test("getDatePickerRefactoredYear", () => {
    expect(getDatePickerRefactoredYear(2024, 5, "current")).toBe(2024);
    expect(getDatePickerRefactoredYear(2024, 5, "prev")).toBe(2024);
    expect(getDatePickerRefactoredYear(2024, 5, "next")).toBe(2024);
    expect(getDatePickerRefactoredYear(2024, 0, "prev")).toBe(2023);
    expect(getDatePickerRefactoredYear(2024, 11, "next")).toBe(2025);
  });

  test("getRefactoredPrevDate and getRefactoredNextDate", () => {
    expect(getRefactoredPrevDate(2024, 5)).toEqual({ year: 2024, month: 4 });
    expect(getRefactoredPrevDate(2024, 0)).toEqual({ year: 2023, month: 11 });
    expect(getRefactoredNextDate(2024, 5)).toEqual({ year: 2024, month: 6 });
    expect(getRefactoredNextDate(2024, 11)).toEqual({ year: 2025, month: 0 });
  });
});

describe("array helpers", () => {
  test("generateYearsArray lists years from the end down", () => {
    expect(generateYearsArray(2020, 2023)).toEqual([2023, 2022, 2021, 2020]);
    expect(generateYearsArray(2020, 2020)).toEqual([2020]);
    expect(generateYearsArray(2021, 2020)).toEqual([]);
  });

  test("breakArrayIntoSubArrays", () => {
    expect(breakArrayIntoSubArrays([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
      [7],
    ]);
    expect(breakArrayIntoSubArrays([], 3)).toEqual([]);
    const weeks = breakArrayIntoSubArrays(getMonthDaysArray(1, 2024), 7);
    expect(weeks).toHaveLength(5);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });
});

describe("getOnChangeSingleData", () => {
  const startDay = { year: 2024, month: 5, day: 10 };

  test("changes the month or the year of the selected day", () => {
    expect(
      getOnChangeSingleData({ type: "single", startDay, month: 0 }),
    ).toEqual({ type: "single", selectedDate: { year: 2024, month: 0, day: 10 } });
    expect(
      getOnChangeSingleData({ type: "single", startDay, year: 2030 }),
    ).toEqual({ type: "single", selectedDate: { year: 2030, month: 5, day: 10 } });
  });

  test("starts from today when nothing is selected", () => {
    const today = new Date();
    expect(getOnChangeSingleData({ type: "single", month: 0 })).toEqual({
      type: "single",
      selectedDate: {
        year: today.getFullYear(),
        month: 0,
        day: today.getDate(),
      },
    });
  });

  test("reports the new day through setStartDay", () => {
    let received: unknown;
    getOnChangeSingleData({
      type: "single",
      startDay,
      month: 2,
      setStartDay: (value) => (received = value),
    });
    expect(received).toEqual({ year: 2024, month: 2, day: 10 });
  });

  test("range and multiple pickers get nothing", () => {
    expect(getOnChangeSingleData({ type: "range", startDay, month: 0 })).toBe(
      null,
    );
    expect(getOnChangeSingleData({ type: "multiple", startDay, year: 2030 })).toBe(
      null,
    );
  });
});
