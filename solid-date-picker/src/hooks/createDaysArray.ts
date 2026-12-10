import { createMemo } from "solid-js";
import { Locale, MonthDaysObject } from "../interface/general";
import {
  breakArrayIntoSubArrays,
  getMonthDaysArray,
  numberFormatter,
} from "@rnwonder/simple-datejs/datePicker";
import { convertFormattedNumberBackToNumber } from "../utils";

export const createDaysArray = (props: {
  month: () => number;
  year: () => number;
  weekStartDay?: number;
  locale: Locale;
  /** Always render 6 weeks (42 days) so the grid height never changes. */
  fixedWeeks?: boolean;
}) =>
  createMemo(() => {
    const days: MonthDaysObject<string>[] = getMonthDaysArray(
      props.month(),
      props.year(),
      {
        weekStartDay: props.weekStartDay,
        locale: props.locale,
      },
    );
    if (props.fixedWeeks && days.length < 42) {
      const last = days[days.length - 1];
      let next =
        last.month === "next"
          ? convertFormattedNumberBackToNumber(props.locale, last).value + 1
          : 1;
      while (days.length < 42) {
        days.push({ value: numberFormatter(next++, props.locale), month: "next" });
      }
    }
    return breakArrayIntoSubArrays(days, 7);
  });
