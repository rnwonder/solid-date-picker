import { omit } from "solid-js";
import { Button } from "../Button";
import { boolAttr, cn } from "../../utils";
import { SelectorProps } from "../Selector";
import type { JSX } from "@solidjs/web";
import { SelectorType } from "../../interface/general";

interface Props
  extends Pick<
      SelectorProps,
      | "monthYearTriggerBtnClass"
      | "useValueAsName"
      | "textColor"
      | "option"
      | "twoMonthsDisplay"
      | "optionsArray"
      | "translations"
    >,
    JSX.EventHandlersElement<HTMLButtonElement> {
  children?: JSX.Element;
  isOpen: boolean;
  type: SelectorType;
  noButtonAnimation?: boolean;
}

export const SelectorTriggerButton = (props: Props) => {
  // `type` here is the selector type, not the button's type attribute.
  // Only event handlers go to the button; the rest are component props.
  const rest = omit(
    props,
    "type",
    "children",
    "isOpen",
    "noButtonAnimation",
    "monthYearTriggerBtnClass",
    "useValueAsName",
    "textColor",
    "option",
    "twoMonthsDisplay",
    "optionsArray",
    "translations",
  );
  return (
    <Button
      {...rest}
      class={cn(
        `
        date-selector-trigger
        rn-animate-none
        rn-p-[5px]
        rn-text-[15px]
        rn-font-bold
        
        rn-text-dp-text
        dark:rn-text-dp-text
        
        breakTwoCalendar:rn-text-sm`,
        props.monthYearTriggerBtnClass,
      )}
      aria-haspopup={boolAttr(props.type === "compact-dropdown")}
      aria-label={
        props.useValueAsName
          ? (props.translations?.selectYear ?? "Select a year")
          : (props.translations?.selectMonth ?? "Select a month")
      }
      data-scope={"button"}
      data-part={"root"}
      aria-expanded={boolAttr(props.isOpen)}
      data-type={"date-selector-trigger"}
      style={{
        ...(props.textColor && { color: props.textColor }),
      }}
      noButtonAnimation={props.noButtonAnimation}
    >
      {props.children ||
        (props.useValueAsName
          ? props.option()
          : props.twoMonthsDisplay
            ? `${props.optionsArray?.[props.option()]} - ${
                props.option() === 11
                  ? props.optionsArray?.[0]
                  : props.optionsArray?.[props.option() + 1]
              }`
            : props.optionsArray?.[props.option()])}
    </Button>
  );
};
