import {
  ApplyDateRange,
  CustomDaysClassName,
  DateArray,
  DateObjectUnits,
  HoverRangeValue,
  MonthDaysObject,
  MakeOptionalRequired,
} from "./types";
import {
  CustomAccessor,
  getDatePickerRefactoredMonth,
  getDatePickerRefactoredYear,
} from "./generate";
import {
  checkIfItsTodayDate,
  compareObjectDate,
  isBeforeDate,
  isMinMaxDate,
  isNotPartOfEnabledDays,
  isPartOfDisabledDays,
} from "./general";
import { getAccessorValue, modifiedDate } from "./localHelpers";

export const applyDateRangeProps = ({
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
}: {
  startDay: DateObjectUnits | undefined;
  endDay: DateObjectUnits | undefined;
  year: CustomAccessor<number>;
  month: CustomAccessor<number>;
  day: MonthDaysObject;
  customDaysClassName?: CustomDaysClassName[];
  multipleObject: DateObjectUnits[];
  hideOutSideDays?: boolean;
  hoverRangeValue: CustomAccessor<HoverRangeValue>;
  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  disabledDays?: DateArray[];
  enabledDays?: DateArray[];
}): ApplyDateRange => {
  // This runs for every day cell on every range/hover change, so resolve the
  // accessors once and build each Date once (instead of ~10 per cell). The
  // comparisons are the same getTime()/Date comparisons isDayTipRange and
  // isDayInBetweenRange do, so the result is identical.
  const yearValue = getAccessorValue(year);
  const monthValue = getAccessorValue(month);
  const hover = getAccessorValue(hoverRangeValue);
  const cellYear = getDatePickerRefactoredYear(yearValue, monthValue, day.month);
  const cellMonth = getDatePickerRefactoredMonth(monthValue, day.month);
  const cellDate = modifiedDate(cellYear, cellMonth, day.value);
  const cellTime = cellDate.getTime();

  const rangeStart = hover.start || startDay;
  const rangeEnd = hover.end || endDay;
  const rangeStartTime = rangeStart ? toTime(rangeStart) : NaN;
  const rangeEndTime = rangeEnd ? toTime(rangeEnd) : NaN;

  const dayRangeStart = rangeStart ? cellTime === rangeStartTime : false;
  const dayRangeEnd = rangeEnd ? cellTime === rangeEndTime : false;
  const dayOfWeek = cellDate.getDay();

  // The cell's own date: a day shown from the next or previous month can
  // belong to another year (1 January in a December view).
  const date = `${cellYear}-${cellMonth}-${day.value}`;
  return {
    dayRangeEndHover: checkHoverEnd(hover, startDay, cellYear, cellMonth, day),
    dayRangeStartEnd:
      rangeStart && rangeEnd && (dayRangeStart || dayRangeEnd),
    dayRangeBetween:
      !rangeStart || !rangeEnd
        ? false
        : cellTime > rangeStartTime && cellTime < rangeEndTime,
    dayRangeStart,
    dayRangeEnd,
    daysCurrent: checkIfItsTodayDate(cellDate) && day.month === "current",
    daysNotCurrentMonth: day.month !== "current",
    isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    isSaturday: dayOfWeek === 6,
    isSunday: dayOfWeek === 0,
    customDayClass: customDaysClassName?.find(
      (customDay) =>
        customDay.year === cellYear &&
        customDay.month === cellMonth &&
        customDay.day === day.value,
    )?.className,
    isMultipleSelected: !!multipleObject?.find(
      (multiple) =>
        multiple.year === cellYear &&
        multiple.month === cellMonth &&
        multiple.day === day.value,
    ),
    hidden: hideOutSideDays ? day.month !== "current" : false,
    disabled:
      isPartOfDisabledDays({
        disabledDays,
        day,
        month: monthValue,
        year: yearValue,
      }) ||
      isMinMaxDate({
        day,
        month: monthValue,
        year: yearValue,
        minDate: minDate,
        maxDate: maxDate,
      }) ||
      isNotPartOfEnabledDays({
        enabledDays,
        day,
        month: monthValue,
        year: yearValue,
      }),
    date,
    dateValue: date,
  };
};

const toTime = (date: DateObjectUnits) =>
  modifiedDate(date.year!, date.month!, date.day!).getTime();

const checkHoverEnd = (
  hover: HoverRangeValue,
  startDay: DateObjectUnits | undefined,
  cellYear: number,
  cellMonth: number,
  day: MonthDaysObject,
) => {
  if (!hover.end?.day) return false;
  if (!hover.start?.day) return false;
  if (!startDay?.day) return false;
  const cell = { year: cellYear, month: cellMonth, day: day.value };
  if (isBeforeDate(hover.start as any, startDay as any)) {
    return compareObjectDate(hover.start, cell);
  }
  if (isBeforeDate(startDay as any, hover.end as any)) {
    return compareObjectDate(hover.end, cell);
  }
  return false;
};
