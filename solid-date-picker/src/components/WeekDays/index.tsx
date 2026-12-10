import { Component, createMemo, For, Show } from "solid-js";
import {
  RnClassName,
  RnColor,
  Locale,
  WeekDaysType,
  DatePickerTranslations,
} from "../../interface/general";
import { cn } from "../../utils";
import { DatePickerDay } from "../DatePickerDay";
import { DatePickerWeek } from "../DatePickerWeek";

interface IProps extends RnColor, RnClassName {
  locale?: Locale;
  weekDaysType?: WeekDaysType;
  weekStartDay?: number;
  /** Custom labels, Sunday first (rotated by weekStartDay). */
  weekDayNames?: string[];
  showWeekNumbers?: boolean;
  translations?: DatePickerTranslations;
}
export const WeekDays: Component<IProps> = (props) => {
  const weekDaysArray = createMemo(() =>
    Array.from({ length: 7 }, (e, i) => {
      const custom = props.weekDayNames?.[(i + (props.weekStartDay || 0)) % 7];
      if (custom !== undefined) return custom;
      const name = new Date(
        0,
        0,
        i - (1 - (props.weekStartDay || 0)) + 1
      ).toLocaleDateString(props.locale || "en", {
        weekday: props.weekDaysType === "single" ? "narrow" : "short",
      });

      if (props.weekDaysType === "double") {
        return name.slice(0, 2);
      }
      return name;
    }),
  );
  const weekDaysLong = createMemo(() =>
    Array.from({ length: 7 }, (e, i) => {
      return new Date(
        0,
        0,
        i - (1 - (props.weekStartDay || 0)) + 1
      ).toLocaleDateString(props.locale || "en", {
        weekday: "long",
      });
    }),
  );

  return (
    <DatePickerWeek
      weekNamesRowClass={props.weekNamesRowClass}
      weekNumbers={props.showWeekNumbers}
    >
      <Show when={props.showWeekNumbers}>
        <div
          class={cn(
            "date-picker-week-number-header rn-flex rn-items-center rn-justify-center rn-text-[0.75rem] rn-font-bold rn-uppercase rn-text-dp-text-muted",
            props.weekNumberClass,
          )}
          data-type={"week-number-header"}
          role={"columnheader"}
        >
          {props.translations?.weekNumberHeader ?? "Wk"}
        </div>
      </Show>
      <For each={weekDaysArray()}>
        {(day, index) => (
          <DatePickerDay
            weekDaysNameColor={props.weekDaysNameColor}
            weekNamesClass={props.weekNamesClass}
            wrapperProps={{
              "data-scope": "date-picker",
              "data-type": "column-header",
              "aria-label": weekDaysLong()[index()],
              role: "columnheader",
            }}
            header
            headerValue={weekDaysLong()[index()]}
          >
            {day}
          </DatePickerDay>
        )}
      </For>
    </DatePickerWeek>
  );
};
