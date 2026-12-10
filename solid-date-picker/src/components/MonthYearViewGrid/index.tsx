import { Accessor, For } from "solid-js";
import { numberFormatter } from "@rnwonder/simple-datejs/datePicker";
import {
  CalendarView,
  DateArray,
  DateObjectUnits,
  Locale,
  MakeOptionalRequired,
  SelectorColorsAndClassNames,
  YearRange,
} from "../../interface/general";
import { SelectorOptionButton } from "../SelectorOptionButton";
import { cn, getMonthNames } from "../../utils";

export interface MonthYearViewGridProps extends SelectorColorsAndClassNames {
  view: Exclude<CalendarView, "day">;
  /** Year shown in the month view, and used to pick the decade in the year view. */
  viewYear: Accessor<number>;
  /** Selected dates whose months/years are highlighted (like Ark UI). */
  selectedDates?: DateObjectUnits[];
  /** The selected dates are a range (start, end): highlight every month/year between them too. */
  selectedRange?: boolean;
  locale?: Locale;
  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  enabledDays?: DateArray[];
  yearRange?: YearRange;
  noButtonAnimation?: boolean;
  /** Month label format (default "short"). */
  monthFormat?: "short" | "long";
  /** Years in the year view (default 12). */
  yearCount?: number;
  /** Columns of the grid (default 4). */
  columns?: number;
  onSelectMonth: (month: number) => void;
  onSelectYear: (year: number) => void;
}

/** First year of the decade containing `year` (2010 for 2017). */
export const getDecadeStart = (year: number) => year - (year % 10);

export const YEAR_GRID_SIZE = 12;

/**
 * First year of the year view. With the default 12 years: the decade plus one
 * year on each side (2009 - 2020 for 2017), like solid-ui (Ark UI v4). Other
 * sizes: pages of `count` years aligned to multiples of `count`.
 */
export const getYearGridStart = (year: number, count = YEAR_GRID_SIZE) =>
  count === YEAR_GRID_SIZE ? getDecadeStart(year) - 1 : year - (((year % count) + count) % count);

/** How many years prev/next moves in the year view (10 for the default grid). */
export const getYearGridStep = (count = YEAR_GRID_SIZE) =>
  count === YEAR_GRID_SIZE ? 10 : count;

/**
 * Month grid (12 months) or year grid (12 years), 4 columns, used by
 * monthYearSelectorMode="combined".
 */
export const MonthYearViewGrid = (props: MonthYearViewGridProps) => {
  const locale = () => props.locale || "en-US";
  const yearCount = () => props.yearCount || YEAR_GRID_SIZE;
  const gridStart = () => getYearGridStart(props.viewYear(), yearCount());

  const options = () =>
    props.view === "month"
      ? getMonthNames(locale(), props.monthFormat || "short")
      : Array.from({ length: yearCount() }, (_, i) =>
          numberFormatter(gridStart() + i, locale()),
        );

  // One number per month (year * 12 + month) or per year, so ranges compare.
  const periodOf = (date: DateObjectUnits) =>
    props.view === "year" ? date.year! : date.year! * 12 + date.month!;
  const isPicked = (period: number) => {
    const periods = (props.selectedDates || [])
      .filter((date) => date.year !== undefined && date.month !== undefined)
      .map(periodOf);
    if (props.selectedRange && periods.length === 2) {
      return period >= Math.min(...periods) && period <= Math.max(...periods);
    }
    return periods.includes(period);
  };
  // What SelectorOptionButton compares with: the year for years, the index
  // for months; -1 when this option isn't highlighted.
  const selectedOption = (index: number) => {
    if (props.view === "year") {
      const year = gridStart() + index;
      return isPicked(year) ? year : -1;
    }
    return isPicked(props.viewYear() * 12 + index) ? index : -1;
  };

  const isOutsideYearRange = (year: number) =>
    !!props.yearRange &&
    (year < props.yearRange.start || year > props.yearRange.end);

  return (
    <div
      class={cn(
        "date-picker-view-grid rn-grid rn-grid-cols-4 rn-gap-2 rn-p-2",
        props.monthYearSelectorWrapperClass,
      )}
      data-type={"date-picker-view-grid"}
      data-view={props.view}
      data-scope={"date-picker"}
      data-part={"grid"}
      role={"grid"}
      style={
        props.columns
          ? {
              "grid-template-columns": `repeat(${props.columns}, minmax(0, 1fr))`,
              "--rn-dp-grid-columns": String(props.columns),
            }
          : undefined
      }
    >
      <For each={options()}>
        {(value, index) => (
          <SelectorOptionButton
            value={value}
            index={index}
            useValueAsName={props.view === "year"}
            option={() => selectedOption(index())}
            setOption={() => {}}
            year={props.viewYear}
            locale={locale()}
            minDate={props.minDate}
            maxDate={props.maxDate}
            enabledDays={props.enabledDays}
            disabled={
              props.view === "year" &&
              isOutsideYearRange(gridStart() + index())
            }
            className={cn(
              "date-picker-view-option rn-text-sm",
              props.view === "month"
                ? "month-selector-option"
                : "year-selector-option",
            )}
            monthYearOptionBtnClass={props.monthYearOptionBtnClass}
            monthYearOptionBtnActiveClass={props.monthYearOptionBtnActiveClass}
            primaryColor={props.primaryColor}
            primaryTextColor={props.primaryTextColor}
            textColor={props.textColor}
            noButtonAnimation={props.noButtonAnimation}
            attributes={{
              "data-view-option": props.view,
              [props.view === "month" ? "data-month" : "data-year"]: "true",
            }}
            handleOptionClick={(optionIndex) => {
              if (props.view === "month") {
                props.onSelectMonth(optionIndex);
              } else {
                props.onSelectYear(gridStart() + optionIndex);
              }
            }}
          />
        )}
      </For>
    </div>
  );
};
