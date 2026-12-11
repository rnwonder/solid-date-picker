import { useCallback, useState } from "react";

const sameDeps = (a: readonly unknown[], b: readonly unknown[]) =>
  a.length === b.length && a.every((dep, i) => Object.is(dep, b[i]));

/**
 * State that starts at (and follows) `source`, and can be overwritten until
 * `source` changes again (Solid's writable derived signal). With `deps`, it
 * goes back to `source` whenever any of them changes (compared with
 * Object.is), even if `source` itself is the same.
 */
export const useWritableDerived = <T>(
  source: T,
  deps: readonly unknown[] = [source],
) => {
  const [state, setState] = useState({ deps, value: source });
  let current = state;
  if (!sameDeps(state.deps, deps)) {
    current = { deps, value: source };
    setState(current);
  }
  const set = useCallback((value: T | ((prev: T) => T)) => {
    setState((prev) => ({
      deps: prev.deps,
      value:
        typeof value === "function"
          ? (value as (prev: T) => T)(prev.value)
          : value,
    }));
  }, []);
  return [current.value, set] as const;
};
