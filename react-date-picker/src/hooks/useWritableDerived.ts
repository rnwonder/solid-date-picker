import { useCallback, useState } from "react";

/**
 * State that starts at (and follows) `source`, and can be overwritten until
 * `source` changes again (Solid's writable derived signal).
 */
export const useWritableDerived = <T>(source: T) => {
  const [state, setState] = useState({ source, value: source });
  let current = state;
  if (!Object.is(state.source, source)) {
    current = { source, value: source };
    setState(current);
  }
  const set = useCallback((value: T | ((prev: T) => T)) => {
    setState((prev) => ({
      source: prev.source,
      value:
        typeof value === "function"
          ? (value as (prev: T) => T)(prev.value)
          : value,
    }));
  }, []);
  return [current.value, set] as const;
};
