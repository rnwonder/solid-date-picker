import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CSSProperties,
  Dispatch,
  ReactNode,
  Ref,
  SetStateAction,
} from "react";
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
import { cn, formatMonthYearLabel, resolveTranslations } from "../../utils";
import {
  MonthYearViewGrid,
  DEFAULT_YEAR_GRID_COUNT,
  getYearGridStart,
  getYearGridStep,
} from "../MonthYearViewGrid";
import { Button } from "../Button";
import SelectorTwo from "../SelectorTwo";
import { SelectorProps } from "../Selector";
import { createGridStore } from "../../store/gridStore";
import { useWritableDerived } from "../../hooks/useWritableDerived";

export interface DatePickerProps
  extends RnColor, Omit<RnClassName, "inputClass" | "inputWrapperClass"> {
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

  ref?: Ref<HTMLDivElement>;
  setRef?: (value: HTMLDivElement | null) => void;
  value?: PickerAloneValue;
  setAllowedComponents?: Dispatch<SetStateAction<HTMLElement[]>>;

  month?: number;
  setMonth?: (value: number) => void;
  year?: number;
  setYear?: (value: number) => void;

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
  nextIcon?: ReactNode;
  prevIcon?: ReactNode;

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

  showSelectorTwo?: boolean;
  setShowSelectorTwo?: (value: boolean) => void;
  setSelectorTwoProps?: (value: SelectorProps) => void;
  selectorTwoProps?: SelectorProps;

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
  selectorPrevIcon?: ReactNode;
  selectorNextIcon?: ReactNode;
  /** Years per row in the full-size year selector (default 4). */
  yearSelectorColumns?: number;
  /** User-facing strings (i18n / accessibility). */
  translations?: Partial<DatePickerTranslations>;
  /** Force light/dark for this picker, or follow the system ("system"). */
  colorScheme?: ColorScheme;
  /** Preset buttons shown beside the calendar ("Today", "Last 7 days"...). */
  presets?: DatePreset[];
}

const VIEWS: CalendarView[] = ["day", "month", "year"];

const toDateObject = (date: Date): DateObjectUnits => ({
  year: date.getFullYear(),
  month: date.getMonth(),
  day: date.getDate(),
});

/**
 * The month, year and selection the picker starts with, from `value`,
 * `startingMonth` and `startingYear` (what the mount effect used to set).
 */
const initialSelection = (props: DatePickerProps) => {
  const state = {
    month: props.startingMonth ?? new Date().getMonth(),
    year: props.startingYear ?? currentYear,
    startDay: undefined as DateObjectUnits | undefined,
    endDay: undefined as DateObjectUnits | undefined,
    multipleObject: [] as DateObjectUnits[],
  };
  const value = props.value;
  if (!value) return state;
  const show = (date: DateObjectUnits) => {
    state.month = date.month!;
    state.year = date.year!;
  };

  if (value.selected || value.selectedDateObject) {
    state.startDay = toDateObject(
      value.selected
        ? new Date(value.selected)
        : convertDateObjectToDate(value.selectedDateObject!),
    );
    show(state.startDay);
  }
  if (
    value.start ||
    value.end ||
    value.startDateObject ||
    value.endDateObject
  ) {
    const startDate = value.start
      ? new Date(value.start)
      : value.startDateObject?.day
        ? convertDateObjectToDate(value.startDateObject)
        : undefined;
    const endDate = value.end
      ? new Date(value.end)
      : value.endDateObject?.day
        ? convertDateObjectToDate(value.endDateObject)
        : undefined;

    if (!startDate && !endDate) return state;
    if (!startDate) {
      state.startDay = toDateObject(endDate!);
      show(state.startDay);
      return state;
    }
    state.startDay = toDateObject(startDate);
    show(state.startDay);
    if (!endDate) return state;
    state.endDay = toDateObject(endDate);
    if (props.showEndOfRange) show(state.endDay);
  }

  if (value.multipleDateObject?.length || value.multiple) {
    const multipleDateObject = value.multipleDateObject?.length
      ? value.multipleDateObject
      : value.multiple!.map((date) => convertDateToDateObject(new Date(date)));
    state.multipleObject = multipleDateObject;
    const lastDate = multipleDateObject.at(-1);
    if (lastDate?.month !== undefined) state.month = lastDate.month;
    if (lastDate?.year) state.year = lastDate.year;
  }
  return state;
};

export const DatePicker = (props: DatePickerProps) => {
  // Seeded from `value` / startingMonth / startingYear, so the server HTML
  // and the first client render already show them.
  const [initial] = useState(() => initialSelection(props));
  const [month, setMonth] = useState(initial.month);
  const [year, setYear] = useState(initial.year);
  const [startDay, setStartDay] = useState<DateObjectUnits | undefined>(
    initial.startDay,
  );
  const [endDay, setEndDay] = useState<DateObjectUnits | undefined>(
    initial.endDay,
  );
  const [multipleObject, setMultipleObject] = useState<DateObjectUnits[]>(
    initial.multipleObject,
  );
  // Bumped to remount the month/year selectors (keyed in
  // DatePickerMonthAndYearSelector) after a day click or month change.
  const [render, setRender] = useState(1);
  // Only written (as in Solid); a ref so it doesn't re-render.
  const mounted = useRef(false);
  // Hover range (range preview): kept outside React state so hovering only
  // re-renders the day cells whose range state changes. One per picker.
  const [store] = useState(createGridStore);
  const setHoverRangeValue = store.setHover;

  const t = useMemo(
    () => resolveTranslations(props.translations),
    [props.translations],
  );

  // Latest props, for callbacks that must stay the same function.
  const latestProps = useRef(props);
  useEffect(() => {
    latestProps.current = props;
  });

  // colorScheme="system": follow prefers-color-scheme.
  const [prefersDark, setPrefersDark] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setPrefersDark(media.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    media.addEventListener?.("change", listener);
    return () => media.removeEventListener?.("change", listener);
  }, []);
  const colorScheme =
    props.colorScheme === "system"
      ? prefersDark
        ? "dark"
        : "light"
      : props.colorScheme;

  const invalidWeekStartDay =
    !!props.weekStartDay && (props.weekStartDay < 0 || props.weekStartDay > 6);

  // Month/year notifications and the range hover start for the initial
  // `value` (Solid's onSettled). The state itself is seeded by
  // initialSelection.
  useEffect(() => {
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
      if (props.month === undefined) {
        props.setMonth?.(new Date().getMonth());
      }
      if (!props.year) props.setYear?.(currentYear);
      startingDate();
      return;
    }
    startingDate();
    mounted.current = true;

    if (props.value.selected || props.value.selectedDateObject) {
      const selectedDate = props.value.selected
        ? new Date(props.value.selected)
        : convertDateObjectToDate(props.value.selectedDateObject!);
      props.setMonth?.(selectedDate.getMonth());
      props.setYear?.(selectedDate.getFullYear());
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
        props.setMonth?.(endDate.getMonth());

        props.setYear?.(endDate.getFullYear());

        const startObj = {
          year: endDate.getFullYear(),
          month: endDate.getMonth(),
          day: endDate.getDate(),
        };

        setHoverRangeValue({
          start: startObj,
        });
        return;
      }

      props.setMonth?.(startDate!.getMonth());

      props.setYear?.(startDate!.getFullYear());

      const startObj = {
        year: startDate!.getFullYear(),
        month: startDate!.getMonth(),
        day: startDate!.getDate(),
      };
      setHoverRangeValue({
        start: startObj,
      });

      if (!endDate) return;
      setHoverRangeValue({
        start: undefined,
      });

      if (props.showEndOfRange) {
        props.setMonth?.(endDate.getMonth());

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
      const lastDate = multipleDateObject.at(-1);
      if (lastDate?.month !== undefined) {
        props.setMonth?.(lastDate.month);
      }
      if (lastDate?.year) {
        props.setYear?.(lastDate.year);
      }
    }
  }, []);

  const onChange = (data: DatePickerOnChange) => {
    props.handleOnChange(data);
    props?.onChange?.(data);
    props.onValueChange?.(data);
  };

  const startingDate = () => {
    if (props.startingMonth !== undefined) {
      props.setMonth?.(props.startingMonth);
    }

    if (props.startingYear !== undefined) {
      props.setYear?.(props.startingYear);
    }
  };

  const activeMonth = props.month !== undefined ? props.month : month;
  const activeYear = props.year !== undefined ? props.year : year;

  const handleDayClick = (
    day: MonthDaysObject<number>,
    month: number,
    year: number,
    nextMonth: boolean = false,
  ) => {
    if (!mounted.current) {
      mounted.current = true;
    }

    const initialMonth = Number(month);
    const newMonth = getDatePickerRefactoredMonth(initialMonth, day.month);
    const newYear = getDatePickerRefactoredYear(year, month, day.month);

    if (props.type === "range") {
      const { end, start, initial } = handleDateRange({
        day,
        month,
        year,
        endDay: endDay,
        startDay: startDay,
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
      const findDate = multipleObject.find((date) =>
        compareObjectDate(date, selectedDay),
      );
      if (findDate) {
        const newMultipleObject = multipleObject.filter(
          (date) => !compareObjectDate(date, findDate),
        );
        setMultipleObject(newMultipleObject);
        onChange({
          multipleDates: newMultipleObject,
          type: "multiple",
        });
        return;
      }
      const newMultipleObject = [...multipleObject, selectedDay];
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
      startDay: startDay,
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
    mounted.current = true;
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
    if (activeMonth === 11) {
      const newMonth = 0;
      const newYear = activeYear + 1;
      setMonthAndYear(newMonth, newYear);
      return;
    }
    const newMonth = activeMonth + 1;
    setMonthAndYear(newMonth);
    setRender((n) => n + 1);
  };

  const handlePrevMonth = () => {
    if (activeMonth === 0) {
      const newMonth = 11;
      const newYear = activeYear - 1;
      setMonthAndYear(newMonth, newYear);
      return;
    }
    const newMonth = activeMonth - 1;
    setMonthAndYear(newMonth);
    setRender((n) => n + 1);
  };

  // --- monthYearSelectorMode="combined" ---------------------------------
  const isCombined = props.monthYearSelectorMode === "combined";
  const minView = isCombined ? props.minView || "day" : "day";
  const maxView = props.maxView || "year";
  // Writable derived: starts at minView, changed by the header button.
  const [view, setView] = useWritableDerived<CalendarView>(minView);
  // Year browsed in the month/year views; committed when a month is picked.
  const [viewYear, setViewYear] = useWritableDerived<number>(activeYear);
  const yearGridCount = props.yearGridCount || DEFAULT_YEAR_GRID_COUNT;
  const monthsShown = Math.max(
    1,
    props.numberOfMonths ?? (props.twoMonthsDisplay ? 2 : 1),
  );
  const minYear = props.minDate?.year ?? props.yearRange?.start;
  const maxYear = props.maxDate?.year ?? props.yearRange?.end;

  // Like solid-ui (Ark UI v4): every view shows the focused month and year
  // ("June 2010"); in the month/year views the year is the browsed year.
  const viewTriggerLabel = formatMonthYearLabel(
    view === "day" ? activeYear : viewYear,
    activeMonth,
    props.locale || "en-US",
    view === "day" ? monthsShown : 1,
    props.viewTriggerFormat,
  );

  // The month/year grid takes the width the calendar had when it opened, so
  // the picker doesn't change size (like the full-size selector, which covers
  // the days). Only the calendar is measured (default or calendarJSX), not
  // presets or side slots next to it. Not the height: a shorter grid (e.g. 12 years) leaves no space below.
  const bodyRef = useRef<HTMLDivElement>(null);
  const [viewWidth, setViewWidth] = useState<number | undefined>(undefined);

  const handleViewTriggerClick = () => {
    const next = VIEWS[VIEWS.indexOf(view) + 1];
    if (!next || VIEWS.indexOf(next) > VIEWS.indexOf(maxView)) return;
    if (view === "day") setViewYear(activeYear);
    if (bodyRef.current && !viewWidth) {
      // The body holds [left slot] [presets] calendar-or-grid [right slot]:
      // the calendar (default, custom calendarJSX or the current grid) comes
      // after the left slot and presets, when they are shown.
      const index =
        (calendarLeftAreaJSX && !props.showSelectorTwo ? 1 : 0) +
        (props.presets?.length && !props.showSelectorTwo ? 1 : 0);
      const width = bodyRef.current.children[index]?.getBoundingClientRect().width;
      if (width) setViewWidth(width);
    }
    setView(next);
  };

  const handleNext = () => {
    if (!isCombined || view === "day") return handleNextMonth();
    setViewYear(
      (y) => y + (view === "year" ? getYearGridStep(yearGridCount) : 1),
    );
  };

  const handlePrev = () => {
    if (!isCombined || view === "day") return handlePrevMonth();
    setViewYear(
      (y) => y - (view === "year" ? getYearGridStep(yearGridCount) : 1),
    );
  };

  const viewPrevDisabled = () => {
    const min = minYear;
    if (min === undefined) return false;
    return view === "year"
      ? getYearGridStart(viewYear, yearGridCount) - 1 < min
      : viewYear - 1 < min;
  };

  const viewNextDisabled = () => {
    const max = maxYear;
    if (max === undefined) return false;
    return view === "year"
      ? getYearGridStart(viewYear, yearGridCount) + yearGridCount > max
      : viewYear + 1 > max;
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
      const dates = multipleObject;
      const picked = dates.some((date) => compareObjectDate(date, first));
      selectValue({
        dates: picked
          ? dates.filter((date) => !compareObjectDate(date, first))
          : [...dates, first],
      });
      return;
    }
    if (props.type === "range") {
      const start = startDay;
      if (!start || endDay) {
        selectValue({ start: first });
        return;
      }
      const startsFirst =
        convertDateObjectToDate(first) >= convertDateObjectToDate(start);
      // The end of the period that starts at `start`, derived from the saved
      // start so an unfinished range survives closing and reopening.
      const startPeriodEnd: DateObjectUnits =
        minView === "year"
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
    const newYear = viewYear;
    if (minView === "month") {
      // Month is the lowest view: picking a month selects that month.
      selectPeriod(
        { year: newYear, month: newMonth, day: 1 },
        { year: newYear, month: newMonth, day: daysInMonth(newYear, newMonth) },
      );
      return;
    }
    setMonthAndYear(newMonth, newYear !== activeYear ? newYear : undefined);
    setViewWidth(undefined);
    setView("day");
    setRender((n) => n + 1);
  };

  const handleViewYearSelect = (newYear: number) => {
    setViewYear(newYear);
    if (minView === "year") {
      selectPeriod(
        { year: newYear, month: 0, day: 1 },
        { year: newYear, month: 11, day: 31 },
      );
      return;
    }
    setView("month");
  };

  // Called by the day cells through CalendarDays, which always calls the
  // latest version; they only touch the hover store, never React state.
  const onHoverDay = (
    day: MonthDaysObject<number>,
    month: number,
    year: number,
  ) => {
    if (props.disableRangeHoverEffect) return;
    if (props.type !== "range") return;
    if (!store.getHover()?.start) return;
    const { end, start } = handleDateRange({
      day,
      month,
      year,
      endDay: store.getHover()?.end,
      startDay: startDay,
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
    if (!store.getHover()?.start) return;
    if (startDay && endDay) return;
    setHoverRangeValue({
      start: startDay,
      end: undefined,
    });
  };

  // Adds an element of custom JSX to the elements whose clicks don't close
  // the picker (a callback ref, so it stays the same function).
  const setRefToAllowOutsideClick = useCallback(
    (el: HTMLDivElement | null | undefined) => {
      if (!el) return;
      latestProps.current.setAllowedComponents?.((prev) => {
        return [...prev, el];
      });
    },
    [],
  );

  // Render Custom JSX
  const renderCustomJSX = (renderJSX?: PickerRenderJSX) => {
    if (!renderJSX) return undefined;
    if (typeof renderJSX === "function") {
      const content = renderJSX({
        month,
        setMonth,
        handleNextMonth,
        handlePrevMonth,
        year,
        setYear,
        setRefToAllowOutsideClick,
        handleDayClick,
        multipleDates: multipleObject,
        endDate: endDay,
        selectedDate: startDay,
        close: props.close as any,
        selectDate,
        selectRange,
        selectDates,
      });
      return <div data-type="custom-jsx">{content}</div>;
    }
    return <div data-type="custom-jsx">{renderJSX}</div>;
  };

  const monthSelectorJSX = renderCustomJSX(props.monthSelectorJSX);
  const yearSelectorJSX = renderCustomJSX(props.yearSelectorJSX);
  const calendarTopAreaJSX = renderCustomJSX(props.calendarTopAreaJSX);
  const calendarLeftAreaJSX = renderCustomJSX(props.calendarLeftAreaJSX);
  const calendarRightAreaJSX = renderCustomJSX(props.calendarRightAreaJSX);
  const calendarBottomAreaJSX = renderCustomJSX(props.calendarBottomAreaJSX);
  const calendarJSX = renderCustomJSX(props.calendarJSX);
  const nextButtonAreaJSX = renderCustomJSX(props.afterNextButtonAreaJSX);
  const prevButtonAreaJSX = renderCustomJSX(props.beforePrevButtonAreaJSX);
  const weekDaysJSX = renderCustomJSX(props.weekDaysJSX);
  const calendarAboveTopAreaJSX = renderCustomJSX(
    props.calendarAboveTopAreaJSX,
  );

  if (invalidWeekStartDay) {
    return (
      <p className="rn-text-red-500 rn-bg-red-300 rn-p-1">
        {t.invalidWeekStartDay}
      </p>
    );
  }

  // Every prop goes on to the top area and the calendar, as in Solid (`ref`
  // is React's, not theirs).
  const { ref: _ref, ...rest } = props;

  return (
    <div
      className={cn(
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
          "rn-w-max": !calendarLeftAreaJSX && !calendarRightAreaJSX,
          "rn-shadow-lg": !props.showSelectorTwo,
        },
        props.datePickerWrapperClass,
      )}
      data-type={"date-picker-wrapper"}
      ref={props.setRef}
      style={
        {
          ...(props.backgroundColor && {
            backgroundColor: props.backgroundColor,
          }),
          // Scoped to this picker (used by the range tip pseudo-elements).
          ...(props.secondaryColor && {
            "--date-picker-before-bg": props.secondaryColor,
          }),
          ...(props.secondaryTextColor && {
            "--date-picker-before-color": props.secondaryTextColor,
          }),
        } as CSSProperties
      }
      data-rn-color-scheme={colorScheme}
      data-scope={"date-picker"}
      data-part={"content"}
      role={"application"}
      aria-label={t.calendar}
      aria-roledescription={"date-picker"}
    >
      {props.showSelectorTwo && (
        <SelectorTwo
          {...props.selectorTwoProps}
          // Never close the picker from the embedded selector (matches 1.x,
          // where the `close` leaked through selectorTwoProps was never called).
          close={undefined}
          fitParent
          monthSelectorTopLabel={props.monthSelectorTopLabel}
          setShowSelectorTwo={props.setShowSelectorTwo}
          setSelectorTwoProps={props.setSelectorTwoProps}
        />
      )}

      {!props.hideTopArea && (
        <>
          {calendarAboveTopAreaJSX}
          {calendarTopAreaJSX || (
            <DatePickerTop
              {...rest}
              setYear={props.setYear || setYear}
              setMonth={props.setMonth || setMonth}
              month={activeMonth}
              year={activeYear}
              render={render}
              handleNextMonth={handleNext}
              handlePrevMonth={handlePrev}
              monthYearSelectorMode={props.monthYearSelectorMode}
              headerLayout={props.headerLayout}
              translations={t}
              calendarView={view}
              viewTriggerLabel={viewTriggerLabel}
              onViewTriggerClick={handleViewTriggerClick}
              viewPrevDisabled={
                isCombined && view !== "day" ? viewPrevDisabled() : undefined
              }
              viewNextDisabled={
                isCombined && view !== "day" ? viewNextDisabled() : undefined
              }
              monthSelectorJSX={monthSelectorJSX}
              yearSelectorJSX={yearSelectorJSX}
              zIndex={props.zIndex}
              setAllowedComponents={props.setAllowedComponents}
              monthSelectorFormat={props.monthSelectorFormat}
              monthYearSelectorFlexDirection={
                props.monthYearSelectorFlexDirection
              }
              onChange={props.onValueChange}
              startDay={startDay}
              setStartDay={setStartDay}
              yearRange={props.yearRange}
              locale={props.locale}
              nextIcon={props.nextIcon}
              prevIcon={props.prevIcon}
              removeNavButtons={props.removeNavButtons}
              nextButtonAreaJSX={nextButtonAreaJSX}
              prevButtonAreaJSX={prevButtonAreaJSX}
              primaryColor={props.primaryColor}
              primaryTextColor={props.primaryTextColor}
              secondaryColor={props.secondaryColor}
              secondaryTextColor={props.secondaryTextColor}
              setShowSelectorTwo={props.setShowSelectorTwo}
              setSelectorTwoProps={props.setSelectorTwoProps}
              showSelectorTwo={props.showSelectorTwo}
            />
          )}
        </>
      )}

      <div
        ref={bodyRef}
        className={cn(
          "date-picker-body rn-flex rn-justify-center",
          props.datePickerBodyAreaClass,
        )}
      >
        {calendarLeftAreaJSX && !props.showSelectorTwo && calendarLeftAreaJSX}

        {!!props.presets?.length && !props.showSelectorTwo && (
          <div
            className={cn(
              "date-picker-presets rn-flex rn-flex-col rn-gap-y-1 rn-px-2",
              props.presetsClass,
            )}
            data-type={"date-picker-presets"}
            role={"group"}
            aria-label={t.presets}
          >
            {props.presets.map((preset, index) => (
              <Button
                key={index}
                setHeight
                className={cn(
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
            ))}
          </div>
        )}

        {!props.hideCalendar && isCombined && view !== "day" && (
          <MonthYearViewGrid
            view={view === "year" ? "year" : "month"}
            viewYear={viewYear}
            selectedDates={
              props.type === "multiple"
                ? multipleObject
                : ([startDay, endDay].filter(Boolean) as DateObjectUnits[])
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
            yearCount={yearGridCount}
            columns={
              (view === "year" ? props.yearGridColumns : props.monthGridColumns) ??
              props.monthYearGridColumns
            }
            width={viewWidth}
            onSelectMonth={handleViewMonthSelect}
            onSelectYear={handleViewYearSelect}
          />
        )}

        {!props.hideCalendar &&
          !(isCombined && view !== "day") &&
          (calendarJSX || (
            <CalendarArea
              {...rest}
              year={activeYear}
              month={activeMonth}
              endDay={endDay}
              startDay={startDay}
              handleDayClick={handleDayClick}
              multipleObject={multipleObject}
              weekDaysJSX={weekDaysJSX}
              onHoverDay={onHoverDay}
              store={store}
              onHoverDayEnd={onHoverDayEnd}
              showSelectorTwo={props.showSelectorTwo}
              translations={t}
              onNavigateMonth={(direction) =>
                direction < 0 ? handlePrevMonth() : handleNextMonth()
              }
            />
          ))}

        {calendarRightAreaJSX && !props.showSelectorTwo && calendarRightAreaJSX}
      </div>
      {calendarBottomAreaJSX && !props.showSelectorTwo && calendarBottomAreaJSX}
    </div>
  );
};
