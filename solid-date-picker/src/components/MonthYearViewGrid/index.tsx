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
  /** Month label format (default "long", like the separate month selector). */
  monthFormat?: "short" | "long";
  /** Years in the year view (default 20, like the separate year selector). */
  yearCount?: number;
  /**
   * Width in px (the calendar's, kept while the month/year views are open).
   * Without it the grid takes its natural width.
   */
  width?: number;
  /** Columns of the grid (default 3 for months, 4 for years, like the separate selectors). */
  columns?: number;
  onSelectMonth: (month: number) => void;
  onSelectYear: (year: number) => void;
}

/** First year of the decade containing `year` (2010 for 2017). */
export const getDecadeStart = (year: number) => year - (year % 10);

export const YEAR_GRID_SIZE = 12;

/** Years in the year view by default, like the separate year selector. */
export const DEFAULT_YEAR_GRID_COUNT = 20;

/**
 * First year of the year view. With 12 years: the decade plus one year on
 * each side (2009 - 2020 for 2017), like solid-ui (Ark UI v4). Other sizes
 * (the default 20 included): the same pages as the separate year selector
 * (2021 - 2040 for 2026).
 */
export const getYearGridStart = (year: number, count = DEFAULT_YEAR_GRID_COUNT) =>
  count === YEAR_GRID_SIZE
    ? getDecadeStart(year) - 1
    : Math.floor((year - 1) / count) * count + 1;

/** How many years prev/next moves in the year view (10 for the 12-year grid). */
export const getYearGridStep = (count = DEFAULT_YEAR_GRID_COUNT) =>
  count === YEAR_GRID_SIZE ? 10 : count;

/**
 * Month grid (12 months) or year grid (12 years), used by
 * monthYearSelectorMode="combined". Looks like the separate selectors
 * (SelectorTwoArea / SelectorTwoYearOptions): 3 columns of long month names,
 * 20 years in 4 columns, the same option padding and gaps.
 */
export const MonthYearViewGrid = (props: MonthYearViewGridProps) => {
  const locale = () => props.locale || "en-US";
  const yearCount = () => props.yearCount || DEFAULT_YEAR_GRID_COUNT;
  const gridStart = () => getYearGridStart(props.viewYear(), yearCount());
  const columns = () => props.columns || (props.view === "month" ? 3 : 4);

  const options = () =>
    props.view === "month"
      ? getMonthNames(locale(), props.monthFormat || "long")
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
        "date-picker-view-grid rn-grid rn-content-start rn-gap-x-1 rn-gap-y-4 rn-p-2",
        props.width ? "rn-box-border rn-flex-none" : "rn-flex-1",
        props.monthYearSelectorWrapperClass,
      )}
      data-type={"date-picker-view-grid"}
      data-view={props.view}
      data-scope={"date-picker"}
      data-part={"grid"}
      role={"grid"}
      style={{
        ...(props.width && { width: `${props.width}px` }),
        "grid-template-columns": `repeat(${columns()}, minmax(0, 1fr))`,
        // Themes size their options from this.
        "--rn-dp-grid-columns": String(columns()),
      }}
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
              "date-picker-view-option rn-p-2",
              props.view === "month" ? "rn-text-sm" : "rn-text-[0.9375rem]",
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
