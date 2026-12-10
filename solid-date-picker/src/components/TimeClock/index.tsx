import { Accessor, createMemo, createSignal, Setter, untrack } from "solid-js";
import { TimeAnalogGroup, TimeClockOptions } from "../TimeAnalogGroup";
import {
  ITimePickerFormat,
  TimeMeridiem,
  TimeValue,
} from "../../interface/general";
import { buildTimeLabel, resolveTimeTranslations } from "../../utils";
import { convert12HourTo24Hour } from "@rnwonder/simple-datejs/utils";

export interface TimeClockProps extends TimeClockOptions {
  /** Controlled value (same shape as the TimePicker's value). */
  value?: Accessor<TimeValue>;
  setValue?: Setter<TimeValue>;
  /** Custom label (time is 24-hour). */
  formatLabel?: (time: ITimePickerFormat, meridiem: TimeMeridiem) => string;
}

/** The time picker's clock without the input and popover (inline). */
export const TimeClock = (props: TimeClockProps) => {
  const [value, setValue] = createSignal<TimeValue>({ value: {}, label: "" });
  const t = createMemo(() => resolveTimeTranslations(props.translations));
  // Read once: the clock owns its selection after mounting.
  const initial = untrack(() => props.value?.()?.value || value().value);

  const handleTimeChange = (time: ITimePickerFormat, meridiem: TimeMeridiem) => {
    const time24 = {
      ...time,
      hour:
        time.hour !== undefined
          ? convert12HourTo24Hour(time.hour, meridiem)
          : undefined,
    };
    (props.setValue || setValue)({
      value: time24,
      label: props.formatLabel
        ? props.formatLabel(time24, meridiem)
        : buildTimeLabel({
            time,
            meridiem,
            allowedView: props.allowedView,
            t: untrack(t),
            hourCycle: props.hourCycle,
          }),
    });
  };

  return (
    <TimeAnalogGroup
      {...props}
      value={initial}
      handleTimeChange={handleTimeChange}
      close={() => {}}
      setIsShown={(() => false) as Setter<boolean>}
    />
  );
};

export default TimeClock;
