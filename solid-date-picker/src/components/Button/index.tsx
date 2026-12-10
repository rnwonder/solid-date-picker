import { Component, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cn } from "../../utils";

interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  class?: string;
  setHeight?: boolean;
  disabled?: boolean;
  style?: JSX.CSSProperties;
  selected?: boolean;
  noButtonAnimation?: boolean;
}

export const Button: Component<ButtonProps> = (props) => {
  // Component-only props must not reach the DOM as attributes.
  const rest = omit(
    props,
    "class",
    "children",
    "setHeight",
    "selected",
    "noButtonAnimation",
  );
  return (
    <button
      {...rest}
      class={cn(
        `
        rn-btn
        rn-btn-ghost
        ${props.setHeight ? "" : "rn-h-full"}
        ${props.selected ? "" : "dark:hover:rn-bg-dp-hover"}
        date-picker-main-btn
        rn-min-h-0
        rn-p-0
        motion-reduce:rn-no-animation
        motion-reduce:rn-transition-none
        disabled:rn-cursor-default
        `,
        {
          "rn-no-animation": props.noButtonAnimation,
        },
        props.class,
      )}
      data-type={"date-picker-main-btn"}
      type={"button"}
    >
      {props.children}
    </button>
  );
};
