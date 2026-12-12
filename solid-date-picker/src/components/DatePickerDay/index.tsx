import { Component, Show, createMemo, Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "../Button";
import {
  ApplyDateRange,
  DateArray,
  DateObjectUnits,
  DatePickerDayClassNamesAndColors,
  HoverRangeValue,
  DatePickerTranslations,
} from "../../interface/general";
import { boolAttr, cn } from "../../utils";

interface DatePickerDayProps
  extends DatePickerDayClassNamesAndColors,
    Partial<ApplyDateRange> {
  header?: boolean;
  children?: JSX.Element;
  onClick?: () => void;
  disabled?: boolean;

  disabledDays?: DateArray[];
  shouldHighlightWeekends?: boolean;
  onDisabledDayError?: (data: DateObjectUnits) => void;
  onHover?: () => void;
  onHoverEnd?: () => void;
  hoverRangeValue?: Accessor<HoverRangeValue>;
  wrapperProps?: any;
  headerValue?: string;
  noButtonAnimation?: boolean;
  month?: Accessor<number>;
  year?: Accessor<number>;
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
}

export const DatePickerDay: Component<DatePickerDayProps> = (props) => {
  const isSelected = createMemo(
    () =>
      !!(props.dayRangeStart || props.dayRangeEnd || props.isMultipleSelected),
  );
  const isNotSelected = () => !isSelected();

  // (secondaryColor / secondaryTextColor are applied as CSS variables on the
  // picker root by DatePicker, so pickers on the same page don't conflict.)

  return (
    <div
      class={cn(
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
        ${isSelected() && "date-picker-day-number-area-selected"}
        `,
        props.weekNamesClass,
        props.daysWrapperClass,
        {
          [props.daysActiveRangeStartWrapperClass || ""]: props.dayRangeStart,
          [props.daysActiveRangeEndWrapperClass || ""]: props.dayRangeEnd,
          [props.daysActivePrimaryWrapperClass || ""]: isSelected(),
          [props.daysActiveRangeBetweenWrapperClass || ""]:
            props.dayRangeBetween,
          [props.todayWrapperClass || ""]: !props.header && props.daysCurrent,
        },
      )}
      // Day cells are gridcells (header cells get columnheader from WeekDays).
      role={props.header ? undefined : "gridcell"}
      aria-selected={boolAttr(isSelected())}
      data-value={props.header ? props.headerValue : props.dateValue}
      data-day-number-area={boolAttr(!props.header)}
      data-day-number-area-range-start-or-end={boolAttr(
        props.dayRangeStart || props.dayRangeEnd
      )}
      data-day-number-area-range-between={boolAttr(props.dayRangeBetween)}
      data-day-number-area-range-start={boolAttr(props.dayRangeStart)}
      data-day-number-area-range-end={boolAttr(props.dayRangeEnd)}
      data-day-number-area-current-day={boolAttr(props.daysCurrent)}
      data-day-number-area-not-current-month={boolAttr(props.daysNotCurrentMonth)}
      data-day-number-area-range-tip={boolAttr(
        (props.dayRangeStart && props.dayRangeStartEnd) ||
        (props.dayRangeEnd && props.dayRangeStartEnd)
      )}
      data-day-number-area-range-tip-start={boolAttr(
        props.dayRangeStart && props.dayRangeStartEnd
      )}
      data-day-number-area-range-tip-end={boolAttr(
        props.dayRangeEnd && props.dayRangeStartEnd
      )}
      data-day-name={boolAttr(props.header)}
      style={{
        ...(props.dayRangeBetween
          ? {
              "background-color": props.secondaryColor,
            }
          : {}),
        ...(props.weekDaysNameColor && props.header
          ? {
              color: props.weekDaysNameColor,
            }
          : {}),
      }}
      onMouseEnter={props.onHover}
      onMouseLeave={props.onHoverEnd}
      {...props.wrapperProps}
    >
      <Show when={props.header && !props.hidden} keyed>
        {props.children}
      </Show>

      <Show when={!props.header && !props.hidden} keyed>
        <Button
          setHeight
          // @ts-ignore
          tabindex={props.tabStop || isSelected() ? 0 : -1}
          class={cn(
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
            props.shouldHighlightWeekends && props.isWeekend && isNotSelected()
              ? "rn-text-dp-weekend dark:rn-text-dp-weekend"
              : ""
          }
        ${
          isSelected()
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
              "dark:rn-text-dp-text": isNotSelected(),
            },
            props.daysBtnClass,
            props.customDayClass,
            {
              [props.daysActivePrimaryBtnClass || ""]: isSelected(),
              [props.customDayActiveClass || ""]: isSelected(),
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
          data-day-number-selected={boolAttr(isSelected())}
          data-day-number-range-end-hover={boolAttr(props.dayRangeEndHover)}
          data-day-number-range-end-selected={boolAttr(
            !props.dayRangeEndHover && isSelected()
          )}
          data-day-number-range-start-or-end={boolAttr(
            props.dayRangeStart || props.dayRangeEnd
          )}
          data-day-number-range-between={boolAttr(props.dayRangeBetween)}
          data-day-number-range-start={boolAttr(props.dayRangeStart)}
          data-day-number-range-end={boolAttr(props.dayRangeEnd)}
          data-day-number-current-day={boolAttr(props.daysCurrent)}
          data-day-number-not-current-month={boolAttr(props.daysNotCurrentMonth)}
          data-day-number-is-weekend={boolAttr(props.isWeekend)}
          data-day-number-is-sunday={boolAttr(props.isSunday)}
          data-day-number-is-saturday={boolAttr(props.isSaturday)}
          data-day-number-is-multiple-selected={boolAttr(props.isMultipleSelected)}
          data-scope={"date-picker"}
          data-highlight-weekend={boolAttr(props.shouldHighlightWeekends)}
          data-part={"cell-trigger"}
          //@ts-ignore
          role={"button"}
          aria-label={
            props.translations
              ? props.translations.chooseDate(props.dateLabel || props.date || "")
              : "Choose " + (props.dateLabel || props.date)
          }
          data-date={props.isoDate}
          data-value={props.dateValue}
          data-type={"day"}
          onClick={props.onClick}
          disabled={props.disabled}
          selected={isSelected()}
          style={{
            ...(isSelected() && (props.primaryColor || props.primaryTextColor)
              ? {
                  "background-color": props.primaryColor,
                  color: props.primaryTextColor,
                }
              : {}),
            ...(props.dayRangeBetween
              ? { color: props.secondaryTextColor }
              : {}),
            ...((props.weekEndDayTextColor || props.weekEndDayBgColor) &&
            isNotSelected() &&
            props.isWeekend
              ? {
                  color: props.weekEndDayTextColor,
                  "background-color": props.weekEndDayBgColor,
                }
              : {}),
            ...(props.textColor && isNotSelected()
              ? props.shouldHighlightWeekends && props.isWeekend
                ? {}
                : { color: props.textColor }
              : {}),
          }}
          noButtonAnimation={props.noButtonAnimation}
        >
          {props.children}
        </Button>

        <Show keyed when={props.disabled}>
          <div
            onClick={() =>
              props.onDisabledDayError?.({
                day: props.day,
                month: props.month?.(),
                year: props.year?.(),
              })
            }
            class="rn-absolute rn-left-0 rn-top-0 rn-h-full rn-w-full rn-rounded-full"
          />
        </Show>
      </Show>
    </div>
  );
};
