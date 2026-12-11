import { memo } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  ReactNode,
  TouchEvent as ReactTouchEvent,
} from "react";
import { TimeView, TimeNumberRenderProps } from "../../interface/general";
import { boolAttr, cn } from "../../utils";

// Memoised: every prop is a primitive or a function that stays the same for
// the clock's lifetime, so a selection change re-renders only the numbers
// whose selected / disabled state changed.
interface ITimeNumberProps {
  type: TimeView;
  /** Position on the ring (0 = 3 o'clock) and the ring's size. */
  index: number;
  total: number;
  radius: number;
  /** Inner ring of the 24-hour clock. */
  inner?: boolean;
  /** Value emitted when picked. */
  value: number;
  /** Visible label ("" for unlabelled minutes / seconds). */
  label: string;
  ariaLabel: string;
  dataValue: number;
  selected: boolean;
  disabled: boolean;
  renderNumber?: (props: TimeNumberRenderProps) => ReactNode;
  onClick: (type: TimeView, value?: number) => void;
  onMouseUp: () => void;
  onPointerEnter: (
    e: ReactPointerEvent<HTMLButtonElement>,
    type: TimeView,
    attr?: number,
  ) => void;
  /** Declared like Solid's TimeNumber, which doesn't attach it either. */
  onTouchEnd: (
    e: ReactTouchEvent<HTMLButtonElement>,
    type: TimeView,
    attr?: number,
  ) => void;
  onTouchStart: () => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  className?: string;
  timeAnalogNumberSelectedClass?: string;
}

// Half of the 50px centre box minus half of a 20px number.
const OFFSET = 15;

export const TimeNumber = memo(function TimeNumber(props: ITimeNumberProps) {
  const angle = (props.index / props.total) * 2 * Math.PI;
  const x = props.radius * Math.cos(angle);
  const y = props.radius * Math.sin(angle);

  return (
    <button
      className={cn(
        `
          time-analog-number
          rn-absolute
          rn-h-time
          rn-w-time
          rn-select-none
          rn-rounded-full
          rn-leading-time
          hover:rn-bg-transparent
          `,
        {
          [`
            before:rn-content['']
            rn-text-tp-hand-text
            before:rn-pointer-events-none
            before:rn-absolute
            before:rn-left-1/2
            before:rn-top-1/2
            before:rn-h-time-2
            before:rn-w-time-2
            before:rn--translate-x-1/2
            before:rn--translate-y-1/2
            before:rn-transform
            before:rn-rounded-full
            before:rn-bg-tp-hand
            dark:rn-text-tp-hand-text
            dark:before:rn-bg-tp-hand
            `]: props.selected,
          "rn-text-[color:var(--rn-tp-text,inherit)] dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]":
            !props.selected,
          "time-analog-number-inner rn-text-[0.75rem]": props.inner,
          "rn-cursor-default rn-opacity-40": props.disabled,
        },
        props.className,
        props.selected && props.timeAnalogNumberSelectedClass,
      )}
      aria-label={props.ariaLabel}
      role={"option"}
      aria-selected={props.selected ? "true" : undefined}
      data-time-analog-number="true"
      type={"button"}
      style={{ left: x + OFFSET + "px", top: y + OFFSET + "px" }}
      data-value={props.dataValue}
      data-inner={props.inner ? "true" : undefined}
      disabled={props.disabled || undefined}
      data-disabled={props.disabled ? "true" : undefined}
      onClick={() => props.onClick(props.type, props.value)}
      onTouchStart={props.onTouchStart}
      onPointerEnter={(e) => props.onPointerEnter(e, props.type, props.value)}
      onPointerUp={props.onPointerUp}
      onMouseUp={props.onMouseUp}
      onPointerCancel={props.onPointerCancel}
      tabIndex={props.selected ? 0 : -1}
      data-selected={boolAttr(props.selected)}
    >
      <span
        className={cn(" rn-relative rn-z-[1]", {
          [`
            after:rn-content['']
            dark:rn-text-red
            dark:after:rn-bg-red
            after:rn-absolute
            after:rn-left-1/2
            after:rn-top-1/2
            after:rn-h-[3px]
            after:rn-w-[3px]
            after:rn--translate-x-1/2
            after:rn--translate-y-1/2
            after:rn-transform
            after:rn-rounded-full
            after:rn-bg-tp-hand-text

            `]: props.type !== "hour" && !props.label && props.selected,
        })}
      >
        {props.renderNumber
          ? props.renderNumber({
              value: props.value,
              label: props.label,
              view: props.type,
              selected: props.selected,
              disabled: props.disabled,
            })
          : props.label}
      </span>
    </button>
  );
});
