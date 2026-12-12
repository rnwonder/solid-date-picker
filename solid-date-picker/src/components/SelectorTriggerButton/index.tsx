import { children, omit } from "solid-js";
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
  const resolved = children(() => props.children);
  const defaultText = () =>
    props.useValueAsName
      ? props.option()
      : props.twoMonthsDisplay
        ? `${props.optionsArray?.[props.option()]} - ${
            props.option() === 11
              ? props.optionsArray?.[0]
              : props.optionsArray?.[props.option() + 1]
          }`
        : props.optionsArray?.[props.option()];
  const name = () =>
    props.useValueAsName
      ? (props.translations?.selectYear ?? "Select a year")
      : (props.translations?.selectMonth ?? "Select a month");
  // The accessible name starts with the visible text (WCAG 2.5.3). Custom
  // non-text children keep the plain name.
  const label = () => {
    const content = resolved() || defaultText();
    return typeof content === "string" || typeof content === "number"
      ? `${content}, ${name()}`
      : name();
  };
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
      aria-label={label()}
      data-scope={"button"}
      data-part={"root"}
      aria-expanded={boolAttr(props.isOpen)}
      data-type={"date-selector-trigger"}
      style={{
        ...(props.textColor && { color: props.textColor }),
      }}
      noButtonAnimation={props.noButtonAnimation}
    >
      {resolved() || defaultText()}
    </Button>
  );
};
