import { forwardRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import { Popover } from "../Popover";
import {
  DateObjectUnits,
  DateArray,
  MakeOptionalRequired,
  DatePickerOnChange,
  DatePickerType,
  SelectorColorsAndClassNames,
  YearRange,
  Locale,
  DatePickerTranslations,
} from "../../interface/general";
import { cn } from "../../utils";
import { handleSelectorOptionClick } from "@rnwonder/simple-datejs/datePicker";
import { SelectorOptionButton } from "../SelectorOptionButton";
import { SelectorTriggerButton } from "../SelectorTriggerButton";

export interface SelectorProps extends SelectorColorsAndClassNames {
  option: number;
  setOption: (value: number) => void;
  optionsArray?: string[];
  ref?: Ref<HTMLDivElement>;
  useValueAsName?: boolean;
  gridTemplateColumnsNo?: string;
  attributes?: Record<string, any>;
  className?: string;
  zIndex?: number;
  year?: number;

  minDate?: MakeOptionalRequired<DateObjectUnits>;
  maxDate?: MakeOptionalRequired<DateObjectUnits>;
  enabledDays?: DateArray[];
  onYearChange?: (year: number) => void;
  onMonthChange?: (month: number) => void;
  onChange?: (data: DatePickerOnChange) => void;
  type?: DatePickerType;
  startDay?: DateObjectUnits;
  twoMonthsDisplay?: boolean;

  yearRange?: YearRange;
  yearArray?: string[][];
  handleNext?: () => void;
  handlePrev?: () => void;
  range?: string;
  startYear?: number | undefined;
  endYear?: number | undefined;
  count?: number;

  noButtonAnimation?: boolean;
  locale?: Locale;

  /** Icons of the full-size year selector arrows. */
  selectorPrevIcon?: ReactNode;
  selectorNextIcon?: ReactNode;
  /** Years per row in the full-size year selector (default 4). */
  yearSelectorColumns?: number;
  translations?: DatePickerTranslations;
}

export const Selector = forwardRef<HTMLDivElement, Omit<SelectorProps, "ref">>(
  (props, ref) => {
    const [open, setOpen] = useState(false);

    const handleSelected = (
      index: number,
      value: string,
      callback?: () => void,
    ) => {
      handleSelectorOptionClick(index, value, props, callback);
    };

    return (
      <Popover
        zIndex={props.zIndex}
        isShown={open}
        setIsShown={setOpen}
        className={cn(
          "date-selector-trigger-wrapper rn-w-fit",
          props.monthYearTriggerBtnWrapperClass,
        )}
        onOpen={() => {
          const selectedOption = document.querySelector(
            "[date-selector-option-selected=true]",
          );
          selectedOption?.scrollIntoView?.({
            block: "center",
            inline: "center",
          });
        }}
        content={({ close }) => (
          <div
            className={cn(
              `
            date-selector-wrapper
            rn-grid
            rn-max-h-[10.625rem]
            rn-max-w-[25rem]
            rn-gap-2
            rn-overflow-y-auto
            rn-rounded-lg
            rn-bg-dp-surface-raised
            rn-p-2
            rn-drop-shadow-lg
            dark:rn-bg-dp-surface-raised
          `,
              {
                "rn-grid-cols-3":
                  props.gridTemplateColumnsNo === "3" &&
                  props.gridTemplateColumnsNo,
                "rn-grid-cols-4":
                  !props.gridTemplateColumnsNo ||
                  (props.gridTemplateColumnsNo &&
                    props.gridTemplateColumnsNo !== "3"),
              },
              props.monthYearSelectorWrapperClass,
            )}
            ref={ref}
            data-part={"grid"}
            data-scope={"date-picker"}
            aria-roledescription={
              props.useValueAsName ? "calendar year" : "calendar month"
            }
            role={"grid"}
            aria-multiselectable="false"
            aria-readonly="false"
            aria-disabled="false"
            data-type={"date-selector-wrapper"}
            style={{
              ...(props.backgroundColor && {
                backgroundColor: props.backgroundColor,
              }),
            }}
          >
            {props.optionsArray?.map((value, index) => (
              <SelectorOptionButton
                key={index}
                {...props}
                handleOptionClick={handleSelected}
                value={value as any}
                index={index}
                callback={close}
                className={cn(
                  `
                  date-selector-option
                  rn-px-[5px] 
                  rn-text-sm 
                  rn-text-dp-text
                  disabled:rn-opacity-40
                  smallMobile:rn-text-[12px]
                `,
                  props.className,
                )}
              />
            ))}
          </div>
        )}
      >
        <SelectorTriggerButton
          option={props.option}
          optionsArray={props.optionsArray}
          useValueAsName={props.useValueAsName}
          type={"compact-dropdown"}
          isOpen={open}
          twoMonthsDisplay={props.twoMonthsDisplay}
          translations={props.translations}
          noButtonAnimation={props.noButtonAnimation}
        />
      </Popover>
    );
  },
);
