"use client";
import { forwardRef, useState } from "react";
import { DatePicker, DatePickerProps } from "./DatePicker";
import { DatePickerType } from "../interface/general";
import { SelectorProps } from "./Selector";
import { defaultSelectorProps } from "./SelectorTwo";
import { useRootRef } from "../hooks/useRootRef";

export interface DatePickerStandAloneProps extends Omit<
  DatePickerProps,
  "ref" | "handleOnChange" | "type" | "yearSelectorCount"
> {
  type?: DatePickerType;
  yearSelectorCount?: number;
}

// One function for every render, so the day cells' props stay the same.
const handleOnChange = () => {};

const CalendarExport = forwardRef<HTMLDivElement, DatePickerStandAloneProps>(
  function CalendarExport(props, ref) {
    const [showSelectorTwo, setShowSelectorTwo] = useState(false);
    const [selectorTwoProps, setSelectorTwoProps] =
      useState<SelectorProps>(defaultSelectorProps);
    const setRootRef = useRootRef(ref, props.setRef);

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
        setRef={setRootRef}
      />
    );
  },
);
export default CalendarExport;
