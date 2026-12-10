import { describe, expect, test } from "vitest";
import { applyDateRangeProps } from "../dayProps";
import { getMonthDaysArray } from "../generate";
import {
  CustomAccessor,
  getDatePickerRefactoredMonth,
  getDatePickerRefactoredYear,
} from "../generate";
import {
  checkIfItsTodayDate,
  compareObjectDate,
  isBeforeDate,
  isDayInBetweenRange,
  isDayTipRange,
  isMinMaxDate,
  isNotPartOfEnabledDays,
  isPartOfDisabledDays,
  isWeekendStatus,
} from "../general";
import { getAccessorValue, modifiedDate } from "../localHelpers";
import {
  ApplyDateRange,
  DateObjectUnits,
  HoverRangeValue,
  MonthDaysObject,
} from "../types";

// Frozen copy of applyDateRangeProps as of v1.1.2. The optimized version must
// return exactly the same object for every input.
const referenceApplyDateRangeProps = ({
  year,
  month,
  endDay,
  day,
  startDay,
  customDaysClassName,
  multipleObject,
  hideOutSideDays,
  hoverRangeValue,
  minDate,
  maxDate,
  disabledDays,
  enabledDays,
}: Parameters<typeof applyDateRangeProps>[0]): ApplyDateRange => {
  const date = `${getAccessorValue(year)}-${getDatePickerRefactoredMonth(getAccessorValue(month), day.month)}-${
    day.value
  }`;
  return {
    dayRangeEndHover: referenceCheckHoverEnd(
      hoverRangeValue,
      startDay,
      day,
      year,
      month,
    ),
    dayRangeStartEnd:
      (getAccessorValue(hoverRangeValue).start || startDay) &&
      (getAccessorValue(hoverRangeValue).end || endDay) &&
      (isDayTipRange({
        year: getAccessorValue(year),
        month: getAccessorValue(month),
        day: day.value as any,
        dateRange: getAccessorValue(hoverRangeValue).start || startDay,
        monthStatus: day.month,
      }) ||
        isDayTipRange({
          year: getAccessorValue(year),
          month: getAccessorValue(month),
          day: day.value as any,
          dateRange: getAccessorValue(hoverRangeValue).end || endDay,
          monthStatus: day.month,
        })),
    dayRangeBetween: isDayInBetweenRange({
      year: getAccessorValue(year),
      month: getAccessorValue(month),
      day: day.value as any,
      startDate: getAccessorValue(hoverRangeValue).start || startDay,
      endDate: getAccessorValue(hoverRangeValue).end || endDay,
      monthStatus: day.month,
    }),
    dayRangeStart: isDayTipRange({
      year: getAccessorValue(year),
      month: getAccessorValue(month),
      day: day.value as any,
      dateRange: getAccessorValue(hoverRangeValue).start || startDay,
      monthStatus: day.month,
    }),
    dayRangeEnd: isDayTipRange({
      year: getAccessorValue(year),
      month: getAccessorValue(month),
      day: day.value as any,
      dateRange: getAccessorValue(hoverRangeValue).end || endDay,
      monthStatus: day.month,
    }),
    daysCurrent:
      checkIfItsTodayDate(
        modifiedDate(
          getDatePickerRefactoredYear(
            getAccessorValue(year),
            getAccessorValue(month),
            day.month,
          ),
          getDatePickerRefactoredMonth(getAccessorValue(month), day.month),
          day.value as any,
        ),
      ) && day.month === "current",
    daysNotCurrentMonth: day.month !== "current",
    ...isWeekendStatus({
      year: getAccessorValue(year),
      month: getAccessorValue(month),
      day: day as any,
    }),
    customDayClass: customDaysClassName?.find(
      (customDay) =>
        customDay.year ===
          getDatePickerRefactoredYear(
            getAccessorValue(year),
            getAccessorValue(month),
            day.month,
          ) &&
        customDay.month ===
          getDatePickerRefactoredMonth(getAccessorValue(month), day.month) &&
        customDay.day === day.value,
    )?.className,
    isMultipleSelected: !!multipleObject?.find(
      (multiple) =>
        multiple.year ===
          getDatePickerRefactoredYear(
            getAccessorValue(year),
            getAccessorValue(month),
            day.month,
          ) &&
        multiple.month ===
          getDatePickerRefactoredMonth(getAccessorValue(month), day.month) &&
        multiple.day === day.value,
    ),
    hidden: hideOutSideDays ? day.month !== "current" : false,
    disabled:
      isPartOfDisabledDays({
        disabledDays,
        day: day as any,
        month: getAccessorValue(month),
        year: getAccessorValue(year),
      }) ||
      isMinMaxDate({
        day: day as any,
        month: month,
        year: year,
        minDate: minDate,
        maxDate: maxDate,
      }) ||
      isNotPartOfEnabledDays({
        enabledDays,
        day: day as any,
        month: getAccessorValue(month),
        year: getAccessorValue(year),
      }),
    date,
    dateValue: date,
  } as ApplyDateRange;
};

const referenceCheckHoverEnd = (
  hoverRangeValue: CustomAccessor<HoverRangeValue>,
  startDay: DateObjectUnits | undefined,
  day: MonthDaysObject,
  year: CustomAccessor<number>,
  month: CustomAccessor<number>,
) => {
  if (!getAccessorValue(hoverRangeValue).end?.day) return false;
  if (!getAccessorValue(hoverRangeValue).start?.day) return false;
  if (!startDay?.day) return false;
  if (
    isBeforeDate(
      getAccessorValue(hoverRangeValue).start as any,
      startDay as any,
    )
  ) {
    return compareObjectDate(getAccessorValue(hoverRangeValue).start!, {
      year: getDatePickerRefactoredYear(
        getAccessorValue(year),
        getAccessorValue(month),
        day.month,
      ),
      month: getDatePickerRefactoredMonth(getAccessorValue(month), day.month),
      day: day.value as any,
    });
  }
  if (
    isBeforeDate(startDay as any, getAccessorValue(hoverRangeValue).end as any)
  ) {
    return compareObjectDate(getAccessorValue(hoverRangeValue).end!, {
      year: getDatePickerRefactoredYear(
        getAccessorValue(year),
        getAccessorValue(month),
        day.month,
      ),
      month: getDatePickerRefactoredMonth(getAccessorValue(month), day.month),
      day: day.value as any,
    });
  }
  return false;
};

const today = new Date();
const d = (year: number, month: number, day: number) => ({ year, month, day });

// Range/hover scenarios, including cross-month ranges, reversed hovers,
// partially-filled objects and an overflowing day (Feb 31).
const rangeCases: Array<{
  startDay?: DateObjectUnits;
  endDay?: DateObjectUnits;
  hover: HoverRangeValue;
}> = [
  { hover: {} },
  { startDay: d(2024, 1, 10), hover: { start: d(2024, 1, 10) } },
  { startDay: d(2024, 1, 10), hover: { start: d(2024, 1, 10), end: d(2024, 1, 20) } },
  { startDay: d(2024, 1, 10), hover: { start: d(2024, 0, 25), end: d(2024, 1, 10) } },
  { startDay: d(2024, 0, 28), endDay: d(2024, 2, 3), hover: {} },
  { startDay: d(2024, 1, 31), endDay: d(2024, 2, 5), hover: {} },
  { startDay: { year: 2024, month: 1 }, endDay: d(2024, 1, 15), hover: {} },
  { endDay: d(2024, 1, 15), hover: {} },
  { startDay: d(today.getFullYear(), today.getMonth(), today.getDate()), hover: {} },
];

const extraCases = [
  {},
  { hideOutSideDays: true },
  { minDate: d(2024, 1, 5), maxDate: d(2024, 1, 25) },
  { minDate: d(2024, 1, 5) },
  { maxDate: d(2024, 2, 2) },
  {
    disabledDays: [
      d(2024, 1, 14),
      { start: d(2024, 1, 20), end: d(2024, 2, 2) },
    ],
  },
  { enabledDays: [d(2024, 1, 3), { start: d(2024, 1, 10), end: d(2024, 1, 12) }] },
  {
    customDaysClassName: [
      { ...d(2024, 1, 8), className: "special" },
      { ...d(2024, 2, 1), className: "next-month" },
    ],
    multipleObject: [d(2024, 1, 8), d(2024, 0, 30)],
  },
];

const calendars = [
  { year: 2024, month: 1 },
  { year: 2024, month: 0 },
  { year: 2023, month: 11 },
  { year: today.getFullYear(), month: today.getMonth() },
  { year: 99, month: 1 },
];

describe("applyDateRangeProps", () => {
  // One intended difference: `date` / `dateValue` now carry the cell's own
  // year (v1.1.2 used the view's year, so 1 January shown in a December view
  // got the wrong year).
  test("matches the v1.1.2 implementation for every cell and scenario", () => {
    let compared = 0;
    for (const { year, month } of calendars) {
      for (const weekStartDay of [0, 1, 3, 6]) {
        const days = getMonthDaysArray(month, year, { weekStartDay }).map(
          (cell) => ({ ...cell, value: Number(cell.value) }),
        );
        for (const range of rangeCases) {
          for (const extra of extraCases) {
            for (const asAccessor of [false, true]) {
              for (const day of days) {
                const input = {
                  year: asAccessor ? () => year : year,
                  month: asAccessor ? () => month : month,
                  day: day as any,
                  startDay: range.startDay,
                  endDay: range.endDay,
                  hoverRangeValue: asAccessor ? () => range.hover : range.hover,
                  multipleObject: [] as DateObjectUnits[],
                  ...extra,
                };
                const date = `${getDatePickerRefactoredYear(year, month, day.month)}-${getDatePickerRefactoredMonth(month, day.month)}-${day.value}`;
                expect(applyDateRangeProps(input)).toStrictEqual({
                  ...referenceApplyDateRangeProps(input),
                  date,
                  dateValue: date,
                });
                compared++;
              }
            }
          }
        }
      }
    }
    expect(compared).toBeGreaterThan(10000);
  });

  test("date and dateValue carry the cell's own year", () => {
    const dateOf = (year: number, month: number, day: any) =>
      applyDateRangeProps({
        year,
        month,
        day,
        startDay: undefined,
        endDay: undefined,
        hoverRangeValue: {},
        multipleObject: [],
      });

    // 1 January 2026, shown at the end of the December 2025 view.
    const nextYear = dateOf(2025, 11, { value: 1, month: "next" });
    expect(nextYear.date).toBe("2026-0-1");
    expect(nextYear.dateValue).toBe("2026-0-1");
    // 31 December 2025, shown at the start of the January 2026 view.
    expect(dateOf(2026, 0, { value: 31, month: "prev" }).date).toBe(
      "2025-11-31",
    );
    expect(dateOf(2025, 11, { value: 25, month: "current" }).date).toBe(
      "2025-11-25",
    );
  });

  test("keeps the property order of the result object", () => {
    const input = {
      year: 2024,
      month: 1,
      day: { value: 10, month: "current" } as any,
      startDay: d(2024, 1, 10),
      endDay: d(2024, 1, 20),
      hoverRangeValue: {},
      multipleObject: [],
    };
    expect(Object.keys(applyDateRangeProps(input))).toEqual(
      Object.keys(referenceApplyDateRangeProps(input)),
    );
  });
});
