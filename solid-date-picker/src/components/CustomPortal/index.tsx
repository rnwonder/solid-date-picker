import {
  Component,
  Setter,
  Show,
  Accessor,
  createEffect,
  createMemo,
} from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import { clickOutsideRef, clickOutsideSJ, cn } from "../../utils";
export interface ModalProps {
  children: any;
  isShown?: boolean;
  reference?: Accessor<HTMLElement | undefined>;
  class?: string;
  setIsShown: Setter<boolean>;
  onClose?: () => void;
  useRefWidth?: boolean;
  style?: JSX.CSSProperties | undefined;
  referenceId?: string;
  hideDefaultStyle?: boolean;
  onClickOutside?: (e?: MouseEvent) => void;
  ignoreClickOutside?: boolean;
  innerWrapperClass?: string;
  clickOutsideRef?: Accessor<HTMLElement | undefined>;
  onClickOutsideRef?: (e?: MouseEvent) => void;
  portalContainer?: HTMLElement;
}

export const CustomPortal: Component<ModalProps> = (props) => {
  createEffect(
    () => props.clickOutsideRef?.(),
    (el) => {
      if (!el) return;
      return clickOutsideSJ(el, (e) => {
        if (!props.isShown) return;
        if (props.ignoreClickOutside) return;
        if (props.onClickOutsideRef) {
          props.onClickOutsideRef(e);
          return;
        }
        props.setIsShown(false);
      });
    },
  );
  const mountElement = createMemo(
    () =>
      (props?.referenceId
        ? document.getElementById(props.referenceId)
        : props?.reference?.() ||
          props.portalContainer ||
          document.getElementById("modal")) || undefined,
    // Lazy: resolve the mount element only when the portal first renders
    // (e.g. Popover creates #portal-island after it settles).
    { lazy: true },
  );

  return (
    <Show when={props.isShown} keyed>
      <Portal mount={mountElement()}>
        <div
          ref={clickOutsideRef((e) => {
            if (props.ignoreClickOutside) return;
            if (props.onClickOutside) {
              props.onClickOutside(e);
              return;
            }
            props.setIsShown(false);
            props.onClose && props.onClose();
          })}
          class={props.class}
          style={{
            ...(props.useRefWidth &&
              (props.reference?.() ||
                (props.referenceId &&
                  document.getElementById(props.referenceId))) && {
                width: props.reference?.()
                  ? props.reference?.()?.clientWidth + "px"
                  : document.getElementById(props.referenceId || "")
                    ? document.getElementById(props.referenceId || "")
                        ?.clientWidth + "px"
                    : "",
                // Never narrower than the content (a calendar can't shrink).
                "min-width": "min-content",
              }),
            ...props.style,
          }}
        >
          <div
            class={cn(
              {
                [`
                    rn-absolute
                    rn-z-10
                    rn-flex
                    rn-w-full
                    rn-flex-col
                    rn-bg-transparent
                `]: !props.hideDefaultStyle,
              },
              props.innerWrapperClass,
            )}
            style={{
              ...(props.useRefWidth && {
                width: props.reference?.()?.clientWidth + "px",
                "min-width": "min-content",
              }),
            }}
          >
            {props.children}
          </div>
        </div>
      </Portal>
    </Show>
  );
};
