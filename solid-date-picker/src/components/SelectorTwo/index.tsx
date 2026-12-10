import { createEffect, createSignal, Setter } from "solid-js";
import { cn } from "../../utils";
import { SelectorProps } from "../Selector";
import SelectorTwoTop from "../SelectorTwoTop";
import SelectorTwoArea from "../SelectorTwoArea";

export const defaultSelectorProps = {
  option: () => 0,
  setOption: () => {},
  optionsArray: [],
};

export interface SelectorTwoProps extends Partial<SelectorProps> {
  setSelectorTwoProps?: Setter<SelectorProps>;
  setShowSelectorTwo?: Setter<boolean>;
  close?: () => void;
  monthSelectorTopLabel?: string;
  /**
   * Cover the parent (inside the date picker, so the calendar doesn't show
   * through); grows past it when a year page is taller. Off for the
   * standalone selectors, whose parent has no height.
   */
  fitParent?: boolean;
}

const SelectorTwo = (props: SelectorTwoProps) => {
  // Forward the element to the (possibly changing) `ref` prop.
  const [el, setEl] = createSignal<HTMLDivElement>();
  createEffect(
    () => [el(), props.ref] as const,
    ([element, ref]) => {
      if (element) ref?.(element);
    },
  );

  return (
    <div
      class={cn(
        `
        date-selector-wrapper
        rn-absolute
        rn-left-0
        rn-top-0
        rn-z-50
       
        rn-max-h-fit
        rn-w-full
        rn-rounded-md 
        rn-bg-dp-surface 
        rn-pb-[0.5rem]
        rn-pt-[0.625rem] 
        rn-shadow-lg
        dark:rn-bg-dp-surface 
      `,
        props.fitParent && "rn-box-border rn-min-h-full",
        props.monthYearSelectorWrapperClass,
      )}
      data-scope={"date-picker"}
      data-type={"date-selector-wrapper"}
      style={{
        ...(props.backgroundColor && {
          "background-color": props.backgroundColor,
        }),
      }}
      ref={setEl}
      data-part={"grid"}
      aria-roledescription={
        props.useValueAsName ? "select year" : "select month"
      }
    >
      <SelectorTwoTop {...props} isYear={props.useValueAsName} />

      <SelectorTwoArea {...props} yearArray={props.yearArray} />
    </div>
  );
};

export default SelectorTwo;
