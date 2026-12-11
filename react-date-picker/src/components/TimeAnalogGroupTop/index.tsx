import type { ReactNode } from "react";
import { Button } from "../Button";
import { PrevIcon } from "../PrevIcon";
import { NextIcon } from "../NextIcon";
import {
  TimeView,
  TimeClassName,
  TimePickerTranslations,
} from "../../interface/general";
import { cn } from "../../utils";

interface ITimeAnalogGroupTopProps extends TimeClassName {
  view: TimeView;
  handlePrev: () => void;
  handleNext: () => void;
  arrowsColor?: string;
  prevIcon?: ReactNode;
  nextIcon?: ReactNode;
  allowedView?: TimeView[];
  noButtonAnimation?: boolean;
  t: TimePickerTranslations;
  /** Hide the "HH" / "MM" / "SS" label. */
  hideViewLabel?: boolean;
}
export const TimeAnalogGroupTop = (props: ITimeAnalogGroupTopProps) => {
  return (
    <div
      className={cn(
        `
        time-picker-top
        rn-mb-2
        rn-flex
        rn-justify-between`,
        props.timePickerTopAreaClass,
      )}
      data-type={"time-picker-top"}
      data-scope={"time-picker"}
    >
      {!props.hideViewLabel && (
        <div
          className={cn(
            "time-picker-view-label rn-flex rn-items-center rn-justify-center rn-font-medium rn-text-[color:var(--rn-tp-text,inherit)] dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]",
            props.timeViewLabelClass,
          )}
          data-type={"time-picker-view-label"}
          data-view={props.view}
        >
          {props.view === "hour"
            ? props.t.hourLabel
            : props.view === "minute"
              ? props.t.minuteLabel
              : props.t.secondLabel}
        </div>
      )}

      <div className={"rn-ml-auto"}>
        <Button
          className={cn(
            `
              time-analog-prev-next-btn
              time-analog-prev-btn
              rn-h-[2rem]
              rn-w-[2rem]
              rn-rounded-full
              rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]
              disabled:rn-cursor-not-allowed
              disabled:rn-bg-transparent
              dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]
              `,
            props.prevTimeViewBtnClass,
            props.prevNextTimeViewBtnClass,
          )}
          data-prev="true"
          data-type={"time-analog-prev-next-btn"}
          aria-label={props.t.prevView}
          data-scope={"button"}
          data-part={"root"}
          disabled={
            props.view === "hour" ||
            (props.view === "minute" && !props.allowedView?.includes("hour")) ||
            (props.view === "second" && !props.allowedView?.includes("minute"))
          }
          onClick={props.handlePrev}
          style={{
            ...(props.arrowsColor && { color: props.arrowsColor }),
          }}
          noButtonAnimation={props.noButtonAnimation}
        >
          {props.prevIcon || (
            <PrevIcon className={"rn-w-[17px]"} color={props.arrowsColor} />
          )}
        </Button>
        <Button
          className={cn(
            `
              time-analog-prev-next-btn
              time-analog-next-btn
              rn-h-[2rem]
              rn-w-[2rem]
              rn-rounded-full
              rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]
              disabled:rn-cursor-not-allowed
              disabled:rn-bg-transparent
              dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]
              `,
            props.nextTimeViewBtnClass,
            props.prevNextTimeViewBtnClass,
          )}
          data-next="true"
          aria-label={props.t.nextView}
          data-scope={"button"}
          data-part={"root"}
          data-type={"time-analog-prev-next-btn"}
          onClick={props.handleNext}
          disabled={
            props.view === "second" ||
            (props.view === "minute" && !props.allowedView?.includes("second"))
          }
          style={{
            ...(props.arrowsColor && { color: props.arrowsColor }),
          }}
          noButtonAnimation={props.noButtonAnimation}
        >
          {props.nextIcon || (
            <NextIcon className={"rn-w-[17px]"} color={props.arrowsColor} />
          )}
        </Button>
      </div>
    </div>
  );
};
