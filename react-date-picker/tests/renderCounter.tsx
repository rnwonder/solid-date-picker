import { Profiler, memo } from "react";
import type { ComponentProps } from "react";
import type * as DatePickerDayModule from "../src/components/DatePickerDay";

/** Commits per day cell, keyed by ISO date. */
export const dayRenders = new Map<string, number>();

export const resetDayRenders = () => dayRenders.clear();

/**
 * Replaces DatePickerDay with a memoised wrapper that counts every commit of
 * a day cell (a prop change or a store update):
 *
 *   vi.mock("../src/components/DatePickerDay", async (importOriginal) => {
 *     const { mockDayRenders } = await import("./renderCounter");
 *     return mockDayRenders(await importOriginal());
 *   });
 *
 * (vi.mock is hoisted above the imports, so the factory imports this module.)
 */
export const mockDayRenders = (actual: typeof DatePickerDayModule) => {
  const { DatePickerDayView } = actual;
  type Props = ComponentProps<typeof DatePickerDayView>;
  const Counted = (props: Props) => {
    if (!props.isoDate) return <DatePickerDayView {...props} />;
    return (
      <Profiler
        id={props.isoDate}
        onRender={(id) => dayRenders.set(id, (dayRenders.get(id) ?? 0) + 1)}
      >
        <DatePickerDayView {...props} />
      </Profiler>
    );
  };
  return { ...actual, DatePickerDay: memo(Counted) };
};
