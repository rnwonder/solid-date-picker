import { memo } from "react";
import type { ReactNode } from "react";
import { applyDateRangeProps } from "@rnwonder/simple-datejs/datePicker";
import { Button } from "../Button";
import {
  ApplyDateRange,
  DateArray,
  DateObjectUnits,
  DatePickerDayClassNamesAndColors,
  DatePickerTranslations,
  RenderDay,
} from "../../interface/general";
import { boolAttr, cn } from "../../utils";
import {
  GridStore,
  createGridStore,
  useGridSelector,
} from "../../store/gridStore";

export interface DatePickerDayProps
  extends DatePickerDayClassNamesAndColors, Partial<ApplyDateRange> {
  header?: boolean;
  children?: ReactNode;
  /** Called with the cell's isoDate, so one stable handler can serve every cell. */
  onClick?: (isoDate?: string) => void;
  disabled?: boolean;

  disabledDays?: DateArray[];
  shouldHighlightWeekends?: boolean;
  onDisabledDayError?: (data: DateObjectUnits) => void;
  /** Called with the cell's isoDate. */
  onHover?: (isoDate?: string) => void;
  /** Called with the cell's isoDate. */
  onHoverEnd?: (isoDate?: string) => void;
  /**
   * The picker's hover store (replaces Solid's hoverRangeValue). The
   * cell reads the hover range for its own date from it, so hovering only
   * re-renders the cells whose range state changes.
   */
  store?: GridStore;
  /** The selected range, used to resolve the hover range for this cell. */
  startDay?: DateObjectUnits;
  endDay?: DateObjectUnits;
  wrapperProps?: any;
  headerValue?: string;
  noButtonAnimation?: boolean;
  month?: number;
  year?: number;
  day?: number;
  /** ISO date (YYYY-MM-DD) of the day, used by keyboard navigation. */
  isoDate?: string;
  /** The date as announced by screen readers ("Thursday, June 20, 2024"). */
  dateLabel?: string;
  /** The day reachable with Tab (roving tabindex). */
  tabStop?: boolean;
  translations?: DatePickerTranslations;
  /** customDaysClassName activeClassName, added while the day is selected. */
  customDayActiveClass?: string;
  /**
   * Custom day button content. Called here rather than in CalendarDays so
   * that `state` includes the hover range, as in Solid.
   */
  renderDay?: RenderDay;
  /** The day's label (locale digits), passed to renderDay. */
  label?: string;
}

// Header cells have no store; they read this one, which never changes.
const STATIC_STORE = createGridStore();

type HoverRangeProps = Pick<
  ApplyDateRange,
  | "dayRangeEndHover"
  | "dayRangeStartEnd"
  | "dayRangeBetween"
  | "dayRangeStart"
  | "dayRangeEnd"
>;

/**
 * The range props of the cell with the current hover range applied, or null
 * when nothing is hovered (the props from CalendarDays are then current).
 */
const selectHoverRange = (
  store: GridStore,
  props: DatePickerDayProps,
): HoverRangeProps | null => {
  const hover = store.getHover();
  if (props.header || !props.isoDate || (!hover.start && !hover.end)) {
    return null;
  }
  const [year, month, day] = props.isoDate.split("-").map(Number);
  const range = applyDateRangeProps({
    year,
    month: month - 1,
    day: { value: day, month: "current" },
    startDay: props.startDay,
    endDay: props.endDay,
    multipleObject: [],
    hoverRangeValue: hover,
  });
  return {
    dayRangeEndHover: range.dayRangeEndHover,
    dayRangeStartEnd: range.dayRangeStartEnd,
    dayRangeBetween: range.dayRangeBetween,
    dayRangeStart: range.dayRangeStart,
    dayRangeEnd: range.dayRangeEnd,
  };
};

/** renderDay's arguments, as Solid's CalendarDays builds them. */
const renderDayContent = (
  props: DatePickerDayProps,
  renderDay: RenderDay,
  isoDate: string,
) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  // Same keys and order as applyDateRangeProps' result.
  const state: ApplyDateRange = {
    dayRangeEndHover: !!props.dayRangeEndHover,
    dayRangeStartEnd: props.dayRangeStartEnd,
    dayRangeBetween: !!props.dayRangeBetween,
    dayRangeStart: !!props.dayRangeStart,
    dayRangeEnd: !!props.dayRangeEnd,
    daysCurrent: !!props.daysCurrent,
    daysNotCurrentMonth: !!props.daysNotCurrentMonth,
    isWeekend: !!props.isWeekend,
    isSaturday: !!props.isSaturday,
    isSunday: !!props.isSunday,
    customDayClass: props.customDayClass,
    isMultipleSelected: !!props.isMultipleSelected,
    hidden: !!props.hidden,
    disabled: !!props.disabled,
    date: props.date || "",
    dateValue: props.dateValue || "",
  };
  return renderDay({
    date: { year, month: month - 1, day },
    label: props.label ?? "",
    state,
  });
};

export const DatePickerDayView = (ownProps: DatePickerDayProps) => {
  const hoverRange = useGridSelector(ownProps.store ?? STATIC_STORE, (s) =>
    selectHoverRange(s, ownProps),
  );
  const props = hoverRange ? { ...ownProps, ...hoverRange } : ownProps;

  const isSelected = !!(
    props.dayRangeStart ||
    props.dayRangeEnd ||
    props.isMultipleSelected
  );
  const isNotSelected = !isSelected;

  // (secondaryColor / secondaryTextColor are applied as CSS variables on the
  // picker root by DatePicker, so pickers on the same page don't conflict.)

  return (
    <div
      className={cn(
        {
          [`date-picker-weekday-name
            rn-block
            rn-text-[0.75rem]`]: props.header,
          [`date-picker-day-number-area
            rn-flex
            rn-items-center
            rn-justify-center
              rn-text-[0.9375rem]`]: !props.header,
        },
        `
        ${
          props.header
            ? `
            date-picker-weekday-name
            rn-block
            rn-text-[0.75rem]`
            : `
              date-picker-day-number-area
              rn-flex
              rn-items-center
              rn-justify-center
              rn-text-[0.9375rem]
            `
        }
        rn-relative

        rn-text-center
        rn-font-bold
        rn-uppercase
        rn-tracking-[0.02em]
        rn-text-dp-text-muted
        dark:rn-text-dp-text-muted
        ${props.hidden && "day-number-area-outside-days rn-pointer-events-none"}
        ${
          props.dayRangeBetween && !props.hidden
            ? `rn-bg-dp-range dark:rn-bg-dp-range`
            : ""
        }
        before:rn-absolute
        before:rn-top-0
        before:rn-h-full
        before:rn-bg-opacity-50

        before:rn-content-[""]
        ${
          (props.dayRangeStart && props.dayRangeStartEnd && !props.hidden) ||
          (props.dayRangeEnd && props.dayRangeStartEnd && !props.hidden)
            ? ""
            : "before:rn-hidden"
        }
        ${
          props.dayRangeStart &&
          props.dayRangeStartEnd &&
          "before:rn-left-[15%] before:rn-block before:rn-w-[86%] before:rn-rounded-l-full"
        }
        ${
          props.dayRangeEnd &&
          props.dayRangeStartEnd &&
          "before:rn-right-[15%] before:rn-block before:rn-w-[85%] before:rn-rounded-r-full"
        }
        ${isSelected && "date-picker-day-number-area-selected"}
        `,
        props.weekNamesClass,
        props.daysWrapperClass,
        {
          [props.daysActiveRangeStartWrapperClass || ""]: props.dayRangeStart,
          [props.daysActiveRangeEndWrapperClass || ""]: props.dayRangeEnd,
          [props.daysActivePrimaryWrapperClass || ""]: isSelected,
          [props.daysActiveRangeBetweenWrapperClass || ""]:
            props.dayRangeBetween,
          [props.todayWrapperClass || ""]: !props.header && props.daysCurrent,
        },
      )}
      // Day cells are gridcells (header cells get columnheader from WeekDays).
      role={props.header ? undefined : "gridcell"}
      aria-selected={boolAttr(isSelected)}
      data-value={props.header ? props.headerValue : props.dateValue}
      data-day-number-area={boolAttr(!props.header)}
      data-day-number-area-range-start-or-end={boolAttr(
        props.dayRangeStart || props.dayRangeEnd,
      )}
      data-day-number-area-range-between={boolAttr(props.dayRangeBetween)}
      data-day-number-area-range-start={boolAttr(props.dayRangeStart)}
      data-day-number-area-range-end={boolAttr(props.dayRangeEnd)}
      data-day-number-area-current-day={boolAttr(props.daysCurrent)}
      data-day-number-area-not-current-month={boolAttr(
        props.daysNotCurrentMonth,
      )}
      data-day-number-area-range-tip={boolAttr(
        (props.dayRangeStart && props.dayRangeStartEnd) ||
          (props.dayRangeEnd && props.dayRangeStartEnd),
      )}
      data-day-number-area-range-tip-start={boolAttr(
        props.dayRangeStart && props.dayRangeStartEnd,
      )}
      data-day-number-area-range-tip-end={boolAttr(
        props.dayRangeEnd && props.dayRangeStartEnd,
      )}
      data-day-name={boolAttr(props.header)}
      style={{
        ...(props.dayRangeBetween
          ? {
              backgroundColor: props.secondaryColor,
            }
          : {}),
        ...(props.weekDaysNameColor && props.header
          ? {
              color: props.weekDaysNameColor,
            }
          : {}),
      }}
      onMouseEnter={() => props.onHover?.(props.isoDate)}
      onMouseLeave={() => props.onHoverEnd?.(props.isoDate)}
      {...props.wrapperProps}
    >
      {props.header && !props.hidden && props.children}

      {!props.header && !props.hidden && (
        <>
          <Button
            setHeight
            tabIndex={props.tabStop || isSelected ? 0 : -1}
            className={cn(
              `
          date-picker-day-number
          rn-relative
          rn-z-10
          rn-h-[var(--rn-dp-cell-size)]

          rn-w-[var(--rn-dp-cell-size)]
          rn-p-0
          rn-text-center
          rn-text-[0.9375rem]
          rn-transition-none

          ${
            props.daysNotCurrentMonth
              ? !props.dayRangeStart && !props.dayRangeEnd
                ? "day-number-not-current-month rn-opacity-[0.55] dark:rn-text-dp-text"
                : "rn-opacity-95"
              : "day-number-current-month rn-opacity-100"
          }

          ${props.dayRangeBetween && "hover:rn-bg-transparent dark:hover:rn-bg-dp-range"}
          ${
            props.shouldHighlightWeekends && props.isWeekend && isNotSelected
              ? "rn-text-dp-weekend dark:rn-text-dp-weekend"
              : ""
          }
        ${
          isSelected
            ? "rn-bg-dp-primary hover:rn-bg-dp-primary dark:rn-bg-dp-primary dark:rn-text-dp-primary-text dark:hover:rn-bg-dp-primary"
            : props.daysCurrent
              ? "day-number-current-day rn-border rn-border-dashed rn-border-dp-today-border hover:rn-border hover:rn-border-dashed hover:rn-border-dp-today-border dark:rn-border-dp-today-border"
              : ""
        }
        ${
          props.dayRangeStart || props.dayRangeEnd
            ? "day-number-range-start-or-end rn-text-dp-primary-text dark:rn-text-dp-primary-text"
            : props.isMultipleSelected
              ? "day-number-multiple-select rn-text-dp-primary-text dark:rn-text-dp-primary-text"
              : props.dayRangeBetween
                ? "day-range-between rn-text-dp-text"
                : "rn-text-dp-text"
        }
          rn-cursor-pointer
          rn-rounded-[var(--rn-dp-day-radius)]
          disabled:rn-text-dp-text
          disabled:rn-opacity-30
          `,
              {
                "dark:rn-text-dp-text": isNotSelected,
              },
              props.daysBtnClass,
              props.customDayClass,
              {
                [props.daysActivePrimaryBtnClass || ""]: isSelected,
                [props.customDayActiveClass || ""]: isSelected,
                [props.daysActiveRangeBetweenBtnClass || ""]:
                  props.dayRangeBetween,
                [props.currentDayBtnClass || ""]: props.daysCurrent,
                [props.weekEndDaysBtnClass || ""]: props.isWeekend,
                [props.sundaysBtnClass || ""]: props.isSunday,
                [props.saturdaysBtnClass || ""]: props.isSaturday,
                [props.daysNotInCurrentMonthBtnClass || ""]:
                  props.daysNotCurrentMonth,
                [props.daysActiveRangeStartBtnClass || ""]: props.dayRangeStart,
                [props.daysActiveRangeEndBtnClass || ""]: props.dayRangeEnd,
                [props.disabledDayBtnClass || ""]: props.disabled,
                [props.rangeHoverBtnClass || ""]: props.dayRangeEndHover,
              },
            )}
            data-day-number="true"
            data-day-number-selected={boolAttr(isSelected)}
            data-day-number-range-end-hover={boolAttr(props.dayRangeEndHover)}
            data-day-number-range-end-selected={boolAttr(
              !props.dayRangeEndHover && isSelected,
            )}
            data-day-number-range-start-or-end={boolAttr(
              props.dayRangeStart || props.dayRangeEnd,
            )}
            data-day-number-range-between={boolAttr(props.dayRangeBetween)}
            data-day-number-range-start={boolAttr(props.dayRangeStart)}
            data-day-number-range-end={boolAttr(props.dayRangeEnd)}
            data-day-number-current-day={boolAttr(props.daysCurrent)}
            data-day-number-not-current-month={boolAttr(
              props.daysNotCurrentMonth,
            )}
            data-day-number-is-weekend={boolAttr(props.isWeekend)}
            data-day-number-is-sunday={boolAttr(props.isSunday)}
            data-day-number-is-saturday={boolAttr(props.isSaturday)}
            data-day-number-is-multiple-selected={boolAttr(
              props.isMultipleSelected,
            )}
            data-scope={"date-picker"}
            data-highlight-weekend={boolAttr(props.shouldHighlightWeekends)}
            data-part={"cell-trigger"}
            role={"button"}
            aria-label={
              props.translations
                ? props.translations.chooseDate(
                    props.dateLabel || props.date || "",
                  )
                : "Choose " + (props.dateLabel || props.date)
            }
            data-date={props.isoDate}
            data-value={props.dateValue}
            data-type={"day"}
            onClick={() => props.onClick?.(props.isoDate)}
            disabled={props.disabled}
            selected={isSelected}
            style={{
              ...(isSelected && (props.primaryColor || props.primaryTextColor)
                ? {
                    backgroundColor: props.primaryColor,
                    color: props.primaryTextColor,
                  }
                : {}),
              ...(props.dayRangeBetween
                ? { color: props.secondaryTextColor }
                : {}),
              ...((props.weekEndDayTextColor || props.weekEndDayBgColor) &&
              isNotSelected &&
              props.isWeekend
                ? {
                    color: props.weekEndDayTextColor,
                    backgroundColor: props.weekEndDayBgColor,
                  }
                : {}),
              ...(props.textColor && isNotSelected
                ? props.shouldHighlightWeekends && props.isWeekend
                  ? {}
                  : { color: props.textColor }
                : {}),
            }}
            noButtonAnimation={props.noButtonAnimation}
          >
            {props.renderDay && props.isoDate
              ? renderDayContent(props, props.renderDay, props.isoDate)
              : props.children}
          </Button>

          {props.disabled && (
            <div
              onClick={() =>
                props.onDisabledDayError?.({
                  day: props.day,
                  month: props.month,
                  year: props.year,
                })
              }
              className="rn-absolute rn-left-0 rn-top-0 rn-h-full rn-w-full rn-rounded-full"
            />
          )}
        </>
      )}
    </div>
  );
};

/**
 * A day cell. Memoised: give it primitive props (and stable callbacks / store
 * / range objects) so a cell only re-renders when its own state changes.
 */
export const DatePickerDay = memo(DatePickerDayView);
