import { memo, useCallback, useEffect, useRef } from "react";
import { useIsomorphicLayoutEffect } from "../../hooks/useIsomorphicLayoutEffect";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  TimeClassName,
  TimeHourCycle,
  TimeMeridiem,
  TimePickerTranslations,
  TimeView,
  Locale,
} from "../../interface/general";
import { Button } from "../Button";
import { boolAttr, cn, from24Hour, to24Hour } from "../../utils";

interface TimeColumnsProps extends TimeClassName {
  allowedView: TimeView[];
  hourCycle?: TimeHourCycle;
  minuteStep?: number;
  secondStep?: number;
  meridiem: TimeMeridiem;
  setMeridiem: (meridiem: TimeMeridiem) => void;
  /** AM/PM picked on its own; ignored when the resulting time isn't allowed. */
  changeMeridiem: (meridiem: TimeMeridiem) => void;
  selectedHour: number | undefined;
  selectedMinute: number | undefined;
  selectedSeconds: number | undefined;
  setSelectedHour: (value: number | undefined) => void;
  setSelectedMinute: (value: number | undefined) => void;
  setSelectedSeconds: (value: number | undefined) => void;
  isDisabled: (view: TimeView, value: number) => boolean;
  /** A value of `view` was picked. */
  onPick: (view: TimeView) => void;
  t: TimePickerTranslations;
  locale?: Locale;
  clockSize?: number;
  noButtonAnimation?: boolean;
}

type ColumnKey = TimeView | "meridiem";

// One formatter per locale and digit count: every option's label is rebuilt
// on each render, and creating an Intl.NumberFormat is slow.
const formatters = new Map<string, Intl.NumberFormat>();
const numberFormat = (locale: Locale | undefined, digits: number) => {
  const key = `${String(locale || "en-US")}|${digits}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale || "en-US", {
      minimumIntegerDigits: digits,
      useGrouping: false,
    });
    formatters.set(key, formatter);
  }
  return formatter;
};

const range = (count: number, step = 1) =>
  Array.from({ length: Math.ceil(count / step) }, (_, i) => i * step);

interface TimeColumnOptionProps {
  column: ColumnKey;
  value: number;
  label: string;
  selected: boolean;
  disabled: boolean;
  tabStop: boolean;
  noButtonAnimation?: boolean;
  timeColumnOptionClass?: string;
  timeColumnOptionActiveClass?: string;
  onPick: (column: ColumnKey, value: number) => void;
}

// Memoised with primitive props and a stable onPick, so a pick re-renders
// only the options whose state changed.
const TimeColumnOption = memo(function TimeColumnOption(
  props: TimeColumnOptionProps,
) {
  return (
    <Button
      setHeight
      className={cn(
        "time-picker-column-option rn-h-8 rn-min-h-8 rn-w-10 rn-flex-shrink-0 rn-rounded-md rn-text-[0.875rem]",
        props.selected
          ? "rn-bg-tp-hand rn-text-tp-hand-text hover:rn-bg-tp-hand dark:rn-bg-tp-hand dark:rn-text-tp-hand-text dark:hover:rn-bg-tp-hand"
          : "rn-text-[color:var(--rn-tp-text,inherit)] dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]",
        props.disabled && "rn-opacity-40",
        props.timeColumnOptionClass,
        props.selected && props.timeColumnOptionActiveClass,
      )}
      selected={props.selected}
      role={"option"}
      aria-selected={boolAttr(props.selected)}
      data-selected={boolAttr(props.selected)}
      data-value={
        props.column === "meridiem"
          ? props.value === 0
            ? "AM"
            : "PM"
          : props.value
      }
      disabled={props.disabled}
      tabIndex={props.tabStop ? 0 : -1}
      noButtonAnimation={props.noButtonAnimation}
      onClick={() => props.onPick(props.column, props.value)}
    >
      {props.label}
    </Button>
  );
});

/** Scrollable columns: hours, minutes, seconds and AM/PM. */
export const TimeColumns = (props: TimeColumnsProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const is24 = props.hourCycle === 24;
  const format = (value: number, digits: number) =>
    numberFormat(props.locale, digits).format(value);

  const hourValues = () =>
    is24 ? range(24) : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  const columns = (): ColumnKey[] => {
    const list: ColumnKey[] = props.allowedView.filter((v) =>
      ["hour", "minute", "second"].includes(v),
    );
    list.sort(
      (a, b) =>
        ["hour", "minute", "second"].indexOf(a) -
        ["hour", "minute", "second"].indexOf(b),
    );
    if (!is24 && props.allowedView.includes("hour")) list.push("meridiem");
    return list;
  };

  const values = (column: ColumnKey): number[] => {
    if (column === "hour") return hourValues();
    if (column === "minute") return range(60, props.minuteStep || 1);
    if (column === "second") return range(60, props.secondStep || 1);
    return [0, 1];
  };

  const isSelected = (column: ColumnKey, value: number) => {
    if (column === "hour") {
      if (is24) return to24Hour(props.selectedHour, props.meridiem) === value;
      const hour = props.selectedHour;
      return (hour === 0 ? 12 : hour) === value;
    }
    if (column === "minute") return props.selectedMinute === value;
    if (column === "second") return props.selectedSeconds === value;
    return (value === 0 ? "AM" : "PM") === props.meridiem;
  };

  const label = (column: ColumnKey, value: number) => {
    if (column === "meridiem") return value === 0 ? props.t.am : props.t.pm;
    if (column === "hour") return format(value, is24 ? 2 : 1);
    return format(value, 2);
  };

  const columnLabel = (column: ColumnKey) =>
    column === "hour"
      ? props.t.hourLabel
      : column === "minute"
        ? props.t.minuteLabel
        : column === "second"
          ? props.t.secondLabel
          : "";

  // The tab stop of a column with nothing selected: its first enabled option.
  const firstEnabled = (column: ColumnKey) =>
    values(column).find(
      (value) => column === "meridiem" || !props.isDisabled(column, value),
    );

  // `pick` stays the same function (the memoised options don't re-render
  // because of it) and reads the latest props from here.
  const latest = useRef(props);
  useIsomorphicLayoutEffect(() => {
    latest.current = props;
  });

  const pick = useCallback((column: ColumnKey, value: number) => {
    const current = latest.current;
    if (column === "meridiem") {
      current.changeMeridiem(value === 0 ? "AM" : "PM");
      return;
    }
    if (current.isDisabled(column, value)) return;
    if (column === "hour") {
      if (current.hourCycle === 24) {
        const { hour, meridiem } = from24Hour(value);
        current.setSelectedHour(hour);
        current.setMeridiem(meridiem);
      } else {
        current.setSelectedHour(value);
      }
    }
    if (column === "minute") current.setSelectedMinute(value);
    if (column === "second") current.setSelectedSeconds(value);
    current.onPick(column);
  }, []);

  // Arrow keys move focus within a column.
  const handleKeyDown = (e: ReactKeyboardEvent) => {
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    const button = (e.target as HTMLElement).closest("button");
    const column = button?.closest("[data-time-column]");
    if (!button || !column) return;
    const buttons = [
      ...column.querySelectorAll<HTMLButtonElement>("button:not([disabled])"),
    ];
    const index = buttons.indexOf(button as HTMLButtonElement);
    const next =
      e.key === "Home"
        ? buttons[0]
        : e.key === "End"
          ? buttons[buttons.length - 1]
          : buttons[index + (e.key === "ArrowUp" ? -1 : 1)];
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };

  // Scroll each column so its selected option is centred, a frame after
  // mounting (as in Solid, where the initial selection lands on settle).
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      wrapperRef.current
        ?.querySelectorAll<HTMLElement>("[data-time-column]")
        .forEach((column) => {
          const selected = column.querySelector<HTMLElement>(
            '[data-selected="true"]',
          );
          if (!selected) return;
          const columnRect = column.getBoundingClientRect();
          const selectedRect = selected.getBoundingClientRect();
          column.scrollTop +=
            selectedRect.top -
            columnRect.top -
            column.clientHeight / 2 +
            selectedRect.height / 2;
        });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={cn("time-picker-columns rn-flex rn-gap-x-1", props.timeColumnsClass)}
      data-type={"time-picker-columns"}
      onKeyDown={handleKeyDown}
    >
      {columns().map((column) => {
        const columnValues = values(column);
        const hasSelection = columnValues.some((v) => isSelected(column, v));
        const tabStopValue = firstEnabled(column);
        return (
          <div key={column} className={"rn-flex rn-flex-col rn-items-center"}>
            <div
              className={cn(
                "time-picker-column-label rn-mb-1 rn-h-5 rn-text-[0.75rem] rn-font-medium rn-text-[color:var(--rn-tp-text,inherit)] dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]",
                props.timeColumnLabelClass,
              )}
              data-type={"time-picker-column-label"}
            >
              {columnLabel(column)}
            </div>
            <div
              className={cn(
                "time-picker-column rn-flex rn-flex-col rn-gap-y-1 rn-overflow-y-auto rn-px-1",
                props.timeColumnClass,
              )}
              style={{ height: `${props.clockSize || 237}px` }}
              data-time-column={column}
              role={"listbox"}
              aria-label={columnLabel(column) || props.t.am + "/" + props.t.pm}
            >
              {columnValues.map((value) => {
                const selected = isSelected(column, value);
                return (
                  <TimeColumnOption
                    key={value}
                    column={column}
                    value={value}
                    label={label(column, value)}
                    selected={selected}
                    disabled={
                      column !== "meridiem" && props.isDisabled(column, value)
                    }
                    tabStop={
                      selected || (value === tabStopValue && !hasSelection)
                    }
                    noButtonAnimation={props.noButtonAnimation}
                    timeColumnOptionClass={props.timeColumnOptionClass}
                    timeColumnOptionActiveClass={props.timeColumnOptionActiveClass}
                    onPick={pick}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TimeColumns;
