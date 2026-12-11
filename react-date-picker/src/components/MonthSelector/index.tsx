import { forwardRef, useMemo } from "react";
import type { Ref } from "react";
import {
  DateObjectUnits,
  DatePickerType,
  IMonthSelectorType,
  Locale,
  MakeOptionalRequired,
  SelectorColorsAndClassNames,
  SelectorType,
  DatePickerTranslations,
} from "../../interface/general";
import { Selector, SelectorProps } from "../Selector";
import { getMonthNames } from "../../utils";
import { SelectorTriggerButton } from "../SelectorTriggerButton";

export interface MonthSelectorProps extends SelectorColorsAndClassNames {
  month: number;
  setMonth: (value: number) => void;
  ref?: Ref<HTMLDivElement>;
  type?: DatePickerType;
  monthSelectorFormat?: IMonthSelectorType;
  zIndex?: number;
  locale?: Locale;
  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  year?: number;
  twoMonthsDisplay?: boolean;
  onMonthChange?: (month: number) => void;
  startDay?: DateObjectUnits;
  monthSelectorType?: SelectorType;
  setShowSelectorTwo?: (value: boolean) => void;
  setSelectorTwoProps?: (value: SelectorProps) => void;
  showSelectorTwo?: boolean;
  noButtonAnimation?: boolean;
  monthSelectorTopLabel?: string;
  translations?: DatePickerTranslations;
}

export const MonthSelector = forwardRef<
  HTMLDivElement,
  Omit<MonthSelectorProps, "ref">
>((props, ref) => {
  const monthArray = useMemo(
    () =>
      getMonthNames(
        props.locale || "en",
        props?.monthSelectorFormat
          ? props.monthSelectorFormat
          : props.monthSelectorType === "compact-dropdown"
            ? "short"
            : "long",
      ),
    [props.locale, props.monthSelectorFormat, props.monthSelectorType],
  );

  const handleFullSizeSelector = () => {
    props.setSelectorTwoProps?.({
      ...props,
      optionsArray: monthArray,
      option: props.month,
      setOption: props.setMonth,
      ref,
      attributes: {
        "data-month": "true",
      },
      className: "month-selector-option",
      zIndex: props.zIndex,
      primaryTextColor: props.primaryTextColor,
      primaryColor: props.primaryColor,
      twoMonthsDisplay: props.twoMonthsDisplay,
    });
    props.setShowSelectorTwo?.(true);
  };

  return (
    <>
      {props.monthSelectorType === "compact-dropdown" ? (
        <Selector
          {...props}
          optionsArray={monthArray}
          option={props.month}
          setOption={props.setMonth}
          ref={ref}
          gridTemplateColumnsNo={
            props.monthSelectorFormat === "long" ? "3" : "6"
          }
          attributes={{
            "data-month": "true",
          }}
          className={"month-selector-option"}
          zIndex={props.zIndex}
          primaryColor={props.primaryColor}
          primaryTextColor={props.primaryTextColor}
          twoMonthsDisplay={props.twoMonthsDisplay}
        />
      ) : (
        <SelectorTriggerButton
          option={props.month}
          optionsArray={monthArray}
          type={"full-size"}
          isOpen={props.showSelectorTwo || false}
          twoMonthsDisplay={props.twoMonthsDisplay}
          onClick={handleFullSizeSelector}
          noButtonAnimation={props.noButtonAnimation}
          translations={props.translations}
        />
      )}
    </>
  );
});
