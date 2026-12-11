import { Fragment } from "react";
import type { ReactNode } from "react";
import { CalendarDays, CalendarDaysProps } from "../CalendarDays";
import { WeekDays } from "../WeekDays";
import {
  RnClassName,
  Locale,
  WeekDaysType,
  MultiMonthHeader,
} from "../../interface/general";
import { addMonths, cn, formatMonthYearLabel } from "../../utils";

export interface CalendarAreaProps
  extends
    CalendarDaysProps,
    Pick<
      RnClassName,
      | "calendarWrapperClass"
      | "calendarDividerClass"
      | "calendarOneAreaClass"
      | "calendarTwoAreaClass"
      | "monthHeaderClass"
    > {
  locale?: Locale;
  weekDaysJSX?: ReactNode;
  weekDaysType?: WeekDaysType;
  /** Custom week day labels, Sunday first (rotated by weekStartDay). */
  weekDayNames?: string[];
  /** How many months to show side by side (overrides twoMonthsDisplay). */
  numberOfMonths?: number;
  /** With several months: one shared header (default) or a title per month. */
  multiMonthHeader?: MultiMonthHeader;
}

export const CalendarArea = (props: CalendarAreaProps) => {
  const monthsCount = Math.max(
    1,
    props.numberOfMonths ?? (props.twoMonthsDisplay ? 2 : 1),
  );
  const multiMonth = monthsCount > 1;
  // Offsets of the extra months (1, 2, ...).
  const extraOffsets = Array.from({ length: monthsCount - 1 }, (_, i) => i + 1);

  const monthHeader = (month: number, year: number) =>
    props.multiMonthHeader === "per-month" &&
    multiMonth && (
      <div
        className={cn(
          "date-picker-month-header rn-text-center rn-text-sm rn-font-bold rn-text-dp-text dark:rn-text-dp-text",
          props.monthHeaderClass,
        )}
        data-type={"date-picker-month-header"}
      >
        {formatMonthYearLabel(year, month, props.locale || "en-US")}
      </div>
    );

  const weekDays = () =>
    props.weekDaysJSX || (
      <WeekDays
        {...props}
        weekDaysNameColor={props.weekDaysNameColor}
        weekDaysType={props.weekDaysType}
        locale={props.locale}
        weekStartDay={props.weekStartDay}
      />
    );

  return (
    <div
      className={cn(
        "date-picker-calendar-wrapper rn-flex rn-min-w-max breakTwoCalendar:rn-flex-col",
        props.calendarWrapperClass,
      )}
    >
      <div
        className={cn(
          "date-picker-calendar-area-one",
          {
            "rn-px-4": !multiMonth,
            "breakTwoCalendar:rn-px-4 aboveBreakTwoCalendar:rn-pl-4":
              multiMonth,
          },
          props.calendarOneAreaClass,
        )}
        data-scope={"date-picker"}
        data-part={"grid"}
        role={"grid"}
        data-columns={7}
        aria-roledescription={"calendar month"}
        tabIndex={-1}
      >
        {monthHeader(props.month, props.year)}
        {weekDays()}
        <CalendarDays {...props} />
      </div>

      {extraOffsets.map((offset) => {
        const { month, year } = addMonths(props.month, props.year, offset);
        return (
          <Fragment key={offset}>
            <div
              className={cn(
                "date-picker-calendar-area-divider rn-divider aboveBreakTwoCalendar:rn-divider-horizontal aboveBreakTwoCalendar:rn-mx-2 aboveBreakTwoCalendar:rn-w-fit ",
                props.calendarDividerClass,
              )}
            ></div>
            <div
              className={cn(
                "date-picker-calendar-area-two",
                "breakTwoCalendar:rn-px-4 aboveBreakTwoCalendar:rn-pr-4",
                props.calendarTwoAreaClass,
              )}
            >
              {monthHeader(month, year)}
              {weekDays()}
              <CalendarDays {...props} month={month} year={year} nextMonth />
            </div>
          </Fragment>
        );
      })}
    </div>
  );
};
