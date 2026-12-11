import { cn } from "../../utils";
import { handleSelectorOptionClick } from "@rnwonder/simple-datejs/datePicker";
import { SelectorOptionButton } from "../SelectorOptionButton";
import { defaultSelectorProps, SelectorTwoProps } from "../SelectorTwo";
import SelectorTwoYearOptions from "../SelectorTwoYearOptions";

function SelectorTwoArea(props: SelectorTwoProps) {
  const handleOptionClick = (index: number, value: string) => {
    handleSelectorOptionClick(index, value, props, () => {
      props.setSelectorTwoProps?.(defaultSelectorProps);
      props.setShowSelectorTwo?.(false);
      props.close?.();
    });
  };

  return (
    <div
      className={cn(`
        date-full-size-selector-area
        rn-z-50
        rn-flex
        rn-flex-col
        rn-justify-between
       
        rn-gap-y-4 
        rn-p-2
      `)}
    >
      {!props.useValueAsName && (
        <div
          className={cn(
            `
            date-month-full-size-selector-options-wrapper 
            rn-grid 
            rn-grid-cols-3 
            rn-gap-x-1 
            rn-gap-y-4
          `,
            props.monthYearOptionsWrapperClass,
          )}
        >
          {props.optionsArray?.map((month, index) => (
            <SelectorOptionButton
              key={index}
              {...props}
              value={month}
              index={index}
              className={cn(
                `
                  rn-p-2 
                  rn-text-sm
                `,
                props.className,
              )}
              handleOptionClick={handleOptionClick}
            />
          ))}
        </div>
      )}

      {props.useValueAsName &&
        props.yearArray?.map((yearData, index) => (
          <SelectorTwoYearOptions
            key={index}
            {...props}
            array={yearData}
            handleOptionClick={handleOptionClick}
          />
        ))}
    </div>
  );
}

export default SelectorTwoArea;
