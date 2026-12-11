import {
  Accessor,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Setter,
  Show,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  compareObjectDate,
  currentYear,
  getDatePickerRefactoredMonth,
  getDatePickerRefactoredYear,
  getOnChangeSingleData,
  handleDateRange,
} from "@rnwonder/simple-datejs/datePicker";
import {
  convertDateObjectToDate,
  convertDateToDateObject,
} from "@rnwonder/simple-datejs/utils";
import {
  RnClassName,
  CustomDaysClassName,
  DateArray,
  DateObjectUnits,
  HoverRangeValue,
  RnColor,
  PickerAloneValue,
  DatePickerOnChange,
  DatePickerType,
  MonthDaysObject,
  IMonthSelectorType,
  IMonthYearSelectorFlexDirection,
  PickerRenderJSX,
  YearRange,
  Locale,
  LocaleOptions,
  MakeOptionalRequired,
  WeekDaysType,
  SelectorType,
  MonthYearSelectorMode,
  CalendarView,
  RenderDay,
  HeaderLayout,
  MultiMonthHeader,
  DatePickerTranslations,
  ColorScheme,
  DatePreset,
  DatePresetValue,
} from "../../interface/general";
import { CalendarArea } from "../CalendarArea";
import { DatePickerTop } from "../DatePickerTop";
import {
  cn,
  formatMonthYearLabel,
  resolveTranslations,
} from "../../utils";
import {
  MonthYearViewGrid,
  DEFAULT_YEAR_GRID_COUNT,
  getYearGridStart,
  getYearGridStep,
} from "../MonthYearViewGrid";
import { Button } from "../Button";
import SelectorTwo from "../SelectorTwo";
import { SelectorProps } from "../Selector";

export interface DatePickerProps
  extends RnColor,
    Omit<RnClassName, "inputClass" | "inputWrapperClass"> {
  type: DatePickerType;
  close?: () => void;
  handleOnChange: (data: DatePickerOnChange) => void;

  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;

  onChange?: (data: DatePickerOnChange) => void;
  onYearChange?: (year: number) => void;
  onMonthChange?: (month: number) => void;
  onValueChange?: (value: DatePickerOnChange) => void;
  onDisabledDayError?: (data: DateObjectUnits) => void;

  ref?: Accessor<HTMLDivElement | null>;
  setRef?: Setter<HTMLDivElement | null>;
  value?: PickerAloneValue;
  setAllowedComponents?: Setter<HTMLElement[]>;

  month?: Accessor<number>;
  setMonth?: Setter<number>;
  year?: Accessor<number>;
  setYear?: Setter<number>;

  monthSelectorJSX?: PickerRenderJSX;
  yearSelectorJSX?: PickerRenderJSX;
  calendarAboveTopAreaJSX?: PickerRenderJSX;
  calendarTopAreaJSX?: PickerRenderJSX;
  calendarBottomAreaJSX?: PickerRenderJSX;
  calendarLeftAreaJSX?: PickerRenderJSX;
  calendarRightAreaJSX?: PickerRenderJSX;
  calendarJSX?: PickerRenderJSX;
  afterNextButtonAreaJSX?: PickerRenderJSX;
  beforePrevButtonAreaJSX?: PickerRenderJSX;
  weekDaysJSX?: PickerRenderJSX;

  monthSelectorFormat?: IMonthSelectorType;
  monthSelectorTopLabel?: string;
  yearSelectorCount: number;
  monthYearSelectorFlexDirection?: IMonthYearSelectorFlexDirection;
  yearRange?: YearRange;
  locale?: Locale;
  localeOptions?: LocaleOptions;
  nextIcon?: JSX.Element;
  prevIcon?: JSX.Element;

  hideTopArea?: boolean;
  removeNavButtons?: boolean;
  shouldCloseOnSelect?: boolean;
  shouldHighlightWeekends?: boolean;
  disallowSameDayRange?: boolean;
  hideCalendar?: boolean;
  hideOutSideDays?: boolean;
  twoMonthsDisplay?: boolean;
  showEndOfRange?: boolean;
  disableRangeHoverEffect?: boolean;

  zIndex?: number;
  startingMonth?: number;
  startingYear?: number;
  weekStartDay?: number;

  disabledDays?: DateArray[];
  enabledDays?: DateArray[];
  customDaysClassName?: CustomDaysClassName[];
  weekDaysType?: WeekDaysType;

  yearSelectorType?: SelectorType;
  monthSelectorType?: SelectorType;

  showSelectorTwo?: Accessor<boolean>;
  setShowSelectorTwo?: Setter<boolean>;
  setSelectorTwoProps?: Setter<SelectorProps>;
  selectorTwoProps?: Accessor<SelectorProps>;

  noButtonAnimation?: boolean;

  /**
   * "separate" (default): month and year selectors are opened separately.
   * "combined": one header button switches day -> month -> year views and
   * prev/next step by month, year or 10 years (12-year grid).
   */
  monthYearSelectorMode?: MonthYearSelectorMode;

  /** Custom content for each day button (dots, prices, badges...). */
  renderDay?: RenderDay;
  /** Always render 6 weeks so the calendar height never changes. */
  fixedWeeks?: boolean;
  /** Months shown side by side (overrides twoMonthsDisplay). */
  numberOfMonths?: number;
  /** Show an ISO week number column. */
  showWeekNumbers?: boolean;
  /** Custom week day labels, Sunday first (rotated by weekStartDay). */
  weekDayNames?: string[];
  /** Order of arrows and month/year selectors in the header (default "split"). */
  headerLayout?: HeaderLayout;
  /** With several months: one shared header (default) or a title above each month. */
  multiMonthHeader?: MultiMonthHeader;
  /** Combined mode: Intl format of the header button (default { month: "long", year: "numeric" }). */
  viewTriggerFormat?: Intl.DateTimeFormatOptions;
  /** Combined mode: years in the year view (default 20, like the separate year selector; 12 gives Ark UI decade pages). */
  yearGridCount?: number;
  /** Combined mode: columns of the month and year grids (default 3 for months, 4 for years, like the separate selectors). */
  monthYearGridColumns?: number;
  /** Combined mode: columns of the month grid only (default `monthYearGridColumns`, then 3). */
  monthGridColumns?: number;
  /** Combined mode: columns of the year grid only (default `monthYearGridColumns`, then 4). */
  yearGridColumns?: number;
  /** Combined mode: first view and lowest view (default "day"). With "month" or "year", picking a month/year selects that date. */
  minView?: CalendarView;
  /** Combined mode: highest view the header button can open (default "year"). */
  maxView?: CalendarView;
  /** Icons of the full-size year selector arrows. */
  selectorPrevIcon?: JSX.Element;
  selectorNextIcon?: JSX.Element;
  /** Years per row in the full-size year selector (default 4). */
  yearSelectorColumns?: number;
  /** User-facing strings (i18n / accessibility). */
  translations?: Partial<DatePickerTranslations>;
  /** Force light/dark for this picker, or follow the system ("system"). */
  colorScheme?: ColorScheme;
  /** Preset buttons shown beside the calendar ("Today", "Last 7 days"...). */
  presets?: DatePreset[];
}

export const DatePicker = (props: DatePickerProps) => {
  const [month, setMonth] = createSignal(new Date().getMonth());
  const [year, setYear] = createSignal(currentYear);
  const [startDay, setStartDay] = createSignal<DateObjectUnits | undefined>();
  const [endDay, setEndDay] = createSignal<DateObjectUnits | undefined>(
    undefined,
  );
  const [multipleObject, setMultipleObject] = createSignal<DateObjectUnits[]>(
    [],
  );
  // Bumped to remount the month/year selectors (keyed <Show> in
  // DatePickerMonthAndYearSelector) after a day click or month change.
  const [render, setRender] = createSignal(1);
  const [mounted, setMounted] = createSignal(false);
  const [hoverRangeValue, setHoverRangeValue] = createSignal<HoverRangeValue>(
    {},
  );

  const t = createMemo(() => resolveTranslations(props.translations));

  // colorScheme="system": follow prefers-color-scheme.
  const [prefersDark, setPrefersDark] = createSignal(false);
  onSettled(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setPrefersDark(media.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    media.addEventListener?.("change", listener);
    return () => media.removeEventListener?.("change", listener);
  });
  const colorScheme = () =>
    props.colorScheme === "system"
      ? prefersDark()
        ? "dark"
        : "light"
      : props.colorScheme;

  const invalidWeekStartDay = () =>
    !!props.weekStartDay && (props.weekStartDay < 0 || props.weekStartDay > 6);

  onSettled(() => {
    if (
      !props.value?.selected &&
      !props.value?.start &&
      !props.value?.end &&
      !props.value?.selectedDateObject &&
      !props.value?.startDateObject &&
      !props.value?.endDateObject &&
      !props.value?.multiple &&
      !props.value?.multipleDateObject?.length
    ) {
      // Month 0 is January, so only an unset month falls back to today's.
      if (props.month?.() === undefined) {
        props.setMonth?.(new Date().getMonth());
      }
      if (!props.year?.()) props.setYear?.(currentYear);
      startingDate();
      return;
    }
    startingDate();
    setMounted(true);

    if (props.value.selected || props.value.selectedDateObject) {
      const selectedDate = props.value.selected
        ? new Date(props.value.selected)
        : convertDateObjectToDate(props.value.selectedDateObject!);
      setMonth(selectedDate.getMonth());
      props.setMonth?.(selectedDate.getMonth());
      setYear(selectedDate.getFullYear());
      props.setYear?.(selectedDate.getFullYear());
      setStartDay({
        year: selectedDate.getFullYear(),
        month: selectedDate.getMonth(),
        day: selectedDate.getDate(),
      });
    }
    if (
      props.value.start ||
      props.value.end ||
      props.value.startDateObject ||
      props.value.endDateObject
    ) {
      const startDate = props.value.start
        ? new Date(props.value.start)
        : props.value.startDateObject?.day
          ? convertDateObjectToDate(props.value.startDateObject)
          : undefined;
      const endDate = props.value.end
        ? new Date(props.value.end)
        : props.value.endDateObject?.day
          ? convertDateObjectToDate(props.value.endDateObject)
          : undefined;

      if (!startDate && !endDate) return;
      if (!startDate && endDate) {
        setMonth(endDate.getMonth());
        props.setMonth?.(endDate.getMonth());

        setYear(endDate.getFullYear());
        props.setYear?.(endDate.getFullYear());

        const startObj = {
          year: endDate.getFullYear(),
          month: endDate.getMonth(),
          day: endDate.getDate(),
        };

        setStartDay(startObj);
        setHoverRangeValue({
          start: startObj,
        });
        return;
      }

      setMonth(startDate!.getMonth());
      props.setMonth?.(startDate!.getMonth());

      setYear(startDate!.getFullYear());
      props.setYear?.(startDate!.getFullYear());

      const startObj = {
        year: startDate!.getFullYear(),
        month: startDate!.getMonth(),
        day: startDate!.getDate(),
      };
      setStartDay(startObj);
      setHoverRangeValue({
        start: startObj,
      });

      if (!endDate) return;
      setEndDay({
        year: endDate.getFullYear(),
        month: endDate.getMonth(),
        day: endDate.getDate(),
      });
      setHoverRangeValue({
        start: undefined,
      });

      if (props.showEndOfRange) {
        setMonth(endDate.getMonth());
        props.setMonth?.(endDate.getMonth());

        setYear(endDate.getFullYear());
        props.setYear?.(endDate.getFullYear());
      }
    }

    if (props.value.multipleDateObject?.length || props.value.multiple) {
      const multipleDateObject = props.value.multipleDateObject?.length
        ? props.value.multipleDateObject
        : props.value.multiple
          ? props.value.multiple.map((date) =>
              convertDateToDateObject(new Date(date)),
            )
          : undefined;

      if (!multipleDateObject) return;
      setMultipleObject(multipleDateObject);
      const lastDate = multipleDateObject.at(-1);
      if (lastDate?.month !== undefined) {
        setMonth(lastDate.month);
        props.setMonth?.(lastDate.month);
      }
      if (lastDate?.year) {
        setYear(lastDate.year);
        props.setYear?.(lastDate.year);
      }
    }
  });

  const onChange = (data: DatePickerOnChange) => {
    props.handleOnChange(data);
    props?.onChange?.(data);
    props.onValueChange?.(data);
  };

  const startingDate = () => {
    if (props.startingMonth !== undefined) {
      setMonth(props.startingMonth);
      props.setMonth?.(props.startingMonth);
    }

    if (props.startingYear !== undefined) {
      setYear(props.startingYear);
      props.setYear?.(props.startingYear);
    }
  };

  const handleDayClick = (
    day: MonthDaysObject<number>,
    month: Accessor<number>,
    year: Accessor<number>,
    nextMonth: boolean = false,
  ) => {
    if (!mounted()) {
      setMounted(true);
    }

    const initialMonth = Number(month());
    const newMonth = getDatePickerRefactoredMonth(initialMonth, day.month);
    const newYear = getDatePickerRefactoredYear(year(), month(), day.month);

    if (props.type === "range") {
      const { end, start, initial } = handleDateRange({
        day,
        month,
        year,
        endDay: endDay(),
        startDay: startDay(),
        disabledDays: props.disabledDays,
        enabledDays: props.enabledDays,
        disallowSameDayRange: props.disallowSameDayRange,
      });
      setStartDay(start);
      setEndDay(end);
      if (initial && !props.disableRangeHoverEffect) {
        setHoverRangeValue({
          start: start,
          end: undefined,
        });
      }
      if (end && start) {
        setHoverRangeValue({});
        props.shouldCloseOnSelect && props.close?.();
      }
      onChange({
        startDate: start,
        endDate: end,
        type: "range",
      });
    }

    if (props.type === "single") {
      const selectedDay = new Date(
        newYear,
        getDatePickerRefactoredMonth(initialMonth, day.month),
        day.value,
      );
      selectedDay.setFullYear(newYear);
      const selectedDate = convertDateToDateObject(selectedDay);
      setStartDay(selectedDate);
      onChange({
        selectedDate,
        type: "single",
      });
      props.shouldCloseOnSelect && props.close?.();
    }

    if (props.type === "multiple") {
      const selectedDay: DateObjectUnits = {
        year: newYear,
        month: getDatePickerRefactoredMonth(initialMonth, day.month),
        day: day.value,
      };
      const findDate = multipleObject().find((date) =>
        compareObjectDate(date, selectedDay),
      );
      if (findDate) {
        const newMultipleObject = multipleObject().filter(
          (date) => !compareObjectDate(date, findDate),
        );
        setMultipleObject(newMultipleObject);
        onChange({
          multipleDates: newMultipleObject,
          type: "multiple",
        });
        return;
      }
      const newMultipleObject = [...multipleObject(), selectedDay];
      setMultipleObject(newMultipleObject);
      onChange({
        multipleDates: newMultipleObject,
        type: "multiple",
      });
      props.shouldCloseOnSelect && props.close?.();
    }

    if (!nextMonth) {
      setMonth(newMonth);
      props.setMonth?.(newMonth);

      setYear(newYear);
      props.setYear?.(newYear);
    }
    setRender((n) => n + 1);
  };

  const setMonthAndYear = (newMonth: number, newYear?: number) => {
    setMonth(newMonth);
    props.setMonth?.(newMonth);
    props.onMonthChange?.(newMonth);

    if (newYear) {
      setYear(newYear);
      props.setYear?.(newYear);
      props.onYearChange?.(newYear);
    }

    const changeData = getOnChangeSingleData({
      startDay: startDay(),
      month: newMonth,
      year: newYear,
      type: props.type,
    });
    changeData ? props.onValueChange?.(changeData) : null;
  };

  const goTo = (date: DateObjectUnits) => {
    if (date.month === undefined || date.year === undefined) return;
    setMonth(date.month);
    props.setMonth?.(date.month);
    setYear(date.year);
    props.setYear?.(date.year);
    setRender((n) => n + 1);
  };

  /** Apply a value (presets, `select*` helpers of custom JSX). */
  const selectValue = (value: DatePresetValue) => {
    setMounted(true);
    if (props.type === "single" && value.date) {
      setStartDay(value.date);
      onChange({ selectedDate: value.date, type: "single" });
      goTo(value.date);
      props.shouldCloseOnSelect && props.close?.();
    }
    if (props.type === "range" && value.start) {
      setStartDay(value.start);
      setEndDay(value.end);
      setHoverRangeValue(value.end ? {} : { start: value.start });
      onChange({ startDate: value.start, endDate: value.end, type: "range" });
      goTo(value.start);
      value.end && props.shouldCloseOnSelect && props.close?.();
    }
    if (props.type === "multiple" && value.dates) {
      setMultipleObject(value.dates);
      onChange({ multipleDates: value.dates, type: "multiple" });
      const last = value.dates.at(-1);
      last && goTo(last);
    }
  };
  const selectDate = (date: DateObjectUnits) => selectValue({ date });
  const selectRange = (start: DateObjectUnits, end?: DateObjectUnits) =>
    selectValue({ start, end });
  const selectDates = (dates: DateObjectUnits[]) => selectValue({ dates });

  const handleNextMonth = () => {
    if (activeMonth() === 11) {
      const newMonth = 0;
      const newYear = activeYear() + 1;
      setMonthAndYear(newMonth, newYear);
      return;
    }
    const newMonth = activeMonth() + 1;
    setMonthAndYear(newMonth);
    setRender((n) => n + 1);
  };

  const handlePrevMonth = () => {
    if (activeMonth() === 0) {
      const newMonth = 11;
      const newYear = activeYear() - 1;
      setMonthAndYear(newMonth, newYear);
      return;
    }
    const newMonth = activeMonth() - 1;
    setMonthAndYear(newMonth);
    setRender((n) => n + 1);
  };

  // --- monthYearSelectorMode="combined" ---------------------------------
  const isCombined = () => props.monthYearSelectorMode === "combined";
  const VIEWS: CalendarView[] = ["day", "month", "year"];
  const minView = () => (isCombined() ? props.minView || "day" : "day");
  const maxView = () => props.maxView || "year";
  // Writable derived: starts at minView, changed by the header button.
  const [view, setView] = createSignal<CalendarView>(() => minView());
  const activeMonth = () => (props.month || month)();
  const activeYear = () => (props.year || year)();
  // Year browsed in the month/year views; committed when a month is picked.
  const [viewYear, setViewYear] = createSignal<number>(() => activeYear());
  const yearGridCount = () => props.yearGridCount || DEFAULT_YEAR_GRID_COUNT;
  const monthsShown = () =>
    Math.max(1, props.numberOfMonths ?? (props.twoMonthsDisplay ? 2 : 1));
  const minYear = () => props.minDate?.year ?? props.yearRange?.start;
  const maxYear = () => props.maxDate?.year ?? props.yearRange?.end;

  // Like solid-ui (Ark UI v4): every view shows the focused month and year
  // ("June 2010"); in the month/year views the year is the browsed year.
  const viewTriggerLabel = () =>
    formatMonthYearLabel(
      view() === "day" ? activeYear() : viewYear(),
      activeMonth(),
      props.locale || "en-US",
      view() === "day" ? monthsShown() : 1,
      props.viewTriggerFormat,
    );

  // The month/year grid takes the width the calendar had when it opened, so
  // the picker doesn't change size (like the full-size selector, which covers
  // the days). Only the calendar is measured (default or calendarJSX), not
  // presets or side slots next to it. Not the height: a shorter grid (e.g. 12 years) leaves no space below.
  let bodyEl: HTMLDivElement | undefined;
  const [viewWidth, setViewWidth] = createSignal<number | undefined>(undefined);

  const handleViewTriggerClick = () => {
    const next = VIEWS[VIEWS.indexOf(view()) + 1];
    if (!next || VIEWS.indexOf(next) > VIEWS.indexOf(maxView())) return;
    if (view() === "day") setViewYear(activeYear());
    if (bodyEl && !viewWidth()) {
      // The body holds [left slot] [presets] calendar-or-grid [right slot]:
      // the calendar (default, custom calendarJSX or the current grid) comes
      // after the left slot and presets, when they are shown.
      const index =
        (calendarLeftAreaJSX() && !props.showSelectorTwo?.() ? 1 : 0) +
        (props.presets?.length && !props.showSelectorTwo?.() ? 1 : 0);
      const width = bodyEl.children[index]?.getBoundingClientRect().width;
      if (width) setViewWidth(width);
    }
    setView(next);
  };

  const handleNext = () => {
    if (!isCombined() || view() === "day") return handleNextMonth();
    setViewYear((y) => y + (view() === "year" ? getYearGridStep(yearGridCount()) : 1));
  };

  const handlePrev = () => {
    if (!isCombined() || view() === "day") return handlePrevMonth();
    setViewYear((y) => y - (view() === "year" ? getYearGridStep(yearGridCount()) : 1));
  };

  const viewPrevDisabled = () => {
    const min = minYear();
    if (min === undefined) return false;
    return view() === "year"
      ? getYearGridStart(viewYear(), yearGridCount()) - 1 < min
      : viewYear() - 1 < min;
  };

  const viewNextDisabled = () => {
    const max = maxYear();
    if (max === undefined) return false;
    return view() === "year"
      ? getYearGridStart(viewYear(), yearGridCount()) + yearGridCount() > max
      : viewYear() + 1 > max;
  };

  const daysInMonth = (year: number, month: number) => {
    const date = new Date(2000, month + 1, 0);
    date.setFullYear(year, month + 1, 0);
    return date.getDate();
  };

  /**
   * A month or year was picked as the lowest view. Single: its first day.
   * Range: the first pick starts the range, the second ends it (from the first
   * day of the earlier period to the last day of the later one). Multiple:
   * toggles the period's first day.
   */
  const selectPeriod = (first: DateObjectUnits, last: DateObjectUnits) => {
    if (props.type === "multiple") {
      const dates = multipleObject();
      const picked = dates.some((date) => compareObjectDate(date, first));
      selectValue({
        dates: picked
          ? dates.filter((date) => !compareObjectDate(date, first))
          : [...dates, first],
      });
      return;
    }
    if (props.type === "range") {
      const start = startDay();
      if (!start || endDay()) {
        selectValue({ start: first });
        return;
      }
      const startsFirst =
        convertDateObjectToDate(first) >= convertDateObjectToDate(start);
      // The end of the period that starts at `start`, derived from the saved
      // start so an unfinished range survives closing and reopening.
      const startPeriodEnd: DateObjectUnits =
        minView() === "year"
          ? { year: start.year, month: 11, day: 31 }
          : {
              year: start.year,
              month: start.month,
              day: daysInMonth(start.year!, start.month!),
            };
      selectValue(
        startsFirst
          ? { start, end: last }
          : { start: first, end: startPeriodEnd },
      );
      return;
    }
    selectValue({ date: first });
  };

  const handleViewMonthSelect = (newMonth: number) => {
    const newYear = viewYear();
    if (minView() === "month") {
      // Month is the lowest view: picking a month selects that month.
      selectPeriod(
        { year: newYear, month: newMonth, day: 1 },
        { year: newYear, month: newMonth, day: daysInMonth(newYear, newMonth) },
      );
      return;
    }
    setMonthAndYear(newMonth, newYear !== activeYear() ? newYear : undefined);
    setViewWidth(undefined);
    setView("day");
    setRender((n) => n + 1);
  };

  const handleViewYearSelect = (newYear: number) => {
    setViewYear(newYear);
    if (minView() === "year") {
      selectPeriod(
        { year: newYear, month: 0, day: 1 },
        { year: newYear, month: 11, day: 31 },
      );
      return;
    }
    setView("month");
  };

  const onHoverDay = (
    day: MonthDaysObject<number>,
    month: Accessor<number>,
    year: Accessor<number>,
  ) => {
    if (props.disableRangeHoverEffect) return;
    if (props.type !== "range") return;
    if (!hoverRangeValue()?.start) return;
    const { end, start } = handleDateRange({
      day,
      month,
      year,
      endDay: hoverRangeValue()?.end,
      startDay: startDay(),
      disabledDays: props.disabledDays,
      hover: true,
      enabledDays: props.enabledDays,
    });

    setHoverRangeValue({
      start,
      end,
    });
  };

  const onHoverDayEnd = () => {
    if (props.disableRangeHoverEffect) return;
    if (props.type !== "range") return;
    if (!hoverRangeValue()?.start) return;
    if (startDay() && endDay()) return;
    setHoverRangeValue({
      start: startDay(),
      end: undefined,
    });
  };

  // Render Custom JSX
  const renderCustomJSX = (renderJSX?: PickerRenderJSX) => {
    if (!renderJSX) return undefined;
    if (typeof renderJSX === "function") {
      const [ref, setRef] = createSignal<HTMLDivElement>();

      createEffect(ref, (el) => {
        if (!el) return;
        props.setAllowedComponents?.((prev) => {
          return [...prev, el];
        });
      });

      // Run the user's render function like a component body (untracked), so
      // signals it reads don't re-create its JSX.
      const content = untrack(() => renderJSX({
        month,
        setMonth,
        handleNextMonth,
        handlePrevMonth,
        year,
        setYear,
        setRefToAllowOutsideClick: setRef,
        handleDayClick,
        multipleDates: multipleObject,
        endDate: endDay,
        selectedDate: startDay,
        close: props.close as any,
        selectDate,
        selectRange,
        selectDates,
      }));
      return <div data-type="custom-jsx">{content}</div>;
    }
    return <div data-type="custom-jsx">{renderJSX}</div>;
  };

  const monthSelectorJSX = createMemo(() =>
    renderCustomJSX(props.monthSelectorJSX),
  );
  const yearSelectorJSX = createMemo(() =>
    renderCustomJSX(props.yearSelectorJSX),
  );
  const calendarTopAreaJSX = createMemo(() =>
    renderCustomJSX(props.calendarTopAreaJSX),
  );
  const calendarLeftAreaJSX = createMemo(() =>
    renderCustomJSX(props.calendarLeftAreaJSX),
  );
  const calendarRightAreaJSX = createMemo(() =>
    renderCustomJSX(props.calendarRightAreaJSX),
  );
  const calendarBottomAreaJSX = createMemo(() =>
    renderCustomJSX(props.calendarBottomAreaJSX),
  );
  const calendarJSX = createMemo(() => renderCustomJSX(props.calendarJSX));
  const nextButtonAreaJSX = createMemo(() =>
    renderCustomJSX(props.afterNextButtonAreaJSX),
  );
  const prevButtonAreaJSX = createMemo(() =>
    renderCustomJSX(props.beforePrevButtonAreaJSX),
  );
  const weekDaysJSX = createMemo(() => renderCustomJSX(props.weekDaysJSX));
  const calendarAboveTopAreaJSX = createMemo(() =>
    renderCustomJSX(props.calendarAboveTopAreaJSX),
  );

  return (
    <Show
      when={!invalidWeekStartDay()}
      fallback={
        <p class="rn-text-red-500 rn-bg-red-300 rn-p-1">
          {t().invalidWeekStartDay}
        </p>
      }
    >
    <div
      class={cn(
        `date-picker-wrapper 
          rn-relative 
          rn-rounded-[var(--rn-dp-radius)] 
          rn-border-t 
          rn-border-solid
          rn-border-dp-border
          rn-bg-dp-surface
          rn-pb-[0.5rem] 
          rn-pt-[0.625rem] 
          dark:rn-border-dp-border
          dark:rn-bg-dp-surface
          `,
        {
          "rn-w-max": !calendarLeftAreaJSX() && !calendarRightAreaJSX(),
          "rn-shadow-lg": !props.showSelectorTwo?.(),
        },
        props.datePickerWrapperClass,
      )}
      data-type={"date-picker-wrapper"}
      ref={props.setRef}
      style={{
        ...(props.backgroundColor && {
          "background-color": props.backgroundColor,
        }),
        // Scoped to this picker (used by the range tip pseudo-elements).
        ...(props.secondaryColor && {
          "--date-picker-before-bg": props.secondaryColor,
        }),
        ...(props.secondaryTextColor && {
          "--date-picker-before-color": props.secondaryTextColor,
        }),
      }}
      data-rn-color-scheme={colorScheme()}
      data-scope={"date-picker"}
      data-part={"content"}
      role={"application"}
      aria-label={t().calendar}
      aria-roledescription={"date-picker"}
    >
      <Show when={props.showSelectorTwo?.()}>
        <SelectorTwo
          {...props.selectorTwoProps?.()}
          // Never close the picker from the embedded selector (matches 1.x,
          // where the `close` leaked through selectorTwoProps was never called).
          close={undefined}
          fitParent
          monthSelectorTopLabel={props.monthSelectorTopLabel}
          setShowSelectorTwo={props.setShowSelectorTwo}
          setSelectorTwoProps={props.setSelectorTwoProps}
        />
      </Show>

      <Show when={!props.hideTopArea} keyed>
        {calendarAboveTopAreaJSX()}
        {calendarTopAreaJSX() || (
          <DatePickerTop
            {...{ ...props, onChange: undefined }}
            setYear={props.setYear || setYear}
            setMonth={props.setMonth || setMonth}
            month={props.month || month}
            year={props.year || year}
            render={render}
            handleNextMonth={handleNext}
            handlePrevMonth={handlePrev}
            monthYearSelectorMode={props.monthYearSelectorMode}
            headerLayout={props.headerLayout}
            translations={t()}
            calendarView={view()}
            viewTriggerLabel={viewTriggerLabel()}
            onViewTriggerClick={handleViewTriggerClick}
            viewPrevDisabled={
              isCombined() && view() !== "day" ? viewPrevDisabled() : undefined
            }
            viewNextDisabled={
              isCombined() && view() !== "day" ? viewNextDisabled() : undefined
            }
            monthSelectorJSX={monthSelectorJSX()}
            yearSelectorJSX={yearSelectorJSX()}
            zIndex={props.zIndex}
            setAllowedComponents={props.setAllowedComponents}
            monthSelectorFormat={props.monthSelectorFormat}
            monthYearSelectorFlexDirection={
              props.monthYearSelectorFlexDirection
            }
            onChange={props.onValueChange}
            startDay={startDay()}
            setStartDay={setStartDay}
            yearRange={props.yearRange}
            locale={props.locale}
            nextIcon={props.nextIcon}
            prevIcon={props.prevIcon}
            removeNavButtons={props.removeNavButtons}
            nextButtonAreaJSX={nextButtonAreaJSX()}
            prevButtonAreaJSX={prevButtonAreaJSX()}
            primaryColor={props.primaryColor}
            primaryTextColor={props.primaryTextColor}
            secondaryColor={props.secondaryColor}
            secondaryTextColor={props.secondaryTextColor}
            setShowSelectorTwo={props.setShowSelectorTwo}
            setSelectorTwoProps={props.setSelectorTwoProps}
            showSelectorTwo={props.showSelectorTwo}
          />
        )}
      </Show>

      <div
        ref={bodyEl}
        class={cn(
          "date-picker-body rn-flex rn-justify-center",
          props.datePickerBodyAreaClass,
        )}
      >
        <Show when={calendarLeftAreaJSX() && !props.showSelectorTwo?.()} keyed>
          {calendarLeftAreaJSX()}
        </Show>

        <Show when={props.presets?.length && !props.showSelectorTwo?.()}>
          <div
            class={cn(
              "date-picker-presets rn-flex rn-flex-col rn-gap-y-1 rn-px-2",
              props.presetsClass,
            )}
            data-type={"date-picker-presets"}
            role={"group"}
            aria-label={t().presets}
          >
            <For each={props.presets}>
              {(preset) => (
                <Button
                  setHeight
                  class={cn(
                    "date-picker-preset-btn rn-h-8 rn-whitespace-nowrap rn-px-2 rn-text-start rn-text-sm rn-text-dp-text dark:rn-text-dp-text",
                    props.presetBtnClass,
                  )}
                  data-type={"date-picker-preset"}
                  noButtonAnimation={props.noButtonAnimation}
                  onClick={() =>
                    selectValue(
                      typeof preset.value === "function"
                        ? preset.value()
                        : preset.value,
                    )
                  }
                >
                  {preset.label}
                </Button>
              )}
            </For>
          </div>
        </Show>

        <Show when={!props.hideCalendar && isCombined() && view() !== "day"}>
          <MonthYearViewGrid
            view={view() === "year" ? "year" : "month"}
            viewYear={viewYear}
            selectedDates={
              props.type === "multiple"
                ? multipleObject()
                : ([startDay(), endDay()].filter(Boolean) as DateObjectUnits[])
            }
            selectedRange={props.type === "range"}
            locale={props.locale}
            minDate={props.minDate}
            maxDate={props.maxDate}
            enabledDays={props.enabledDays}
            yearRange={props.yearRange}
            primaryColor={props.primaryColor}
            primaryTextColor={props.primaryTextColor}
            textColor={props.textColor}
            monthYearSelectorWrapperClass={props.monthYearSelectorWrapperClass}
            monthYearOptionBtnClass={props.monthYearOptionBtnClass}
            monthYearOptionBtnActiveClass={props.monthYearOptionBtnActiveClass}
            noButtonAnimation={props.noButtonAnimation}
            monthFormat={props.monthSelectorFormat}
            yearCount={yearGridCount()}
            columns={
              (view() === "year" ? props.yearGridColumns : props.monthGridColumns) ??
              props.monthYearGridColumns
            }
            width={viewWidth()}
            onSelectMonth={handleViewMonthSelect}
            onSelectYear={handleViewYearSelect}
          />
        </Show>

        <Show
          when={!props.hideCalendar && !(isCombined() && view() !== "day")}
          keyed
        >
          {calendarJSX() || (
            <CalendarArea
              {...props}
              year={props.year || year}
              month={props.month || month}
              endDay={endDay}
              startDay={startDay}
              handleDayClick={handleDayClick}
              multipleObject={multipleObject}
              weekDaysJSX={weekDaysJSX()}
              onHoverDay={onHoverDay}
              hoverRangeValue={hoverRangeValue}
              onHoverDayEnd={onHoverDayEnd}
              showSelectorTwo={props.showSelectorTwo}
              translations={t()}
              onNavigateMonth={(direction) =>
                direction < 0 ? handlePrevMonth() : handleNextMonth()
              }
            />
          )}
        </Show>

        <Show when={calendarRightAreaJSX() && !props.showSelectorTwo?.()} keyed>
          {calendarRightAreaJSX()}
        </Show>
      </div>
      <Show when={calendarBottomAreaJSX() && !props.showSelectorTwo?.()} keyed>
        {calendarBottomAreaJSX()}
      </Show>
    </div>
    </Show>
  );
};
