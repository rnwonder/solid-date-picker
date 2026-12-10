import { Show } from "solid-js";
import { boolAttr, cn } from "../../utils";
import { Button } from "../Button";
import { PrevIcon } from "../PrevIcon";
import { NextIcon } from "../NextIcon";
import { SelectorTwoProps } from "../SelectorTwo";

interface SelectorTwoTopProps extends Partial<SelectorTwoProps> {
  isYear?: boolean;
}

const yearCount = (props: SelectorTwoTopProps) => props.count?.() ?? 20;

function SelectorTwoTop(props: SelectorTwoTopProps) {
  const isPrevButtonDisabled = () =>
    (!!props.yearRange?.start &&
      !!props.startYear?.() &&
      !!props.count?.() &&
      props.startYear?.()! - 1 < props.yearRange?.start) ||
    (props.startYear?.() || 0) - 20 <= 0;
  const isNextButtonDisabled = () =>
    !!props.yearRange?.end &&
    !!props.endYear?.() &&
    !!props.count?.() &&
    props.endYear?.()! + 1 > props.yearRange?.end;

  return (
    <div
      class={cn(
        `
          selector-picker-top 
          rn-mb-[0.3125rem] 
          rn-flex 
          rn-items-center 
          rn-justify-between 
          rn-px-2
        `,
        props.selectorTopAreaClass,
      )}
      data-type={"selector-picker-top"}
    >
      <Show when={props.isYear}>
        <Button
          class={cn(
            `
            selector-prev-next-btn 
            selector-prev-btn 
            rn-text-dp-text 
            disabled:rn-opacity-10 
            dark:rn-text-dp-text
          `,
            props.selectorPrevNextBtnClass,
          )}
          data-prev="true"
          data-type={"selector-prev-next-btn"}
          aria-label={
            props.translations?.prevYears(yearCount(props)) ??
            `Show previous ${yearCount(props)} years.`
          }
          data-scope={"button"}
          data-part={"root"}
          disabled={isPrevButtonDisabled()}
          onClick={props.handlePrev}
          style={{
            ...(props.arrowsColor && { color: props.arrowsColor }),
          }}
        >
          {props.selectorPrevIcon || <PrevIcon />}
        </Button>
      </Show>

      {props.isYear ? (
        <div
          class={cn(
            `
            date-selector-trigger 
            rn-text-center 
            rn-text-[0.9375rem] 
            rn-font-medium
            dark:rn-text-dp-text
          `,
          )}
          data-type={"date-selector-trigger"}
        >
          {props.range?.()}
        </div>
      ) : (
        <div
          class={cn(
            `
            date-selector-trigger 
            rn-w-full 
            rn-pt-[0.125rem] 
            rn-text-center 
            rn-text-[0.9375rem] 
            rn-font-medium
            dark:rn-text-dp-text
          `,
          )}
          data-type={"date-selector-trigger"}
        >
          {props.monthSelectorTopLabel ||
            props.translations?.monthSelectorTopLabel ||
            "Select A Month"}
        </div>
      )}

      <Show when={props.isYear}>
        <Button
          class={cn(
            `
            selector-prev-next-btn 
            selector-next-btn 
            rn-text-dp-text 
            disabled:rn-opacity-10 
            dark:rn-text-dp-text
           `,
            props.selectorPrevNextBtnClass,
          )}
          data-next="true"
          aria-label={
            props.translations?.nextYears(yearCount(props)) ??
            `Show next ${yearCount(props)} years.`
          }
          data-scope={"button"}
          data-part={"root"}
          data-type={"selector-prev-next-btn"}
          onClick={props.handleNext}
          disabled={isNextButtonDisabled()}
          style={{
            ...(props.arrowsColor && { color: props.arrowsColor }),
          }}
        >
          {props.selectorNextIcon || <NextIcon />}
        </Button>
      </Show>
    </div>
  );
}

export default SelectorTwoTop;
