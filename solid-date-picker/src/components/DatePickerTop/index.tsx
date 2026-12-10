import { Accessor, Component, Setter, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DatePickerMonthAndYearSelector } from "../DatePickerMonthAndYearSelector";
import { Button } from "../Button";
import {
  IMonthSelectorType,
  IMonthYearSelectorFlexDirection,
  YearRange,
  Locale,
  RnColor,
  MakeOptionalRequired,
  DateObjectUnits,
  DateArray,
  RnClassName,
  DatePickerOnChange,
  DatePickerType,
  MonthYearSelectorMode,
  CalendarView,
  HeaderLayout,
  DatePickerTranslations,
} from "../../interface/general";
import { PrevIcon } from "../PrevIcon";
import { NextIcon } from "../NextIcon";
import {
  getRefactoredNextDate,
  getRefactoredPrevDate,
  isNotPartOfEnabledDays,
} from "@rnwonder/simple-datejs/datePicker";
import { boolAttr, cn } from "../../utils";
import { SelectorProps } from "../Selector";

export interface DatePickerTopProps extends RnColor, RnClassName {
  handlePrevMonth: () => void;
  handleNextMonth: () => void;
  setMonth: Setter<number>;
  setYear: Setter<number>;
  month: Accessor<number>;
  year: Accessor<number>;
  render: Accessor<number>;
  setShowSelectorTwo?: Setter<boolean>;
  setSelectorTwoProps?: Setter<SelectorProps>;
  showSelectorTwo?: Accessor<boolean>;
  monthSelectorJSX?: JSX.Element;
  yearSelectorJSX?: JSX.Element;
  monthYearSelectorJSX?: JSX.Element;
  zIndex?: number;
  setAllowedComponents?: Setter<HTMLElement[]>;
  monthSelectorFormat?: IMonthSelectorType;
  monthYearSelectorFlexDirection?: IMonthYearSelectorFlexDirection;
  yearRange?: YearRange;
  locale?: Locale;
  nextIcon?: JSX.Element;
  prevIcon?: JSX.Element;
  removeNavButtons?: boolean;
  nextButtonAreaJSX?: JSX.Element;
  prevButtonAreaJSX?: JSX.Element;
  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  enabledDays?: DateArray[];
  onMonthChange?: (month: number) => void;
  onChange?: (data: DatePickerOnChange) => void;
  twoMonthsDisplay?: boolean;
  type: DatePickerType;
  startDay?: DateObjectUnits;
  setStartDay: Setter<DateObjectUnits | undefined>;
  noButtonAnimation?: boolean;
  yearSelectorCount: number;

  monthYearSelectorMode?: MonthYearSelectorMode;
  calendarView?: CalendarView;
  viewTriggerLabel?: string;
  onViewTriggerClick?: () => void;
  /** Overrides the prev/next disabled state in the month/year views. */
  viewPrevDisabled?: boolean;
  viewNextDisabled?: boolean;
  monthYearTriggerBtnClass?: string;
  /** Order of arrows and selectors (default "split": prev, selectors, next). */
  headerLayout?: HeaderLayout;
  translations?: DatePickerTranslations;
}

export const DatePickerTop: Component<DatePickerTopProps> = (props) => {
  const isPrevButtonDisabled = () => {
    if (!props.minDate && !props.enabledDays) return false;
    if (props.minDate) {
      if (props.year() < props.minDate.year) return true;
      if (props.year() === props.minDate.year) {
        if (props.month() - 1 < props.minDate.month) return true;
      }
    }
    const { month, year } = getRefactoredPrevDate(props.year(), props.month());
    return isNotPartOfEnabledDays({
      enabledDays: props.enabledDays,
      year,
      month,
      prev: true,
    });
  };

  const isNextButtonDisabled = () => {
    if (!props.maxDate && !props.enabledDays) return false;
    if (props.maxDate) {
      if (props.year() > props.maxDate.year) return true;
      if (props.year() === props.maxDate.year) {
        if (props.month() + 1 > props.maxDate.month) return true;
      }
    }
    const { year, month } = getRefactoredNextDate(props.year(), props.month());
    return isNotPartOfEnabledDays({
      enabledDays: props.enabledDays,
      year,
      month,
      next: true,
    });
  };
  const layout = () => props.headerLayout || "split";
  const prevButton = () => (
      <Show when={!props.removeNavButtons} keyed>
        <Button
          class={cn(
            "date-prev-next-btn date-prev-btn rn-text-dp-text disabled:rn-opacity-10 dark:rn-text-dp-text",
            props.prevMonthBtnClass,
            props.prevNextMonthBtnClass,
          )}
          data-prev="true"
          data-type={"date-prev-next-btn"}
          aria-label={props.translations?.prevMonth ?? "Move backward to switch to the previous month"}
          data-scope={"button"}
          data-part={"root"}
          disabled={props.viewPrevDisabled ?? isPrevButtonDisabled()}
          onClick={props.handlePrevMonth}
          style={{
            ...(props.arrowsColor && { color: props.arrowsColor }),
          }}
          noButtonAnimation={props.noButtonAnimation}
        >
          {props.prevIcon || <PrevIcon color={props.arrowsColor} />}
        </Button>
      </Show>
  );
  const nextButton = () => (
      <Show when={!props.removeNavButtons} keyed>
        <Button
          class={cn(
            "date-prev-next-btn date-next-btn rn-text-dp-text disabled:rn-opacity-10 dark:rn-text-dp-text",
            props.nextMonthBtnClass,
            props.prevNextMonthBtnClass,
          )}
          data-next="true"
          aria-label={props.translations?.nextMonth ?? "Move forward to switch to the next month."}
          data-scope={"button"}
          data-part={"root"}
          data-type={"date-prev-next-btn"}
          onClick={props.handleNextMonth}
          disabled={props.viewNextDisabled ?? isNextButtonDisabled()}
          style={{
            ...(props.arrowsColor && { color: props.arrowsColor }),
          }}
          noButtonAnimation={props.noButtonAnimation}
        >
          {props.nextIcon || <NextIcon color={props.arrowsColor} />}
        </Button>
      </Show>
  );
  // Both arrows together (headerLayout "arrows-start" / "arrows-end").
  const navGroup = () => (
    <div
      class="date-picker-nav-group rn-flex rn-items-center rn-gap-x-1"
      data-type={"date-picker-nav-group"}
    >
      {prevButton()}
      {nextButton()}
    </div>
  );

  return (
    <div
      class={cn(
        `
        date-picker-top 
        rn-mb-[0.3125rem] 
        rn-flex 
        rn-items-center 
        rn-justify-between 
        rn-px-2
      `,
        props.datePickerTopAreaClass,
      )}
      data-type={"date-picker-top"}
    >
      <Show when={props.prevButtonAreaJSX} keyed>
        {props.prevButtonAreaJSX}
      </Show>

      {layout() === "split" && prevButton()}
      {layout() === "arrows-start" && navGroup()}

      <Show when={props.monthYearSelectorJSX} keyed>
        {props.monthYearSelectorJSX}
      </Show>

      <Show
        when={
          !props.monthYearSelectorJSX &&
          props.monthYearSelectorMode !== "combined"
        }
        keyed
      >
        <DatePickerMonthAndYearSelector {...props} />
      </Show>

      <Show
        when={
          !props.monthYearSelectorJSX &&
          props.monthYearSelectorMode === "combined"
        }
      >
        <Button
          class={cn(
            `
            date-picker-view-trigger
            date-selector-trigger
            rn-px-2
            rn-text-sm
            rn-font-bold
            rn-text-dp-text
            dark:rn-text-dp-text
            `,
            props.monthYearTriggerBtnClass,
          )}
          data-type={"date-picker-view-trigger"}
          data-view={props.calendarView || "day"}
          data-scope={"date-picker"}
          data-part={"view-trigger"}
          aria-label={
            props.calendarView === "year"
              ? props.viewTriggerLabel
              : props.calendarView === "month"
                ? (props.translations?.switchToYearView ?? "Switch to year view")
                : (props.translations?.switchToMonthView ?? "Switch to month view")
          }
          aria-live={"polite"}
          onClick={() => props.onViewTriggerClick?.()}
          style={{
            ...(props.textColor && { color: props.textColor }),
          }}
          noButtonAnimation={props.noButtonAnimation}
        >
          {props.viewTriggerLabel}
        </Button>
      </Show>

      {layout() === "split" && nextButton()}
      {layout() === "arrows-end" && navGroup()}

      <Show when={props.nextButtonAreaJSX} keyed>
        {props.nextButtonAreaJSX}
      </Show>
    </div>
  );
};
