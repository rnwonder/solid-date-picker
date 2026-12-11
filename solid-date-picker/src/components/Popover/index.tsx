import {
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  Setter,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { CustomPortal } from "../CustomPortal";
import { boolAttr, cn } from "../../utils";
import { PickerAnimation } from "../../interface/general";
import { smartDropDownPosition } from "@rnwonder/simple-datejs/utils";
import { alignDropdownX } from "../../utils/portal";

export type IPopOverSJContentPropType =
  | JSX.Element
  | (({ close }: { close: () => void }) => JSX.Element);

export type IPopOverPositionX = "left" | "right" | "center";
export type IPopOverPositionY = "top" | "bottom" | "auto";

export interface PopoverProps {
  children: JSX.Element;
  content: IPopOverSJContentPropType;
  positionX?: IPopOverPositionX;
  positionY?: IPopOverPositionY;
  useRefWidth?: boolean;
  isShown?: boolean;
  setIsShown?: Setter<boolean>;
  onClickOutside?: (e?: Event, isShown?: Setter<boolean>) => void;
  handleChildrenClick?: (setIsShown?: Setter<boolean>) => void;
  className?: string;
  onOpen?: () => void;
  onClose?: () => void;
  zIndex?: number;
  width?: JSX.CSSProperties["width"];
  contentClassName?: string;
  portalContainer?: HTMLElement;
  disableOpenAnimation?: boolean;
  /** Open/close animation settings. */
  animation?: PickerAnimation;
  /** Gap in px between the trigger and the popover (default 0). */
  offset?: number;
  /** Close with Escape (default true). */
  closeOnEscape?: boolean;
  /** Accessible name of the popover (it has role="dialog"). */
  ariaLabel?: string;
  /** id of the popover element, for aria-controls on the trigger. */
  id?: string;
  /**
   * Keep Tab inside the open popover (default true). When false, Tab can
   * leave it and the popover is not marked aria-modal.
   */
  trapFocus?: boolean;
}

const POPOVER_ENTER_KEYFRAMES: Keyframe[] = [
  { opacity: 0, transform: "scale(0.95)" },
  { opacity: 1, transform: "scale(1)" },
];
const POPOVER_EXIT_KEYFRAMES: Keyframe[] = [
  { opacity: 1, transform: "scale(1)" },
  { opacity: 0, transform: "scale(0.95)" },
];
const POPOVER_ANIMATION_TIMING: KeyframeAnimationOptions = {
  duration: 150,
  easing: "ease",
};

export const Popover = (props: PopoverProps) => {
  const [top, setTop] = createSignal<string | undefined>();
  const [left, setLeft] = createSignal<string | undefined>();
  const [popoverRef, setPopoverRef] = createSignal<any>();
  // Which side of the trigger the popover opened on (exposed for themes).
  const [placement, setPlacement] = createSignal<"top" | "bottom">("bottom");
  const [elementRef, setElementRef] = createSignal<any>();
  const [shown, setShown] = createSignal(false);

  // Re-positions the popover shortly after opening, once its content is laid out.
  const [delayShown, setDelayShown] = createSignal(false);

  // Plain flag (not reactive): only used to skip onClose before the first open.
  let hasOpen = false;

  // Callers pass the elements and position they read in a tracking scope
  // (effect compute or event handler).
  const positionDropDown = (
    inputEl: any,
    dropDownEl: any,
    position: {
      x?: IPopOverPositionX;
      y?: IPopOverPositionY;
    },
  ) => {
    const { left: centerLeft, top } = smartDropDownPosition({
      inputRef: () => inputEl,
      dropDownRef: () => dropDownEl,
      positionX: position.x,
      positionY: position.y,
    });
    const left = alignDropdownX(
      position.x,
      inputEl?.getBoundingClientRect(),
      dropDownEl?.offsetWidth ?? 0,
      window.innerWidth,
      centerLeft,
    );

    let finalTop = top;
    if (inputEl && top) {
      const below = parseFloat(top) >= inputEl.getBoundingClientRect().bottom - 1;
      setPlacement(below ? "bottom" : "top");
      if (props.offset) {
        finalTop = `${parseFloat(top) + (below ? props.offset : -props.offset)}px`;
      }
    }
    setLeft(left);
    setTop(finalTop);
  };

  const isOpen = createMemo(() => !!(props.isShown || shown()));

  onSettled(() => {
    const onScroll = (e: Event) => {
      if (!isOpen()) return;
      // Scrolling inside the popover (year list, time columns) doesn't move it.
      const target = e.target;
      if (target instanceof Element && popoverRef()?.contains(target)) return;
      positionDropDown(elementRef(), popoverRef(), {
        y: props.positionY || "auto",
        x: props.positionX || "center",
      });
    };
    // Capture: scroll events don't bubble, so this also catches scrolling
    // inside any container (a modal, a scrollable panel), not only the page.
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  });

  createEffect(isOpen, (open) => {
    if (open) {
      const id = setTimeout(() => {
        setDelayShown(true);
      }, 100);
      return () => clearTimeout(id);
    }
    setDelayShown(false);
  });

  // Open/close animation (same as solid-ui / Ark UI: fade + zoom from 95%,
  // 150ms ease), run with the Web Animations API so it needs no stylesheet.
  let enteredElement: Element | undefined;
  let exitAnimation: Animation | undefined;
  const animationsEnabled = () =>
    !props.disableOpenAnimation &&
    typeof Element !== "undefined" &&
    typeof Element.prototype.animate === "function" &&
    !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const shouldAnimate = (el: Element) => !!el && animationsEnabled();
  const timing = (): KeyframeAnimationOptions => ({
    duration: props.animation?.duration ?? POPOVER_ANIMATION_TIMING.duration,
    easing: props.animation?.easing ?? POPOVER_ANIMATION_TIMING.easing,
  });
  const enterKeyframes = () =>
    props.animation?.enterKeyframes ?? POPOVER_ENTER_KEYFRAMES;
  const exitKeyframes = () =>
    props.animation?.exitKeyframes ??
    (props.animation?.enterKeyframes
      ? [...props.animation.enterKeyframes].reverse()
      : POPOVER_EXIT_KEYFRAMES);

  // Mounted while open, and (when animating) until the closing animation
  // finishes. Derived in the same flush as isOpen so the content is still in
  // the DOM when the exit animation starts.
  const [mounted, setMounted] = createSignal<boolean>(
    (prev) => isOpen() || (!!prev && animationsEnabled()),
  );

  createEffect(
    () => ({ open: isOpen(), el: popoverRef() as HTMLElement | undefined }),
    ({ open, el }) => {
      if (open) {
        if (exitAnimation) {
          // Re-opened while closing: stop the exit and animate in again.
          exitAnimation.cancel();
          exitAnimation = undefined;
        }
        if (el && el !== enteredElement) {
          enteredElement = el;
          if (shouldAnimate(el)) {
            el.animate(enterKeyframes(), timing());
          }
        }
        return;
      }
      enteredElement = undefined;
      if (exitAnimation) return;
      if (!el || !el.isConnected || !shouldAnimate(el)) {
        setMounted(false);
        return;
      }
      const animation = el.animate(exitKeyframes(), {
        ...timing(),
        fill: "forwards",
      });
      exitAnimation = animation;
      animation.onfinish = () => {
        if (exitAnimation !== animation) return;
        exitAnimation = undefined;
        setMounted(false);
      };
    },
  );

  createEffect(isOpen, (open) => {
    if (!open && hasOpen) {
      props.onClose?.();
      return;
    }

    if (open) {
      props.onOpen?.();
      hasOpen = true;
    }
  });

  // Reposition whenever the popover opens or its refs / position props change.
  createEffect(
    () =>
      isOpen() && {
        inputEl: elementRef(),
        dropDownEl: popoverRef(),
        x: props.positionX || "center",
        y: props.positionY || "auto",
      },
    (state) => {
      if (state) positionDropDown(state.inputEl, state.dropDownEl, state);
    },
  );

  createEffect(
    () =>
      delayShown() && {
        inputEl: elementRef(),
        dropDownEl: popoverRef(),
        x: props.positionX || "center",
        y: props.positionY || "auto",
      },
    (state) => {
      if (state) positionDropDown(state.inputEl, state.dropDownEl, state);
    },
  );

  // Re-position when the popover's size changes while open (e.g. switching
  // between day / month / year views changes its width).
  createEffect(
    () => (isOpen() ? (popoverRef() as HTMLElement | undefined) : undefined),
    (el) => {
      if (!el || typeof ResizeObserver === "undefined") return;
      let first = true;
      const observer = new ResizeObserver(() => {
        // The initial callback fires on observe(); positioning already ran.
        if (first) {
          first = false;
          return;
        }
        positionDropDown(elementRef(), el, {
          y: props.positionY || "auto",
          x: props.positionX || "center",
        });
      });
      observer.observe(el);
      return () => observer.disconnect();
    },
  );

  // Create the shared portal target right away (not after mount) so a popover
  // that is open on mount (defaultOpen) renders into it.
  if (
    typeof document !== "undefined" &&
    !untrack(() => props.portalContainer) &&
    !document.getElementById("portal-island")
  ) {
    const div = document.createElement("div");
    div.id = "portal-island";
    document.body.appendChild(div);
  }

  const handleElementClick = () => {
    if (props.handleChildrenClick) {
      props.handleChildrenClick(props.setIsShown || setShown);
      return;
    }
    if (props.setIsShown) {
      props.setIsShown(!props.isShown);
    } else {
      setShown(!shown());
    }
  };

  // --- keyboard focus -------------------------------------------------------
  // The popover lives in a portal at the end of the page, so Tab from the
  // trigger never reaches it. ArrowDown on the trigger opens the popover (like
  // a click) and moves focus into it; closing it from the keyboard gives focus
  // back to the trigger.
  let returnFocusTo: HTMLElement | undefined;
  // Whether the last interaction inside the popover was a key press.
  let keyboardInside = false;

  const FOCUSABLE =
    'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])';

  const focusInto = (el: HTMLElement) => {
    const target =
      // The roving tab stop (selected day, clock face), else the first control.
      el.querySelector<HTMLElement>('[tabindex="0"]:not(:disabled)') ||
      el.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  };

  // Keep Tab inside the open popover (it is a modal dialog): Tab on the last
  // control goes to the first, Shift+Tab on the first goes to the last.
  const trapTab = (e: KeyboardEvent) => {
    if (e.key !== "Tab" || e.defaultPrevented || props.trapFocus === false) {
      return;
    }
    const el = popoverRef() as HTMLElement | undefined;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (item) => item.tabIndex >= 0 && item.getClientRects().length > 0,
    );
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    const outside = !el.contains(active);
    if (e.shiftKey && (active === first || outside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || outside)) {
      e.preventDefault();
      first.focus();
    }
  };

  // The content renders in a microtask after opening, so wait for it.
  const focusPopoverSoon = (attempt = 0) => {
    setTimeout(
      () => {
        const el = popoverRef() as HTMLElement | undefined;
        if (el?.isConnected) {
          focusInto(el);
          return;
        }
        if (attempt < 5) focusPopoverSoon(attempt + 1);
      },
      attempt === 0 ? 0 : 30,
    );
  };

  const handleTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented) return;
    // Tab from the trigger while open moves into the popover (it renders at
    // the end of the page, so the browser would skip it).
    const tabIn = e.key === "Tab" && !e.shiftKey && isOpen();
    if (e.key !== "ArrowDown" && !tabIn) return;
    const target = e.target;
    if (
      !(target instanceof HTMLInputElement) &&
      !(target instanceof HTMLButtonElement)
    ) {
      return;
    }
    if (!elementRef()?.contains(target)) return;
    e.preventDefault();
    returnFocusTo = target;
    if (!isOpen()) handleElementClick();
    focusPopoverSoon();
  };

  // Closing from the keyboard while focus is inside the popover: move focus
  // to the trigger first, otherwise it is lost when the content unmounts.
  const restoreFocus = () => {
    const el = popoverRef() as HTMLElement | undefined;
    if (!keyboardInside || !el?.contains(document.activeElement)) return;
    const trigger = elementRef() as HTMLElement | undefined;
    const target =
      returnFocusTo?.isConnected && trigger?.contains(returnFocusTo)
        ? returnFocusTo
        : trigger?.querySelector<HTMLElement>(
            "input:not(:disabled), button:not(:disabled)",
          );
    target?.focus();
  };

  const handleClose = () => {
    restoreFocus();
    if (props.setIsShown) {
      props.setIsShown(false);
    } else {
      setShown(false);
    }
  };

  const renderContent = () => {
    if (typeof props.content === "function") {
      const content = props.content({ close: handleClose });
      return <div data-type="dropdown">{content}</div>;
    }

    return <div data-type="dropdown">{props.content}</div>;
  };

  return (
    <div
      onKeyUp={(e) => {
        if (
          e.key === "Escape" &&
          props.closeOnEscape !== false &&
          (props.isShown || shown())
        ) {
          handleClose();
        }
      }}
    >
      <div
        style={{
          ...(props.width && { width: props.width || "100%" }),
        }}
        class={cn(props.className)}
        ref={setElementRef}
        onClick={handleElementClick}
        onKeyDown={handleTriggerKeyDown}
      >
        {props.children}
      </div>

      <CustomPortal
        setIsShown={props.setIsShown || setShown}
        isShown={mounted()}
        {...(props.portalContainer
          ? { portalContainer: props.portalContainer }
          : { referenceId: "portal-island" })}
        hideDefaultStyle
        onClickOutside={
          props.onClickOutside
            ? (e) => props.onClickOutside?.(e, props.setIsShown || setShown)
            : undefined
        }
        reference={elementRef}
        useRefWidth={props.useRefWidth}
        style={{
          "z-index": props.zIndex || 1000,
          position: "fixed",
          ...(top() && { top: top() }),
          ...(left() && { left: left() }),
        }}
      >
        <div
          ref={setPopoverRef}
          id={props.id}
          role="dialog"
          aria-modal={boolAttr(props.trapFocus !== false)}
          aria-label={props.ariaLabel}
          data-state={isOpen() ? "open" : "closed"}
          data-placement={placement()}
          onKeyDown={(e) => {
            keyboardInside = true;
            trapTab(e);
          }}
          onPointerDown={() => {
            keyboardInside = false;
          }}
        >
          <div class={cn(props.contentClassName)}>
            {renderContent()}
          </div>
        </div>
      </CustomPortal>
    </div>
  );
};
