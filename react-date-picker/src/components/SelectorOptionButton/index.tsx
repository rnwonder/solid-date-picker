import { memo } from "react";
import { Button } from "../Button";
import { boolAttr, cn, convertFormattedNumberBackToNumber } from "../../utils";
import {
  isOptionDisabledOnSelector,
  isOptionSelectedOnSelector,
} from "@rnwonder/simple-datejs/datePicker";
import { getMonthName } from "@rnwonder/simple-datejs/utils";
import { SelectorProps } from "../Selector";

interface SelectorOptionButtonProps extends Partial<SelectorProps> {
  value: string;
  index: number;
  handleOptionClick: (
    index: number,
    value: string,
    callback?: () => void,
  ) => void;
  callback?: () => void;
  disabled?: boolean;
  noButtonAnimation?: boolean;
}

const SelectorOptionButtonView = (props: SelectorOptionButtonProps) => {
  const selectorValue = props.useValueAsName
    ? convertFormattedNumberBackToNumber(props.locale, {
        value: props.value,
        month: "current",
      }).value + ""
    : props.value;

  const isSelected = isOptionSelectedOnSelector(
    selectorValue,
    props.index,
    props,
  );
  const isDisabled = isOptionDisabledOnSelector(
    selectorValue,
    props.index,
    props,
  );

  return (
    <Button
      setHeight
      className={cn(
        `
        date-selector-option
        disabled:rn-opacity-40
        rn-h-auto
        `,
        {
          "rn-selector-option-selected rn-bg-dp-primary rn-text-dp-primary-text hover:rn-bg-dp-primary hover:rn-text-dp-primary-text dark:rn-bg-dp-primary dark:rn-text-dp-primary-text dark:hover:rn-bg-dp-primary dark:hover:rn-text-dp-primary-text":
            isSelected,
          // Only one text colour class at a time: cn() doesn't dedupe the
          // rn- prefixed token classes, so both would rely on CSS order.
          "rn-text-dp-text dark:rn-text-dp-text": !isSelected,
          [props.monthYearOptionBtnActiveClass || ""]: isSelected,
        },
        props.className,
        props.monthYearOptionBtnClass,
      )}
      onClick={() =>
        props.handleOptionClick(props.index, selectorValue, props.callback)
      }
      disabled={props.disabled || isDisabled}
      aria-controls={"selector"}
      aria-disabled={boolAttr(isDisabled)}
      aria-selected={boolAttr(isSelected)}
      data-type={props.useValueAsName ? "year" : "month"}
      aria-readonly="false"
      data-scope={"date-picker"}
      data-part={"cell-trigger"}
      data-selector-option="true"
      {...{ "date-selector-option-selected": boolAttr(isSelected) }}
      selected={isSelected}
      aria-label={
        props.useValueAsName
          ? props.value
          : getMonthName(props.index) + " " + props.year
      }
      data-value={props.useValueAsName ? props.value : props.index + 1}
      style={{
        ...(isSelected
          ? {
              backgroundColor: props.primaryColor,
              color: props.primaryTextColor,
            }
          : {}),
        ...(props.textColor &&
          !isSelected && {
            color: props.textColor,
          }),
      }}
      aria-owns={props.value}
      noButtonAnimation={props.noButtonAnimation}
      {...(props.attributes || {})}
    >
      {props.value}
    </Button>
  );
};

/** A month or year option. Memoised: re-renders only when its props change. */
export const SelectorOptionButton = memo(SelectorOptionButtonView);
