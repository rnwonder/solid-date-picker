import { Accessor, Component, For, Show, createMemo } from "solid-js";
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
  HoverRangeValue,
  CalendarDaysClassNamesAndColors,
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
  shallowEqual,
  getCustomDayActiveClass,
} from "../../utils";
import { createDaysArray } from "../../hooks/createDaysArray";

export interface CalendarDaysProps extends CalendarDaysClassNamesAndColors {
  month: Accessor<number>;
  year: Accessor<number>;
  handleDayClick: HandleDayClick;
  startDay: Accessor<DateObjectUnits | undefined>;
  endDay: Accessor<DateObjectUnits | undefined>;

  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  disabledDays?: DateArray[];
  enabledDays?: DateArray[];
  customDaysClassName?: CustomDaysClassName[];
  multipleObject: Accessor<DateObjectUnits[]>;
  shouldHighlightWeekends?: boolean;
  onDisabledDayError?: (data: DateObjectUnits) => void;
  hideOutSideDays?: boolean;

  nextMonth?: boolean;
  twoMonthsDisplay?: boolean;
  onHoverDay: HandleDayClick;
  onHoverDayEnd: HandleDayClick;
  hoverRangeValue: Accessor<HoverRangeValue>;

  weekStartDay?: number;

  showSelectorTwo?: Accessor<boolean>;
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

const KEY_DELTAS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

export const CalendarDays: Component<CalendarDaysProps> = (props) => {
  let areaRef: HTMLDivElement | undefined;
  const dayRowsArray = createDaysArray({
    // Wrapped, not props.month itself: with spread props, props is a merged
    // object and reading a field here would be an untracked read.
    month: () => props.month(),
    year: () => props.year(),
    get weekStartDay() {
      return props.weekStartDay;
    },
    get locale() {
      return props.locale || "en-US";
    },
    get fixedWeeks() {
      return props.fixedWeeks;
    },
  });

  // The single day that is reachable with Tab (roving tabindex): the selected
  // day, else today, else the 1st, when it is in this month.
  const tabStopDate = createMemo(() => {
    const inMonth = (d?: DateObjectUnits) =>
      d && d.year === props.year() && d.month === props.month() ? d : undefined;
    const now = new Date();
    const target =
      inMonth(props.startDay()) ||
      inMonth(props.endDay()) ||
      inMonth({ year: now.getFullYear(), month: now.getMonth(), day: now.getDate() }) ||
      (props.nextMonth ? undefined : { year: props.year(), month: props.month(), day: 1 });
    return target ? toISODate(makeDate(target.year!, target.month!, target.day!)) : undefined;
  });

  // --- keyboard navigation ------------------------------------------------
  const pickerRoot = () =>
    (areaRef?.closest(".date-picker-wrapper") as HTMLElement | null) || areaRef;

  const findButton = (iso: string) => {
    const buttons = [
      ...(pickerRoot()?.querySelectorAll<HTMLButtonElement>(
        `button.date-picker-day-number[data-date="${iso}"]`,
      ) || []),
    ];
    return (
      buttons.find((b) => !b.classList.contains("day-number-not-current-month")) ||
      buttons[0]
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
      const first = props.year() * 12 + props.month();
      const wanted = target.getFullYear() * 12 + target.getMonth();
      const direction = wanted < first ? -1 : 1;
      if (navigation.count >= 12) return;
      if (navigation.direction && navigation.direction !== direction) return;
      props.onNavigateMonth?.(direction);
      setTimeout(() =>
        focusDate(target, step, attempt + 1, {
          count: navigation.count + 1,
          direction,
        }),
      );
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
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
      const offset = (current.getDay() - (props.weekStartDay || 0) + 7) % 7;
      target = new Date(current);
      target.setDate(current.getDate() + (e.key === "Home" ? -offset : 6 - offset));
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

  const weekNumber = (row: MonthDaysObject<string>[]) => {
    const thursday = row
      .map((cell) =>
        cellDate(
          convertFormattedNumberBackToNumber(props.locale || "en-US", cell),
          props.month(),
          props.year(),
        ),
      )
      .find((date) => date.getDay() === 4);
    return thursday ? getISOWeekNumber(thursday) : "";
  };

  return (
    <div
      ref={areaRef}
      data-type={"calendar-days-area"}
      data-scope={"date-picker"}
      class={cn(
        "date-picker-calendar-days-area",
        props.datePickerCalendarDaysArea,
      )}
      onKeyDown={handleKeyDown}
    >
      {/* Non-keyed: changing month reuses the existing rows and cells. */}
      <For each={dayRowsArray()} keyed={false}>
        {(daysRow) => (
          <DatePickerWeek
            weekNumbers={props.showWeekNumbers}
            daysRowClass={cn(
              {
                // Keep the rows' space while the month/year selector covers
                // the calendar (it's capped at the calendar's height), but
                // take them out of reach.
                "rn-invisible": props.showSelectorTwo?.(),
              },
              props.daysRowClass,
            )}
          >
            <Show when={props.showWeekNumbers}>
              <div
                class={cn(
                  "date-picker-week-number rn-flex rn-items-center rn-justify-center rn-text-[0.75rem] rn-text-dp-text-muted",
                  props.weekNumberClass,
                )}
                data-type={"week-number"}
                role={"rowheader"}
              >
                {weekNumber(daysRow())}
              </div>
            </Show>
            <For each={daysRow()} keyed={false}>
              {(day) => {
                const correctedDay = createMemo(() =>
                  convertFormattedNumberBackToNumber(
                    props.locale || "en-US",
                    day(),
                  ),
                );
                const date = createMemo(() =>
                  cellDate(correctedDay(), props.month(), props.year()),
                );
                const isoDate = createMemo(() => toISODate(date()));

                // Per-cell memo with shallow equality: a hover or selection
                // change only re-renders the cells whose range state changed.
                const rangeProps = createMemo(
                  () =>
                    applyDateRangeProps({
                      year: props.year,
                      day: correctedDay(),
                      month: props.month,
                      startDay: props.startDay(),
                      endDay: props.endDay(),
                      customDaysClassName: props.customDaysClassName,
                      multipleObject: props.multipleObject(),
                      hideOutSideDays: props.hideOutSideDays,
                      hoverRangeValue: props.hoverRangeValue,
                      enabledDays: props.enabledDays,
                      minDate: props.minDate,
                      maxDate: props.maxDate,
                      disabledDays: props.disabledDays,
                    }),
                  { equals: shallowEqual },
                );

                return (
                  <DatePickerDay
                    {...{ ...props, calendarWeekDaysNameClass: undefined }}
                    {...rangeProps()}
                    year={props.year}
                    month={props.month}
                    day={correctedDay().value}
                    isoDate={isoDate()}
                    customDayActiveClass={getCustomDayActiveClass(
                      props.customDaysClassName,
                      date(),
                    )}
                    dateLabel={formatFullDate(date(), props.locale || "en-US")}
                    tabStop={tabStopDate() === isoDate() && !rangeProps().hidden}
                    onClick={() =>
                      props.handleDayClick(
                        correctedDay(),
                        props.month,
                        props.year,
                        props.nextMonth || false,
                      )
                    }
                    onHover={() =>
                      props.onHoverDay(
                        correctedDay(),
                        props.month,
                        props.year,
                        props.nextMonth || false,
                      )
                    }
                    onHoverEnd={() =>
                      props.onHoverDayEnd(
                        correctedDay(),
                        props.month,
                        props.year,
                        props.nextMonth || false,
                      )
                    }
                    primaryColor={props.primaryColor}
                    primaryTextColor={props.primaryTextColor}
                    secondaryColor={props.secondaryColor}
                    secondaryTextColor={props.secondaryTextColor}
                    disabledDays={props.disabledDays}
                    shouldHighlightWeekends={props.shouldHighlightWeekends}
                    onDisabledDayError={props.onDisabledDayError}
                    hoverRangeValue={props.hoverRangeValue}
                  >
                    {props.renderDay
                      ? props.renderDay({
                          date: {
                            year: getDatePickerRefactoredYear(
                              props.year(),
                              props.month(),
                              correctedDay().month,
                            ),
                            month: getDatePickerRefactoredMonth(
                              props.month(),
                              correctedDay().month,
                            ),
                            day: correctedDay().value,
                          },
                          label: day().value,
                          state: rangeProps(),
                        })
                      : day().value}
                  </DatePickerDay>
                );
              }}
            </For>
          </DatePickerWeek>
        )}
      </For>
    </div>
  );
};
