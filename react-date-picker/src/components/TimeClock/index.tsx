import { useMemo, useState } from "react";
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
  value?: TimeValue;
  /** Called with every new value (a useState setter works). */
  setValue?: (value: TimeValue) => void;
  /** Custom label (time is 24-hour). */
  formatLabel?: (time: ITimePickerFormat, meridiem: TimeMeridiem) => string;
}

const noop = () => {};

/** The time picker's clock without the input and popover (inline). */
export const TimeClock = (props: TimeClockProps) => {
  const t = useMemo(
    () => resolveTimeTranslations(props.translations),
    [props.translations],
  );
  // Read once: the clock owns its selection after mounting.
  const [initial] = useState<ITimePickerFormat>(() => props.value?.value || {});

  const handleTimeChange = (time: ITimePickerFormat, meridiem: TimeMeridiem) => {
    const time24 = {
      ...time,
      hour:
        time.hour !== undefined
          ? convert12HourTo24Hour(time.hour, meridiem)
          : undefined,
    };
    // Uncontrolled: nothing reads the value back (Solid writes it to a
    // signal nobody reads), so there is nothing to store.
    props.setValue?.({
      value: time24,
      label: props.formatLabel
        ? props.formatLabel(time24, meridiem)
        : buildTimeLabel({
            time,
            meridiem,
            allowedView: props.allowedView,
            t,
            hourCycle: props.hourCycle,
          }),
    });
  };

  return (
    <TimeAnalogGroup
      {...props}
      value={initial}
      handleTimeChange={handleTimeChange}
      close={noop}
      setIsShown={noop}
    />
  );
};

export default TimeClock;
