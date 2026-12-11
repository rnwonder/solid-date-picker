import { onCleanup } from "solid-js";

export type ClickOutsideAccessor = (
  e: MouseEvent,
) => ((e: MouseEvent) => void) | void;

/**
 * Adds a document click listener on the next macrotask. Solid 2.0 renders in a
 * microtask, which can run while the click that opened the element is still
 * bubbling; deferring keeps that opening click from counting as "outside".
 * Returns a function that removes the listener.
 */
function listenForBodyClick(onClick: (e: MouseEvent) => void) {
  let added = false;
  const id = setTimeout(() => {
    document.addEventListener("click", onClick);
    added = true;
  });
  return () => {
    clearTimeout(id);
    if (added) document.removeEventListener("click", onClick);
  };
}

/**
 * Whether the click happened inside `el`. Uses the event path captured at
 * dispatch time, so it stays correct if Solid has already re-rendered and
 * detached the clicked node by the time the event reaches `document.body`.
 */
export const isEventInside = (e: Event, el: Node) =>
  e.composedPath().includes(el) || el.contains(e.target as Node);

/**
 * Listens for clicks outside `el` and returns a function that removes the listener.
 */
export function clickOutsideSJ(
  el: HTMLElement,
  accessor: ClickOutsideAccessor,
) {
  return listenForBodyClick(
    (e) => !isEventInside(e, el) && accessor(e)?.(e),
  );
}

/**
 * Ref factory (Solid 2.0 replacement for the `use:clickOutside` directive).
 * Must be called in an owned scope (component body or JSX) so the listener is
 * removed when the owner is disposed.
 */
export function clickOutsideRef(handler: (e: MouseEvent) => void) {
  let el: HTMLElement | undefined;
  onCleanup(
    listenForBodyClick((e) => {
      if (el && !isEventInside(e, el)) handler(e);
    }),
  );
  return (node: HTMLElement) => {
    el = node;
  };
}

/**
 * Horizontal position of a popover. "left" / "right" line its left / right
 * edge up with the input's (kept inside the window); "center" keeps the
 * position computed by smartDropDownPosition.
 */
export const alignDropdownX = (
  positionX: "left" | "right" | "center" | undefined,
  inputRect: { left: number; right: number } | undefined,
  width: number,
  windowWidth: number,
  centerLeft: string | undefined,
): string | undefined => {
  if ((positionX !== "left" && positionX !== "right") || !inputRect) {
    return centerLeft;
  }
  const left = positionX === "left" ? inputRect.left : inputRect.right - width;
  const max = Math.max(0, windowWidth - width);
  return `${Math.min(Math.max(0, left), max)}px`;
};
