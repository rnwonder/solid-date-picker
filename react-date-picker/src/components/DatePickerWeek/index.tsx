import type { ReactNode } from "react";
import { RnClassName } from "../../interface/general";
import { cn } from "../../utils";

interface DatePickerWeekDaysProps extends Pick<
  RnClassName,
  "weekNamesRowClass" | "daysRowClass"
> {
  children: ReactNode;
  header?: boolean;
  /** Adds a leading column for week numbers. */
  weekNumbers?: boolean;
}
export const DatePickerWeek = (props: DatePickerWeekDaysProps) => {
  return (
    <div
      className={cn(
        `
          rn-grid
          rn-text-sm
        `,
        props.weekNumbers ? "rn-grid-cols-8" : "rn-grid-cols-7",
        {
          "date-picker-week-names-row rn-my-2": props.header,
          "date-picker-days-row rn-mb-[0.13rem]": !props.header,
        },
        props.weekNamesRowClass,
        props.daysRowClass,
      )}
      data-type={"date-picker-calendar-row"}
      data-part={props.header ? "header" : "row"}
      data-scope={"date-picker"}
      role={"row"}
    >
      {props.children}
    </div>
  );
};
