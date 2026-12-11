"use client";
import { useState } from "react";
import { DatePicker, DatePickerProps } from "./DatePicker";
import { DatePickerType } from "../interface/general";
import { SelectorProps } from "./Selector";
import { defaultSelectorProps } from "./SelectorTwo";

export interface DatePickerStandAloneProps extends Omit<
  DatePickerProps,
  "handleOnChange" | "type" | "yearSelectorCount"
> {
  type?: DatePickerType;
  yearSelectorCount?: number;
}

// One function for every render, so the day cells' props stay the same.
const handleOnChange = () => {};

const CalendarExport = (props: DatePickerStandAloneProps) => {
  const [showSelectorTwo, setShowSelectorTwo] = useState(false);
  const [selectorTwoProps, setSelectorTwoProps] =
    useState<SelectorProps>(defaultSelectorProps);

  return (
    <DatePicker
      {...props}
      type={props.type || "single"}
      handleOnChange={handleOnChange}
      setShowSelectorTwo={setShowSelectorTwo}
      showSelectorTwo={showSelectorTwo}
      setSelectorTwoProps={setSelectorTwoProps}
      selectorTwoProps={selectorTwoProps}
      yearSelectorCount={props.yearSelectorCount || 20}
    />
  );
};
export default CalendarExport;
