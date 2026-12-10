import {
  Accessor,
  Component,
  createEffect,
  createMemo,
  createSignal,
  Setter,
} from "solid-js";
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
  year: Accessor<number>;
  setYear: Setter<number>;
  ref?: Setter<HTMLDivElement | undefined>;
  zIndex?: number;
  yearRange?: YearRange;
  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  type?: DatePickerType;
  startDay?: DateObjectUnits;
  yearSelectorType?: SelectorType;
  setShowSelectorTwo?: Setter<boolean>;
  setSelectorTwoProps?: Setter<SelectorProps>;
  showSelectorTwo?: Accessor<boolean>;
  noButtonAnimation?: boolean;
  locale?: Locale;
  yearSelectorCount: number;
}

export const YearSelector: Component<YearSelectorProps> = (props) => {
  // The page the user navigated to (undefined = page around the current year).
  const [pageStart, setPageStart] = createSignal<number>();
  const [pageEnd, setPageEnd] = createSignal<number>();
  const count = createMemo(() =>
    props.yearSelectorCount ? Math.abs(props.yearSelectorCount) : 20,
  );

  const yearRangeData = createMemo(() => {
    if (props.yearSelectorType === "compact-dropdown") return undefined;
    return getYearRange({
      startYear: pageStart(),
      endYear: pageEnd(),
      count: count(),
      year: props.year(),
      yearRange: props.yearRange,
      locale: props.locale || "en-US",
    });
  });
  const range = () => yearRangeData()?.range ?? "";
  const yearArray = createMemo<string[][]>(() => {
    const data = yearRangeData();
    return data
      ? breakArrayIntoSubArrays(
          // Years outside yearRange come back as "" (to keep the page size);
          // drop them so the grid has no empty cells.
          data.array.filter(Boolean),
          props.yearSelectorColumns || 4,
        )
      : [];
  });
  const startYear = () => yearRangeData()?.startYear;
  const endYear = () => yearRangeData()?.endYear;

  createEffect(
    () => {
      if (props.yearSelectorType === "compact-dropdown") return;
      return props.showSelectorTwo?.();
    },
    (shown, prev) => {
      // Reset the year page when the full-size selector closes.
      if (shown === false && prev === true) {
        setPageStart();
        setPageEnd();
      }
    },
  );

  const handleNext = () => {
    if (!startYear() || !endYear()) return;
    const end = endYear()!;
    setPageStart(end + 1);
    setPageEnd(end + count());
  };

  const handlePrev = () => {
    if (!startYear() || !endYear()) return;
    const start = startYear()!;
    setPageEnd(start - 1);
    setPageStart(start - count());
  };

  const handleFullSizeSelector = () => {
    props.setSelectorTwoProps?.({
      ...props,
      optionsArray: [],
      locale: props.locale || "en-US",
      yearArray,
      option: props.year,
      setOption: props.setYear,
      ref: props.ref,
      attributes: {
        "data-year": "true",
      },
      handleNext: handleNext,
      handlePrev: handlePrev,
      range,
      className: "year-selector-option",
      zIndex: props.zIndex,
      primaryTextColor: props.primaryTextColor,
      primaryColor: props.primaryColor,
      useValueAsName: true,
      startYear,
      endYear,
      count,
    });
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
          ref={props.ref}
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
          isOpen={props.showSelectorTwo?.() || false}
          onClick={handleFullSizeSelector}
          noButtonAnimation={props.noButtonAnimation}
          useValueAsName
          translations={props.translations}
        >
          {numberFormatter(props.year(), props.locale)}
        </SelectorTriggerButton>
      )}
    </>
  );
};
