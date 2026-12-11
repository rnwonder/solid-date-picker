import { forwardRef, useEffect, useRef, useState } from "react";
import type { Ref } from "react";
import { Selector, SelectorProps } from "../Selector";
import {
  YearRange,
  MakeOptionalRequired,
  DateObjectUnits,
  DatePickerType,
  SelectorColorsAndClassNames,
  SelectorType,
  Locale,
  DatePickerTranslations,
} from "../../interface/general";
import {
  breakArrayIntoSubArrays,
  currentYear,
  generateYearsArray,
  getYearRange,
} from "@rnwonder/simple-datejs/datePicker";
import { SelectorTriggerButton } from "../SelectorTriggerButton";
import { numberFormatter } from "@rnwonder/simple-datejs/datePicker";

export interface YearSelectorProps extends SelectorColorsAndClassNames {
  /** Years per row in the full-size year selector (default 4). */
  yearSelectorColumns?: number;
  translations?: DatePickerTranslations;
  year: number;
  setYear: (value: number) => void;
  ref?: Ref<HTMLDivElement>;
  zIndex?: number;
  yearRange?: YearRange;
  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  type?: DatePickerType;
  startDay?: DateObjectUnits;
  yearSelectorType?: SelectorType;
  setShowSelectorTwo?: (value: boolean) => void;
  setSelectorTwoProps?: (value: SelectorProps) => void;
  showSelectorTwo?: boolean;
  noButtonAnimation?: boolean;
  locale?: Locale;
  yearSelectorCount: number;
}

export const YearSelector = forwardRef<
  HTMLDivElement,
  Omit<YearSelectorProps, "ref">
>((props, ref) => {
  // The page the user navigated to (undefined = page around the current year).
  const [pageStart, setPageStart] = useState<number>();
  const [pageEnd, setPageEnd] = useState<number>();
  const count = props.yearSelectorCount
    ? Math.abs(props.yearSelectorCount)
    : 20;

  // The full-size selector's page: years, range label and bounds.
  const yearPage = (start?: number, end?: number) => {
    if (props.yearSelectorType === "compact-dropdown") return undefined;
    const data = getYearRange({
      startYear: start,
      endYear: end,
      count,
      year: props.year,
      yearRange: props.yearRange,
      locale: props.locale || "en-US",
    });
    return {
      range: data.range ?? "",
      yearArray: breakArrayIntoSubArrays(
        // Years outside yearRange come back as "" (to keep the page size);
        // drop them so the grid has no empty cells.
        data.array.filter(Boolean),
        props.yearSelectorColumns || 4,
      ) as string[][],
      startYear: data.startYear,
      endYear: data.endYear,
    };
  };

  // Reset the year page when the full-size selector closes.
  const shown =
    props.yearSelectorType === "compact-dropdown"
      ? undefined
      : props.showSelectorTwo;
  const prevShown = useRef(shown);
  useEffect(() => {
    if (shown === false && prevShown.current === true) {
      setPageStart(undefined);
      setPageEnd(undefined);
    }
    prevShown.current = shown;
  }, [shown]);

  // The props of the full-size selector (rendered by the picker) for a page.
  // Moving to another page sends them again with the new page.
  const fullSizeProps = (start?: number, end?: number): SelectorProps => {
    const page = yearPage(start, end);
    const goTo = (newStart: number, newEnd: number) => {
      setPageStart(newStart);
      setPageEnd(newEnd);
      props.setSelectorTwoProps?.(fullSizeProps(newStart, newEnd));
    };
    return {
      ...props,
      optionsArray: [],
      locale: props.locale || "en-US",
      yearArray: page?.yearArray ?? [],
      option: props.year,
      setOption: props.setYear,
      ref,
      attributes: {
        "data-year": "true",
      },
      handleNext: () => {
        if (!page?.startYear || !page?.endYear) return;
        goTo(page.endYear + 1, page.endYear + count);
      },
      handlePrev: () => {
        if (!page?.startYear || !page?.endYear) return;
        goTo(page.startYear - count, page.startYear - 1);
      },
      range: page?.range ?? "",
      className: "year-selector-option",
      zIndex: props.zIndex,
      primaryTextColor: props.primaryTextColor,
      primaryColor: props.primaryColor,
      useValueAsName: true,
      startYear: page?.startYear,
      endYear: page?.endYear,
      count,
    };
  };

  const handleFullSizeSelector = () => {
    props.setSelectorTwoProps?.(fullSizeProps(pageStart, pageEnd));
    props.setShowSelectorTwo?.(true);
  };

  return (
    <>
      {props.yearSelectorType === "compact-dropdown" ? (
        <Selector
          {...props}
          optionsArray={generateYearsArray(
            props.yearRange?.start || currentYear - 51,
            props.yearRange?.end || currentYear + 20,
          ).map((year) => year.toString())}
          option={props.year}
          setOption={props.setYear}
          ref={ref}
          attributes={{
            "data-year": "true",
          }}
          useValueAsName
          className={"year-selector-option"}
          zIndex={props.zIndex}
          primaryColor={props.primaryColor}
          primaryTextColor={props.primaryTextColor}
        />
      ) : (
        <SelectorTriggerButton
          option={props.year}
          optionsArray={[]}
          type={"full-size"}
          isOpen={props.showSelectorTwo || false}
          onClick={handleFullSizeSelector}
          noButtonAnimation={props.noButtonAnimation}
          useValueAsName
          translations={props.translations}
        >
          {numberFormatter(props.year, props.locale)}
        </SelectorTriggerButton>
      )}
    </>
  );
});
