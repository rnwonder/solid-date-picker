import { useCallback, useRef } from "react";
import type { ForwardedRef } from "react";

/**
 * One callback ref for the calendar's root element that fills both the
 * forwarded `ref` and the `setRef` prop (Solid's `ref` accessor reads what
 * `setRef` wrote: the date-picker-wrapper element).
 */
export const useRootRef = <T>(
  ref: ForwardedRef<T>,
  setRef?: (value: T | null) => void,
) => {
  const latestSetRef = useRef(setRef);
  latestSetRef.current = setRef;
  return useCallback(
    (el: T | null) => {
      latestSetRef.current?.(el);
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
};
