import { Fragment, useEffect, useState } from "react";
import { DatePickerTopProps } from "../DatePickerTop";
import { MonthSelector } from "../MonthSelector";
import { YearSelector } from "../YearSelector";
import { cn } from "../../utils";

interface DatePickerMonthAndYearSelectorProps extends Omit<
  DatePickerTopProps,
  "handlePrevMonth" | "handleNextMonth"
> {}

export const DatePickerMonthAndYearSelector = (
  props: DatePickerMonthAndYearSelectorProps,
) => {
  const [monthSelectorRef, setMonthSelectorRef] =
    useState<HTMLDivElement | null>(null);
  const [yearSelectorRef, setYearSelectorRef] = useState<HTMLDivElement | null>(
    null,
  );

  useEffect(() => {
    const el = monthSelectorRef;
    if (!el) return;
    props.setAllowedComponents?.((prev) => {
      return [...prev, el];
    });
  }, [monthSelectorRef]);

  useEffect(() => {
    const el = yearSelectorRef;
    if (!el) return;
    props.setAllowedComponents?.((prev) => {
      return [...prev, el];
    });
  }, [yearSelectorRef]);

  return (
    <div
      className={cn(
        `date-month-year-selector-area rn-flex rn-items-center rn-justify-center ${
          props.monthYearSelectorFlexDirection === "column" ? "rn-flex-col" : ""
        }`,
        props.datePickerTopMonthYearAreaClass,
      )}
      data-type={"date-month-year-selector-area"}
    >
      {/* Keyed by `render`: remounts the selectors after a day click or a month change. */}
      <Fragment key={props.render}>
        {props.monthSelectorJSX}
        {!props.monthSelectorJSX && (
          <MonthSelector
            {...props}
            ref={setMonthSelectorRef}
            month={props.month}
            setMonth={props.setMonth}
            monthSelectorFormat={props.monthSelectorFormat}
            zIndex={props.zIndex}
            locale={props.locale}
            primaryColor={props.primaryColor}
            primaryTextColor={props.primaryTextColor}
            minDate={props.minDate}
            maxDate={props.maxDate}
            twoMonthsDisplay={props.twoMonthsDisplay}
          />
        )}
        {props.yearSelectorJSX}
        {!props.yearSelectorJSX && (
          <YearSelector
            {...props}
            ref={setYearSelectorRef}
            year={props.year}
            setYear={props.setYear}
            zIndex={props.zIndex}
            yearRange={props.yearRange}
            primaryColor={props.primaryColor}
            primaryTextColor={props.primaryTextColor}
            minDate={props.minDate}
            maxDate={props.maxDate}
          />
        )}
      </Fragment>
    </div>
  );
};
