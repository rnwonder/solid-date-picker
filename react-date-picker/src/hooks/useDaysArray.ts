import { useMemo } from "react";
import { Locale, MonthDaysObject } from "../interface/general";
import {
  breakArrayIntoSubArrays,
  getMonthDaysArray,
  numberFormatter,
} from "@rnwonder/simple-datejs/datePicker";
import { convertFormattedNumberBackToNumber } from "../utils";

export const useDaysArray = (opts: {
  month: number;
  year: number;
  weekStartDay?: number;
  locale: Locale;
  /** Always render 6 weeks (42 days) so the grid height never changes. */
  fixedWeeks?: boolean;
}): MonthDaysObject<string>[][] => {
  const { month, year, weekStartDay, locale, fixedWeeks } = opts;
  return useMemo(() => {
    const days: MonthDaysObject<string>[] = getMonthDaysArray(month, year, {
      weekStartDay,
      locale,
    });
    if (fixedWeeks && days.length < 42) {
      const last = days[days.length - 1];
      let next =
        last.month === "next"
          ? convertFormattedNumberBackToNumber(locale, last).value + 1
          : 1;
      while (days.length < 42) {
        days.push({ value: numberFormatter(next++, locale), month: "next" });
      }
    }
    return breakArrayIntoSubArrays(days, 7);
  }, [month, year, weekStartDay, locale, fixedWeeks]);
};
