import type { ButtonHTMLAttributes, CSSProperties } from "react";
import { cn } from "../../utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  setHeight?: boolean;
  disabled?: boolean;
  style?: CSSProperties;
  selected?: boolean;
  noButtonAnimation?: boolean;
}

export const Button = (props: ButtonProps) => {
  // Component-only props must not reach the DOM as attributes.
  const {
    className,
    children,
    setHeight,
    selected,
    noButtonAnimation,
    ...rest
  } = props;
  return (
    <button
      {...rest}
      className={cn(
        `
        rn-btn
        rn-btn-ghost
        ${setHeight ? "" : "rn-h-full"}
        ${selected ? "" : "dark:hover:rn-bg-dp-hover"}
        date-picker-main-btn
        rn-min-h-0
        rn-p-0
        motion-reduce:rn-no-animation
        motion-reduce:rn-transition-none
        disabled:rn-cursor-default
        `,
        {
          "rn-no-animation": noButtonAnimation,
        },
        className,
      )}
      data-type={"date-picker-main-btn"}
      type={"button"}
    >
      {children}
    </button>
  );
};
