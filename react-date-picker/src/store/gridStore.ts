import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { HoverRangeValue } from "../interface/general";
import { shallowEqual } from "../utils";

/**
 * Transient day-grid state that changes on pointer or keyboard movement. It
 * lives outside React state so that hovering only re-renders the cells whose
 * answer changes (each cell reads it with useGridSelector). One store per
 * DatePicker instance: `const [store] = useState(createGridStore)`.
 */
export interface GridStore {
  getHover(): HoverRangeValue;
  setHover(value: HoverRangeValue): void;
  getFocus(): string | undefined;
  setFocus(iso: string | undefined): void;
  subscribe(fn: () => void): () => void;
}

export const createGridStore = (): GridStore => {
  let hover: HoverRangeValue = {};
  let focus: string | undefined;
  const listeners = new Set<() => void>();
  // Listeners are told once, on the next microtask, however many writes came
  // before it. Moving the pointer to the next day writes twice (hover end on
  // the old day, then hover on the new one); notifying for the in-between
  // value would schedule a render for every cell it touches. Reads
  // (getHover / getFocus) are current immediately.
  let scheduled = false;
  const notify = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      listeners.forEach((fn) => fn());
    });
  };
  return {
    getHover: () => hover,
    setHover: (value) => {
      hover = value;
      notify();
    },
    getFocus: () => focus,
    setFocus: (iso) => {
      if (iso === focus) return;
      focus = iso;
      notify();
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
};

const isEqual = (a: unknown, b: unknown) =>
  Object.is(a, b) ||
  (typeof a === "object" &&
    a !== null &&
    typeof b === "object" &&
    b !== null &&
    shallowEqual(a, b));

/**
 * Reads a value derived from the store. The component re-renders only when
 * the selected value changes (compared shallowly, so a selector may return a
 * flat object).
 */
export const useGridSelector = <T>(
  store: GridStore,
  select: (s: GridStore) => T,
): T => {
  // The value last rendered, and the last value computed. Comparing with the
  // rendered value first matters when the store changes several times before
  // React renders (hover end then hover start in one pointer move): an
  // intermediate value must not make the final, unchanged one look new.
  const rendered = useRef<{ value: T } | null>(null);
  const computed = useRef<{ value: T } | null>(null);
  const getSnapshot = () => {
    const next = select(store);
    for (const cached of [rendered.current, computed.current]) {
      if (cached && isEqual(cached.value, next)) return cached.value;
    }
    computed.current = { value: next };
    return next;
  };
  const value = useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
  useLayoutEffect(() => {
    rendered.current = { value };
  });
  return value;
};
