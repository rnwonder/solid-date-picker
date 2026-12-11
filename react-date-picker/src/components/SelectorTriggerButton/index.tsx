import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Button } from "../Button";
import { boolAttr, cn } from "../../utils";
import { SelectorProps } from "../Selector";
import { SelectorType } from "../../interface/general";

interface Props
  extends
    Pick<
      SelectorProps,
      | "monthYearTriggerBtnClass"
      | "useValueAsName"
      | "textColor"
      | "option"
      | "twoMonthsDisplay"
      | "optionsArray"
      | "translations"
    >,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  children?: ReactNode;
  isOpen: boolean;
  type: SelectorType;
  noButtonAnimation?: boolean;
}

export const SelectorTriggerButton = (props: Props) => {
  // `type` here is the selector type, not the button's type attribute.
  // Only event handlers go to the button; the rest are component props.
  const {
    type,
    children,
    isOpen,
    noButtonAnimation,
    monthYearTriggerBtnClass,
    useValueAsName,
    textColor,
    option,
    twoMonthsDisplay,
    optionsArray,
    translations,
    ...rest
  } = props;
  return (
    <Button
      {...rest}
      className={cn(
        `
        date-selector-trigger
        rn-animate-none
        rn-p-[5px]
        rn-text-[15px]
        rn-font-bold
        
        rn-text-dp-text
        dark:rn-text-dp-text
        
        breakTwoCalendar:rn-text-sm`,
        monthYearTriggerBtnClass,
      )}
      aria-haspopup={boolAttr(type === "compact-dropdown")}
      aria-label={
        useValueAsName
          ? (translations?.selectYear ?? "Select a year")
          : (translations?.selectMonth ?? "Select a month")
      }
      data-scope={"button"}
      data-part={"root"}
      aria-expanded={boolAttr(isOpen)}
      data-type={"date-selector-trigger"}
      style={{
        ...(textColor && { color: textColor }),
      }}
      noButtonAnimation={noButtonAnimation}
    >
      {children ||
        (useValueAsName
          ? option
          : twoMonthsDisplay
            ? `${optionsArray?.[option]} - ${
                option === 11 ? optionsArray?.[0] : optionsArray?.[option + 1]
              }`
            : optionsArray?.[option])}
    </Button>
  );
};
