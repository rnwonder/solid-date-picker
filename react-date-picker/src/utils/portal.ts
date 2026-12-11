import { useEffect, useRef } from "react";
import type { RefObject } from "react";

/**
 * Whether the event happened inside `el`. Uses the event path captured at
 * dispatch time, so it stays correct if React has already re-rendered and
 * detached the target node by the time the event reaches `document`.
 */
export const isEventInside = (e: Event, el: Node) =>
  e.composedPath().includes(el) || el.contains(e.target as Node);

/**
 * Calls `handler` for clicks outside `ref`'s element while `enabled` (a
 * document `click` listener, as in Solid). Listening to `click`, not
 * `pointerdown`, lets a trigger's own click toggle first: on pointerdown the
 * outside handler would close the element before the trigger's click, which
 * would then open it again. The listener is registered on the next
 * macrotask, so the click that opened the element is never counted as
 * "outside", and removed on cleanup.
 */
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  handler: (e: Event) => void,
  enabled: boolean,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    const onClick = (e: Event) => {
      const el = ref.current;
      if (el && !isEventInside(e, el)) handlerRef.current(e);
    };
    let added = false;
    const id = setTimeout(() => {
      document.addEventListener("click", onClick);
      added = true;
    });
    return () => {
      clearTimeout(id);
      if (added) document.removeEventListener("click", onClick);
    };
  }, [ref, enabled]);
}
