import { Accessor } from "solid-js";
import { Button } from "../Button";
import {
  TimeMeridiem,
  TimeClassName,
  TimePickerTranslations,
} from "../../interface/general";
import { boolAttr, cn } from "../../utils";

interface ITimeAnalogBottomProps extends TimeClassName {
  meridiem: Accessor<TimeMeridiem>;
  setMeridiem: (meridiem: TimeMeridiem) => void;
  noButtonAnimation?: boolean;
  t: Accessor<TimePickerTranslations>;
}
export const TimeAnalogBottom = (props: ITimeAnalogBottomProps) => {
  const classString = (meridiem: TimeMeridiem) =>
    cn(
      `
        time-picker-meridiem-btn
        rn-aspect-square
        rn-w-[2.3rem]
        rn-flex-shrink-0
        rn-rounded-full
        `,
      {
        [`
        dark:rn-bg-tp-hand
        dark:hover:rn-bg-tp-hand
        rn-bg-tp-hand
        rn-text-tp-hand-text
        hover:rn-bg-tp-hand
        dark:rn-text-tp-hand-text
    `]: props.meridiem() === meridiem,
        "rn-text-[color:var(--rn-tp-text,inherit)] dark:rn-text-[color:var(--rn-tp-text,var(--rn-dp-text))]":
          props.meridiem() !== meridiem,
        [props.timePickerMeridiemBtnActiveClass || ""]:
          props.meridiem() === meridiem,
      },
      props.timePickerMeridiemBtnClass,
    );
  const meridiemButton = (meridiem: TimeMeridiem) => (
    <Button
      class={classString(meridiem)}
      onClick={() => props.setMeridiem(meridiem)}
      noButtonAnimation={props.noButtonAnimation}
      aria-pressed={boolAttr(props.meridiem() === meridiem)}
      data-selected={boolAttr(props.meridiem() === meridiem)}
      data-meridiem={meridiem}
    >
      {meridiem === "AM" ? props.t().am : props.t().pm}
    </Button>
  );
  return (
    <div
      class={cn(
        `
        time-picker-analog-bottom
        rn-flex
        rn-justify-between
      `,
        props.timePickerBottomAreaClass,
      )}
    >
      {meridiemButton("AM")}
      {meridiemButton("PM")}
    </div>
  );
};
