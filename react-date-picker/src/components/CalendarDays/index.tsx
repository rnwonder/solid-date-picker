import { useCallback, useRef } from "react";
import { useIsomorphicLayoutEffect } from "../../hooks/useIsomorphicLayoutEffect";
import type { KeyboardEvent } from "react";
import {
  applyDateRangeProps,
  getDatePickerRefactoredMonth,
  getDatePickerRefactoredYear,
} from "@rnwonder/simple-datejs/datePicker";
import { DatePickerDay } from "../DatePickerDay";
import { DatePickerWeek } from "../DatePickerWeek";
import {
  DateObjectUnits,
  DateArray,
  MakeOptionalRequired,
  CustomDaysClassName,
  HandleDayClick,
  CalendarDaysClassNamesAndColors,
  DatePickerDayClassNamesAndColors,
  Locale,
  MonthDaysObject,
  RenderDay,
  DatePickerTranslations,
} from "../../interface/general";
import {
  cn,
  convertFormattedNumberBackToNumber,
  formatFullDate,
  getISOWeekNumber,
  getCustomDayActiveClass,
} from "../../utils";
import { useDaysArray } from "../../hooks/useDaysArray";
import { GridStore } from "../../store/gridStore";

export interface CalendarDaysProps extends CalendarDaysClassNamesAndColors {
  month: number;
  year: number;
  handleDayClick: HandleDayClick;
  startDay: DateObjectUnits | undefined;
  endDay: DateObjectUnits | undefined;

  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  disabledDays?: DateArray[];
  enabledDays?: DateArray[];
  customDaysClassName?: CustomDaysClassName[];
  multipleObject: DateObjectUnits[];
  shouldHighlightWeekends?: boolean;
  onDisabledDayError?: (data: DateObjectUnits) => void;
  hideOutSideDays?: boolean;

  nextMonth?: boolean;
  twoMonthsDisplay?: boolean;
  onHoverDay: HandleDayClick;
  onHoverDayEnd: HandleDayClick;
  /** The picker's hover store (replaces Solid's hoverRangeValue). */
  store: GridStore;

  weekStartDay?: number;

  showSelectorTwo?: boolean;
  locale?: Locale;

  /** Always render 6 weeks so the grid height never changes. */
  fixedWeeks?: boolean;
  /** Show an ISO week number column. */
  showWeekNumbers?: boolean;
  /** Custom day button content. */
  renderDay?: RenderDay;
  translations?: DatePickerTranslations;
  /** Keyboard navigation moved past the visible month (-1 = previous, 1 = next). */
  onNavigateMonth?: (direction: -1 | 1) => void;
  /** Passed through to the day buttons (Solid spreads the picker's props into them). */
  noButtonAnimation?: boolean;
}

const toISODate = (date: Date) =>
  `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const makeDate = (year: number, month: number, day: number) => {
  const date = new Date(year, month, day);
  date.setFullYear(year);
  return date;
};

/** The calendar date of a grid cell. */
const cellDate = (day: MonthDaysObject<number>, month: number, year: number) =>
  makeDate(
    getDatePickerRefactoredYear(year, month, day.month),
    getDatePickerRefactoredMonth(month, day.month),
    day.value,
  );

// Every key of DatePickerDayClassNamesAndColors (checked below).
const DAY_CLASS_NAME_AND_COLOR_KEYS = [
  "primaryColor",
  "primaryTextColor",
  "secondaryColor",
  "secondaryTextColor",
  "textColor",
  "weekEndDayBgColor",
  "weekEndDayTextColor",
  "weekDaysNameColor",
  "weekNamesClass",
  "daysWrapperClass",
  "daysActivePrimaryWrapperClass",
  "datePickerBodyAreaClass",
  "daysActivePrimaryBtnClass",
  "daysActiveRangeBetweenBtnClass",
  "daysActiveRangeEndBtnClass",
  "daysActiveRangeStartBtnClass",
  "daysActiveRangeStartWrapperClass",
  "daysActiveRangeEndWrapperClass",
  "daysActiveRangeBetweenWrapperClass",
  "daysBtnClass",
  "currentDayBtnClass",
  "weekEndDaysBtnClass",
  "sundaysBtnClass",
  "saturdaysBtnClass",
  "daysNotInCurrentMonthBtnClass",
  "disabledDayBtnClass",
  "rangeHoverBtnClass",
  "todayWrapperClass",
] as const satisfies readonly (keyof DatePickerDayClassNamesAndColors)[];
// Fails to compile if a key of DatePickerDayClassNamesAndColors is missing.
const allDayKeysListed: Record<keyof DatePickerDayClassNamesAndColors, true> =
  Object.fromEntries(
    DAY_CLASS_NAME_AND_COLOR_KEYS.map((key) => [key, true]),
  ) as Record<(typeof DAY_CLASS_NAME_AND_COLOR_KEYS)[number], true>;
void allDayKeysListed;

const pickDayClassNamesAndColors = (props: CalendarDaysProps) => {
  const picked: DatePickerDayClassNamesAndColors = {};
  for (const key of DAY_CLASS_NAME_AND_COLOR_KEYS) {
    if (props[key] !== undefined) picked[key] = props[key];
  }
  return picked;
};

const KEY_DELTAS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

export const CalendarDays = (props: CalendarDaysProps) => {
  const {
    month,
    year,
    handleDayClick,
    startDay,
    endDay,
    minDate,
    maxDate,
    disabledDays,
    enabledDays,
    customDaysClassName,
    multipleObject,
    shouldHighlightWeekends,
    onDisabledDayError,
    hideOutSideDays,
    nextMonth,
    twoMonthsDisplay,
    onHoverDay,
    onHoverDayEnd,
    store,
    weekStartDay,
    showSelectorTwo,
    locale,
    fixedWeeks,
    showWeekNumbers,
    renderDay,
    translations,
    onNavigateMonth,
    noButtonAnimation,
    daysRowClass,
    datePickerCalendarDaysArea,
    weekNumberClass,
  } = props;
  // The day class names and colours, passed on to every day as Solid does.
  // Only these: the parent's other props (custom JSX, handlers, selector
  // state...) can change on every render and would re-render every memoised
  // cell.
  const classNamesAndColors = pickDayClassNamesAndColors(props);
  const areaRef = useRef<HTMLDivElement>(null);
  const dayRowsArray = useDaysArray({
    month,
    year,
    weekStartDay,
    locale: locale || "en-US",
    fixedWeeks,
  });

  // The single day that is reachable with Tab (roving tabindex): the selected
  // day, else today, else the 1st, when it is in this month.
  const tabStopDate = (() => {
    const inMonth = (d?: DateObjectUnits) =>
      d && d.year === year && d.month === month ? d : undefined;
    const now = new Date();
    const target =
      inMonth(startDay) ||
      inMonth(endDay) ||
      inMonth({
        year: now.getFullYear(),
        month: now.getMonth(),
        day: now.getDate(),
      }) ||
      (nextMonth ? undefined : { year, month, day: 1 });
    return target
      ? toISODate(makeDate(target.year!, target.month!, target.day!))
      : undefined;
  })();

  // The day cells, with their grid day ({ value, month: "prev" | "current" |
  // "next" }) by ISO date, so the cell handlers can be shared by every cell.
  const rows = dayRowsArray.map((daysRow) =>
    daysRow.map((day) => {
      const correctedDay = convertFormattedNumberBackToNumber(
        locale || "en-US",
        day,
      );
      const date = cellDate(correctedDay, month, year);
      return { day, correctedDay, date, isoDate: toISODate(date) };
    }),
  );
  const cellDays = new Map(
    rows.flat().map((cell) => [cell.isoDate, cell.correctedDay]),
  );

  // Latest props and cells for the shared handlers below, which stay the same
  // function for the component's lifetime so the memoised cells don't
  // re-render because of them.
  const latest = useRef({ props, cellDays });
  useIsomorphicLayoutEffect(() => {
    latest.current = { props, cellDays };
  });

  const callWithDay = (
    pick: (p: CalendarDaysProps) => HandleDayClick,
    isoDate?: string,
  ) => {
    const { props: current, cellDays: days } = latest.current;
    const day = isoDate && days.get(isoDate);
    if (!day) return;
    pick(current)(day, current.month, current.year, current.nextMonth || false);
  };
  const onDayClick = useCallback(
    (isoDate?: string) => callWithDay((p) => p.handleDayClick, isoDate),
    [],
  );
  const onDayHover = useCallback(
    (isoDate?: string) => callWithDay((p) => p.onHoverDay, isoDate),
    [],
  );
  const onDayHoverEnd = useCallback(
    (isoDate?: string) => callWithDay((p) => p.onHoverDayEnd, isoDate),
    [],
  );

  // --- keyboard navigation ------------------------------------------------
  const pickerRoot = () =>
    (areaRef.current?.closest(".date-picker-wrapper") as HTMLElement | null) ||
    areaRef.current;

  const findButton = (iso: string) => {
    const buttons = [
      ...(pickerRoot()?.querySelectorAll<HTMLButtonElement>(
        `button.date-picker-day-number[data-date="${iso}"]`,
      ) || []),
    ];
    return (
      buttons.find(
        (b) => !b.classList.contains("day-number-not-current-month"),
      ) || buttons[0]
    );
  };

  const focusDate = (
    target: Date,
    step: number,
    attempt = 0,
    navigation: { count: number; direction?: -1 | 1 } = { count: 0 },
  ): void => {
    const button = findButton(toISODate(target));
    if (button && !button.disabled) {
      button.focus();
      return;
    }
    if (button?.disabled && step !== 0 && attempt < 42) {
      const next = new Date(target);
      next.setDate(next.getDate() + step);
      focusDate(next, step, attempt + 1, navigation);
      return;
    }
    if (!button) {
      // Outside the visible months (also after skipping disabled days): move
      // the calendar a month at a time towards the target, then focus. Stop
      // if the direction flips (the target can't be shown) or after a year.
      // (Read through `latest`: this runs again after the month changed.)
      const current = latest.current.props;
      const first = current.year * 12 + current.month;
      const wanted = target.getFullYear() * 12 + target.getMonth();
      const direction = wanted < first ? -1 : 1;
      if (navigation.count >= 12) return;
      if (navigation.direction && navigation.direction !== direction) return;
      current.onNavigateMonth?.(direction);
      setTimeout(() =>
        focusDate(target, step, attempt + 1, {
          count: navigation.count + 1,
          direction,
        }),
      );
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const button = (e.target as HTMLElement).closest?.(
      "button.date-picker-day-number",
    ) as HTMLButtonElement | null;
    const iso = button?.getAttribute("data-date");
    if (!button || !iso) return;
    const [y, m, d] = iso.split("-").map(Number);
    const current = makeDate(y, m - 1, d);
    let target: Date | undefined;
    let step = 0;

    if (e.key in KEY_DELTAS) {
      step = KEY_DELTAS[e.key];
      target = new Date(current);
      target.setDate(current.getDate() + step);
      step = Math.sign(step);
    } else if (e.key === "Home" || e.key === "End") {
      const offset = (current.getDay() - (weekStartDay || 0) + 7) % 7;
      target = new Date(current);
      target.setDate(
        current.getDate() + (e.key === "Home" ? -offset : 6 - offset),
      );
      step = e.key === "Home" ? 1 : -1;
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      const months = (e.key === "PageUp" ? -1 : 1) * (e.shiftKey ? 12 : 1);
      // Resolve the year/month overflow first (makeDate pins the year it is
      // given, so it can't do the month arithmetic itself).
      const total = current.getFullYear() * 12 + current.getMonth() + months;
      const year = Math.floor(total / 12);
      const month = total - year * 12;
      const lastDay = makeDate(year, month + 1, 0).getDate();
      target = makeDate(year, month, Math.min(d, lastDay));
      step = months < 0 ? -1 : 1;
    }
    if (!target) return;
    e.preventDefault();
    focusDate(target, step);
  };

  const weekNumber = (row: { date: Date }[]) => {
    const thursday = row
      .map((cell) => cell.date)
      .find((date) => date.getDay() === 4);
    return thursday ? getISOWeekNumber(thursday) : "";
  };

  return (
    <div
      ref={areaRef}
      data-type={"calendar-days-area"}
      data-scope={"date-picker"}
      className={cn(
        "date-picker-calendar-days-area",
        datePickerCalendarDaysArea,
      )}
      onKeyDown={handleKeyDown}
    >
      {/* Keyed by position: changing month reuses the existing rows and cells. */}
      {rows.map((daysRow, rowIndex) => (
        <DatePickerWeek
          key={rowIndex}
          weekNumbers={showWeekNumbers}
          daysRowClass={cn(
            {
              // Keep the rows' space while the month/year selector covers
              // the calendar (it's capped at the calendar's height), but
              // take them out of reach.
              "rn-invisible": showSelectorTwo,
            },
            daysRowClass,
          )}
        >
          {showWeekNumbers && (
            <div
              className={cn(
                "date-picker-week-number rn-flex rn-items-center rn-justify-center rn-text-[0.75rem] rn-text-dp-text-muted",
                weekNumberClass,
              )}
              data-type={"week-number"}
              role={"rowheader"}
            >
              {weekNumber(daysRow)}
            </div>
          )}
          {daysRow.map(({ day, correctedDay, date, isoDate }, cellIndex) => {
            const rangeProps = applyDateRangeProps({
              year,
              day: correctedDay,
              month,
              startDay,
              endDay,
              customDaysClassName,
              multipleObject,
              hideOutSideDays,
              // Hover is applied by each cell from the store.
              hoverRangeValue: {},
              enabledDays,
              minDate,
              maxDate,
              disabledDays,
            });

            return (
              <DatePickerDay
                key={cellIndex}
                {...classNamesAndColors}
                {...rangeProps}
                noButtonAnimation={noButtonAnimation}
                translations={translations}
                year={year}
                month={month}
                day={correctedDay.value}
                isoDate={isoDate}
                customDayActiveClass={getCustomDayActiveClass(
                  customDaysClassName,
                  date,
                )}
                dateLabel={formatFullDate(date, locale || "en-US")}
                tabStop={tabStopDate === isoDate && !rangeProps.hidden}
                onClick={onDayClick}
                onHover={onDayHover}
                onHoverEnd={onDayHoverEnd}
                disabledDays={disabledDays}
                shouldHighlightWeekends={shouldHighlightWeekends}
                onDisabledDayError={onDisabledDayError}
                store={store}
                startDay={startDay}
                endDay={endDay}
                // Called by the cell, so its state includes the hover range.
                renderDay={renderDay}
                label={day.value}
              >
                {day.value}
              </DatePickerDay>
            );
          })}
        </DatePickerWeek>
      ))}
    </div>
  );
};
