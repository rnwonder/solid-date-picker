import { useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "../../hooks/useIsomorphicLayoutEffect";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
} from "react";
import { CustomPortal } from "../CustomPortal";
import { boolAttr, cn } from "../../utils";
import { PickerAnimation } from "../../interface/general";
import { smartDropDownPosition } from "@rnwonder/simple-datejs/utils";
import { alignDropdownX } from "../../utils/portal";

export type IPopOverSJContentPropType =
  ReactNode | (({ close }: { close: () => void }) => ReactNode);

export type IPopOverPositionX = "left" | "right" | "center";
export type IPopOverPositionY = "top" | "bottom" | "auto";

export interface PopoverProps {
  children: ReactNode;
  content: IPopOverSJContentPropType;
  positionX?: IPopOverPositionX;
  positionY?: IPopOverPositionY;
  useRefWidth?: boolean;
  isShown?: boolean;
  setIsShown?: (value: boolean) => void;
  onClickOutside?: (e?: Event, isShown?: (value: boolean) => void) => void;
  handleChildrenClick?: (setIsShown?: (value: boolean) => void) => void;
  className?: string;
  onOpen?: () => void;
  onClose?: () => void;
  zIndex?: number;
  width?: CSSProperties["width"];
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

const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])';

export const Popover = (props: PopoverProps) => {
  const [top, setTop] = useState<string | undefined>();
  const [left, setLeft] = useState<string | undefined>();
  const [popoverEl, setPopoverEl] = useState<HTMLDivElement | null>(null);
  // Which side of the trigger the popover opened on (exposed for themes).
  const [placement, setPlacement] = useState<"top" | "bottom">("bottom");
  const [elementEl, setElementEl] = useState<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  // Re-positions the popover shortly after opening, once its content is laid out.
  const [delayShown, setDelayShown] = useState(false);

  const isOpen = !!(props.isShown || shown);

  // Latest values for listeners and timers registered once.
  const latest = useRef({ props, isOpen, popoverEl, elementEl });
  latest.current = { props, isOpen, popoverEl, elementEl };

  const positionDropDown = (
    inputEl: HTMLElement | null,
    dropDownEl: HTMLElement | null,
    position: {
      x?: IPopOverPositionX;
      y?: IPopOverPositionY;
    },
  ) => {
    const { left: centerLeft, top } = smartDropDownPosition({
      inputRef: () => inputEl as any,
      dropDownRef: () => dropDownEl as any,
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

    const offset = latest.current.props.offset;
    let finalTop = top;
    if (inputEl && top) {
      const below =
        parseFloat(top) >= inputEl.getBoundingClientRect().bottom - 1;
      setPlacement(below ? "bottom" : "top");
      if (offset) {
        finalTop = `${parseFloat(top) + (below ? offset : -offset)}px`;
      }
    }
    setLeft(left);
    setTop(finalTop);
  };

  useEffect(() => {
    const onScroll = (e: Event) => {
      const { isOpen, popoverEl, elementEl, props } = latest.current;
      if (!isOpen) return;
      // Scrolling inside the popover (year list, time columns) doesn't move it.
      const target = e.target;
      if (target instanceof Element && popoverEl?.contains(target)) return;
      positionDropDown(elementEl, popoverEl, {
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
  }, []);

  useEffect(() => {
    if (isOpen) {
      const id = setTimeout(() => {
        setDelayShown(true);
      }, 100);
      return () => clearTimeout(id);
    }
    setDelayShown(false);
  }, [isOpen]);

  // Open/close animation (same as solid-ui / Ark UI: fade + zoom from 95%,
  // 150ms ease), run with the Web Animations API so it needs no stylesheet.
  const enteredElement = useRef<Element | undefined>(undefined);
  const exitAnimation = useRef<Animation | undefined>(undefined);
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
  // finishes, so the content is still in the DOM when the exit animation
  // starts.
  const [mountedFlag, setMounted] = useState(isOpen);
  if (isOpen && !mountedFlag) setMounted(true);
  const mounted = isOpen || (mountedFlag && animationsEnabled());

  useIsomorphicLayoutEffect(() => {
    const el = popoverEl;
    if (isOpen) {
      if (exitAnimation.current) {
        // Re-opened while closing: stop the exit and animate in again.
        exitAnimation.current.cancel();
        exitAnimation.current = undefined;
      }
      if (el && el !== enteredElement.current) {
        enteredElement.current = el;
        if (shouldAnimate(el)) {
          el.animate(enterKeyframes(), timing());
        }
      }
      return;
    }
    enteredElement.current = undefined;
    if (exitAnimation.current) return;
    if (!el || !el.isConnected || !shouldAnimate(el)) {
      setMounted(false);
      return;
    }
    const animation = el.animate(exitKeyframes(), {
      ...timing(),
      fill: "forwards",
    });
    exitAnimation.current = animation;
    animation.onfinish = () => {
      if (exitAnimation.current !== animation) return;
      exitAnimation.current = undefined;
      setMounted(false);
    };
  }, [isOpen, popoverEl]);

  // onOpen / onClose on changes only (never onClose before the first open).
  const lastOpen = useRef(false);
  useEffect(() => {
    if (lastOpen.current === isOpen) return;
    lastOpen.current = isOpen;
    if (isOpen) props.onOpen?.();
    else props.onClose?.();
  }, [isOpen]);

  // Reposition whenever the popover opens or its elements / position props
  // change, and again once its content has had time to lay out.
  const positionX = props.positionX || "center";
  const positionY = props.positionY || "auto";
  useIsomorphicLayoutEffect(() => {
    if (!isOpen) return;
    positionDropDown(elementEl, popoverEl, { x: positionX, y: positionY });
  }, [isOpen, elementEl, popoverEl, positionX, positionY]);

  useIsomorphicLayoutEffect(() => {
    if (!delayShown) return;
    positionDropDown(elementEl, popoverEl, { x: positionX, y: positionY });
  }, [delayShown, elementEl, popoverEl, positionX, positionY]);

  // Re-position when the popover's size changes while open (e.g. switching
  // between day / month / year views changes its width).
  const observed = isOpen ? popoverEl : null;
  useEffect(() => {
    const el = observed;
    if (!el || typeof ResizeObserver === "undefined") return;
    let first = true;
    const observer = new ResizeObserver(() => {
      // The initial callback fires on observe(); positioning already ran.
      if (first) {
        first = false;
        return;
      }
      const { props, elementEl } = latest.current;
      positionDropDown(elementEl, el, {
        y: props.positionY || "auto",
        x: props.positionX || "center",
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [observed]);

  // Create the shared portal target right away (not after mount) so a popover
  // that is open on mount (defaultOpen) renders into it.
  if (
    typeof document !== "undefined" &&
    !props.portalContainer &&
    !document.getElementById("portal-island")
  ) {
    const div = document.createElement("div");
    div.id = "portal-island";
    document.body.appendChild(div);
  }

  const setIsShown = props.setIsShown || setShown;

  const handleElementClick = () => {
    if (props.handleChildrenClick) {
      props.handleChildrenClick(setIsShown);
      return;
    }
    if (props.setIsShown) {
      props.setIsShown(!props.isShown);
    } else {
      setShown(!shown);
    }
  };

  // --- keyboard focus -------------------------------------------------------
  // The popover lives in a portal at the end of the page, so Tab from the
  // trigger never reaches it. ArrowDown on the trigger opens the popover (like
  // a click) and moves focus into it; closing it from the keyboard gives focus
  // back to the trigger.
  const returnFocusTo = useRef<HTMLElement | undefined>(undefined);
  // Whether the last interaction inside the popover was a key press.
  const keyboardInside = useRef(false);

  const focusInto = (el: HTMLElement) => {
    const target =
      // The roving tab stop (selected day, clock face), else the first control.
      el.querySelector<HTMLElement>('[tabindex="0"]:not(:disabled)') ||
      el.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  };

  // Keep Tab inside the open popover (it is a modal dialog): Tab on the last
  // control goes to the first, Shift+Tab on the first goes to the last.
  const trapTab = (e: ReactKeyboardEvent) => {
    if (e.key !== "Tab" || e.defaultPrevented || props.trapFocus === false) {
      return;
    }
    const el = popoverEl;
    if (!el) return;
    const items = Array.from(
      el.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((item) => item.tabIndex >= 0 && item.getClientRects().length > 0);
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

  // The content renders after opening, so wait for it.
  const focusPopoverSoon = (attempt = 0) => {
    setTimeout(
      () => {
        const el = latest.current.popoverEl;
        if (el?.isConnected) {
          focusInto(el);
          return;
        }
        if (attempt < 5) focusPopoverSoon(attempt + 1);
      },
      attempt === 0 ? 0 : 30,
    );
  };

  const handleTriggerKeyDown = (e: ReactKeyboardEvent) => {
    if (e.defaultPrevented) return;
    // Tab from the trigger while open moves into the popover (it renders at
    // the end of the page, so the browser would skip it).
    const tabIn = e.key === "Tab" && !e.shiftKey && isOpen;
    if (e.key !== "ArrowDown" && !tabIn) return;
    const target = e.target;
    if (
      !(target instanceof HTMLInputElement) &&
      !(target instanceof HTMLButtonElement)
    ) {
      return;
    }
    if (!elementEl?.contains(target)) return;
    e.preventDefault();
    returnFocusTo.current = target;
    if (!isOpen) handleElementClick();
    focusPopoverSoon();
  };

  // Closing from the keyboard while focus is inside the popover: move focus
  // to the trigger first, otherwise it is lost when the content unmounts.
  const restoreFocus = () => {
    const { popoverEl: el, elementEl: trigger } = latest.current;
    if (!keyboardInside.current || !el?.contains(document.activeElement)) {
      return;
    }
    const back = returnFocusTo.current;
    const target =
      back?.isConnected && trigger?.contains(back)
        ? back
        : trigger?.querySelector<HTMLElement>(
            "input:not(:disabled), button:not(:disabled)",
          );
    target?.focus();
  };

  const handleClose = () => {
    restoreFocus();
    if (latest.current.props.setIsShown) {
      latest.current.props.setIsShown(false);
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
          (props.isShown || shown)
        ) {
          handleClose();
        }
      }}
    >
      <div
        style={{
          ...(props.width && { width: props.width || "100%" }),
        }}
        className={cn(props.className)}
        ref={setElementEl}
        onClick={handleElementClick}
        onKeyDown={handleTriggerKeyDown}
      >
        {props.children}
      </div>

      <CustomPortal
        setIsShown={setIsShown}
        isShown={mounted}
        {...(props.portalContainer
          ? { portalContainer: props.portalContainer }
          : { referenceId: "portal-island" })}
        hideDefaultStyle
        onClickOutside={
          props.onClickOutside
            ? (e) => props.onClickOutside?.(e, setIsShown)
            : undefined
        }
        reference={elementEl ?? undefined}
        useRefWidth={props.useRefWidth}
        style={{
          zIndex: props.zIndex || 1000,
          position: "fixed",
          ...(top && { top }),
          ...(left && { left }),
        }}
      >
        <div
          ref={setPopoverEl}
          id={props.id}
          role="dialog"
          aria-modal={boolAttr(props.trapFocus !== false)}
          aria-label={props.ariaLabel}
          data-state={isOpen ? "open" : "closed"}
          data-placement={placement}
          onKeyDown={(e) => {
            keyboardInside.current = true;
            trapTab(e);
          }}
          onPointerDown={() => {
            keyboardInside.current = false;
          }}
        >
          <div className={cn(props.contentClassName)}>{renderContent()}</div>
        </div>
      </CustomPortal>
    </div>
  );
};
