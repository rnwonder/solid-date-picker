import { Accessor, For, Setter, onSettled } from "solid-js";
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
  meridiem: Accessor<TimeMeridiem>;
  setMeridiem: Setter<TimeMeridiem>;
  /** AM/PM picked on its own; ignored when the resulting time isn't allowed. */
  changeMeridiem: (meridiem: TimeMeridiem) => void;
  selectedHour: Accessor<number | undefined>;
  selectedMinute: Accessor<number | undefined>;
  selectedSeconds: Accessor<number | undefined>;
  setSelectedHour: Setter<number | undefined>;
  setSelectedMinute: Setter<number | undefined>;
  setSelectedSeconds: Setter<number | undefined>;
  isDisabled: (view: TimeView, value: number) => boolean;
  /** A value of `view` was picked. */
  onPick: (view: TimeView) => void;
  t: Accessor<TimePickerTranslations>;
  locale?: Locale;
  clockSize?: number;
  noButtonAnimation?: boolean;
}

type ColumnKey = TimeView | "meridiem";

const range = (count: number, step = 1) =>
  Array.from({ length: Math.ceil(count / step) }, (_, i) => i * step);

/** Scrollable columns: hours, minutes, seconds and AM/PM. */
export const TimeColumns = (props: TimeColumnsProps) => {
  let wrapperRef: HTMLDivElement | undefined;
  const is24 = () => props.hourCycle === 24;
  const format = (value: number, digits: number) =>
    new Intl.NumberFormat(props.locale || "en-US", {
      minimumIntegerDigits: digits,
      useGrouping: false,
    }).format(value);

  const hourValues = () =>
    is24() ? range(24) : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  const columns = (): ColumnKey[] => {
    const list: ColumnKey[] = props.allowedView.filter((v) =>
      ["hour", "minute", "second"].includes(v),
    );
    list.sort(
      (a, b) =>
        ["hour", "minute", "second"].indexOf(a) -
        ["hour", "minute", "second"].indexOf(b),
    );
    if (!is24() && props.allowedView.includes("hour")) list.push("meridiem");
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
      if (is24()) return to24Hour(props.selectedHour(), props.meridiem()) === value;
      const hour = props.selectedHour();
      return (hour === 0 ? 12 : hour) === value;
    }
    if (column === "minute") return props.selectedMinute() === value;
    if (column === "second") return props.selectedSeconds() === value;
    return (value === 0 ? "AM" : "PM") === props.meridiem();
  };

  const label = (column: ColumnKey, value: number) => {
    if (column === "meridiem") return value === 0 ? props.t().am : props.t().pm;
    if (column === "hour") return format(value, is24() ? 2 : 1);
    return format(value, 2);
  };

  const columnLabel = (column: ColumnKey) =>
    column === "hour"
      ? props.t().hourLabel
      : column === "minute"
        ? props.t().minuteLabel
        : column === "second"
          ? props.t().secondLabel
          : "";

  // The tab stop of a column with nothing selected: its first enabled option.
  const firstEnabled = (column: ColumnKey) =>
    values(column).find(
      (value) => column === "meridiem" || !props.isDisabled(column, value),
    );

  const pick = (column: ColumnKey, value: number) => {
    if (column === "meridiem") {
      props.changeMeridiem(value === 0 ? "AM" : "PM");
      return;
    }
    if (props.isDisabled(column, value)) return;
    if (column === "hour") {
      if (is24()) {
        const { hour, meridiem } = from24Hour(value);
        props.setSelectedHour(hour);
        props.setMeridiem(meridiem);
      } else {
        props.setSelectedHour(value);
      }
    }
    if (column === "minute") props.setSelectedMinute(value);
    if (column === "second") props.setSelectedSeconds(value);
    props.onPick(column);
  };

  // Arrow keys move focus within a column.
  const handleKeyDown = (e: KeyboardEvent) => {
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

  // Scroll each column so its selected option is centred. The initial
  // selection is set when the parent settles, so wait a frame.
  onSettled(() => {
    const frame = requestAnimationFrame(() => {
      wrapperRef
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
  });

  return (
    <div
      ref={wrapperRef}
      class={cn("time-picker-columns rn-flex rn-gap-x-1", props.timeColumnsClass)}
      data-type={"time-picker-columns"}
      onKeyDown={handleKeyDown}
    >
      <For each={columns()}>
        {(column) => (
          <div class={"rn-flex rn-flex-col rn-items-center"}>
            <div
              class={cn(
                "time-picker-column-label rn-mb-1 rn-h-5 rn-text-[0.75rem] rn-font-medium rn-text-[color:var(--rn-tp-text,inherit)] dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]",
                props.timeColumnLabelClass,
              )}
              data-type={"time-picker-column-label"}
            >
              {columnLabel(column)}
            </div>
            <div
              class={cn(
                "time-picker-column rn-flex rn-flex-col rn-gap-y-1 rn-overflow-y-auto rn-px-1",
                props.timeColumnClass,
              )}
              style={{ height: `${props.clockSize || 237}px` }}
              data-time-column={column}
              role={"listbox"}
              aria-label={columnLabel(column) || props.t().am + "/" + props.t().pm}
            >
              <For each={values(column)}>
                {(value, index) => (
                  <Button
                    setHeight
                    class={cn(
                      "time-picker-column-option rn-h-8 rn-min-h-8 rn-w-10 rn-flex-shrink-0 rn-rounded-md rn-text-[0.875rem]",
                      isSelected(column, value)
                        ? "rn-bg-tp-hand rn-text-tp-hand-text hover:rn-bg-tp-hand dark:rn-bg-tp-hand dark:rn-text-tp-hand-text dark:hover:rn-bg-tp-hand"
                        : "rn-text-[color:var(--rn-tp-text,inherit)] dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]",
                      column !== "meridiem" &&
                        props.isDisabled(column, value) &&
                        "rn-opacity-40",
                      props.timeColumnOptionClass,
                      isSelected(column, value) && props.timeColumnOptionActiveClass,
                    )}
                    selected={isSelected(column, value)}
                    role={"option"}
                    aria-selected={boolAttr(isSelected(column, value))}
                    data-selected={boolAttr(isSelected(column, value))}
                    data-value={column === "meridiem" ? (value === 0 ? "AM" : "PM") : value}
                    disabled={column !== "meridiem" && props.isDisabled(column, value)}
                    tabindex={
                      isSelected(column, value) ||
                      (value === firstEnabled(column) &&
                        !values(column).some((v) => isSelected(column, v)))
                        ? 0
                        : -1
                    }
                    noButtonAnimation={props.noButtonAnimation}
                    onClick={() => pick(column, value)}
                  >
                    {label(column, value)}
                  </Button>
                )}
              </For>
            </div>
          </div>
        )}
      </For>
    </div>
  );
};

export default TimeColumns;
