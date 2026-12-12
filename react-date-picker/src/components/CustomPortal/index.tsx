import { useRef, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../utils";
import { useClickOutside } from "../../utils/portal";

export interface ModalProps {
  children: any;
  isShown?: boolean;
  reference?: HTMLElement;
  /** Class for the portal's outer element. */
  className?: string;
  /** @deprecated Use `className`. */
  class?: string;
  setIsShown: (value: boolean) => void;
  onClose?: () => void;
  useRefWidth?: boolean;
  style?: CSSProperties | undefined;
  referenceId?: string;
  hideDefaultStyle?: boolean;
  onClickOutside?: (e?: Event) => void;
  ignoreClickOutside?: boolean;
  innerWrapperClass?: string;
  clickOutsideRef?: HTMLElement;
  onClickOutsideRef?: (e?: Event) => void;
  portalContainer?: HTMLElement;
}

const subscribeNoop = () => () => {};

export const CustomPortal = (props: ModalProps) => {
  // False on the server and while hydrating, so an open portal
  // (defaultOpen) first renders on the client after hydration and the first
  // client render matches the server HTML.
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  // Outside clicks of an extra element (`clickOutsideRef`).
  const outsideRef = useRef<HTMLElement | null>(null);
  outsideRef.current = props.clickOutsideRef ?? null;
  useClickOutside(
    outsideRef,
    (e) => {
      if (!props.isShown) return;
      if (props.ignoreClickOutside) return;
      if (props.onClickOutsideRef) {
        props.onClickOutsideRef(e);
        return;
      }
      props.setIsShown(false);
    },
    !!props.clickOutsideRef,
  );

  // Outside clicks of the portal content, while it is shown.
  const contentRef = useRef<HTMLDivElement>(null);
  useClickOutside(
    contentRef,
    (e) => {
      if (props.ignoreClickOutside) return;
      if (props.onClickOutside) {
        props.onClickOutside(e);
        return;
      }
      props.setIsShown(false);
      props.onClose && props.onClose();
    },
    !!props.isShown,
  );

  if (!props.isShown || !hydrated) return null;

  // Resolved when the portal renders (e.g. Popover creates #portal-island
  // before it opens).
  const mountElement =
    (props?.referenceId
      ? document.getElementById(props.referenceId)
      : props?.reference ||
        props.portalContainer ||
        document.getElementById("modal")) || document.body;

  return createPortal(
    <div
      ref={contentRef}
      className={cn(props.className, props.class) || undefined}
      style={{
        ...(props.useRefWidth &&
          (props.reference ||
            (props.referenceId &&
              document.getElementById(props.referenceId))) && {
            width: props.reference
              ? props.reference?.clientWidth + "px"
              : document.getElementById(props.referenceId || "")
                ? document.getElementById(props.referenceId || "")
                    ?.clientWidth + "px"
                : "",
            // Never narrower than the content (a calendar can't shrink).
            minWidth: "min-content",
          }),
        ...props.style,
      }}
    >
      <div
        className={cn(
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
            width: props.reference?.clientWidth + "px",
            minWidth: "min-content",
          }),
        }}
      >
        {props.children as ReactNode}
      </div>
    </div>,
    mountElement,
  );
};
