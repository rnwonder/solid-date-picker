import { act } from "react";
import { expect, test, vi } from "vitest";
import { TimeClock } from "../src/components/TimeClock";
import { $, mount, press } from "./helpers";

// Counts commits per clock number (keyed by data-value): a memoised wrapper
// around the real (memoised) TimeNumber, so a commit is counted only when the
// number's props changed.
const renders = vi.hoisted(() => new Map<number, number>());
vi.mock("../src/components/TimeNumber", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../src/components/TimeNumber")>();
  const { Profiler, memo } = await import("react");
  type Props = Parameters<typeof actual.TimeNumber>[0];
  const Counted = (props: Props) => (
    <Profiler
      id={String(props.dataValue)}
      onRender={() =>
        renders.set(props.dataValue, (renders.get(props.dataValue) ?? 0) + 1)
      }
    >
      <actual.TimeNumber {...props} />
    </Profiler>
  );
  return { ...actual, TimeNumber: memo(Counted) };
});

test("moving the hand re-renders only the two numbers whose selection changed", () => {
  mount(<TimeClock />);
  act(() => {
    $(".time-analog-wrapper")!.focus();
  });
  press("ArrowUp");
  expect($('[data-time-analog-number][data-value="1"]')!.dataset.selected).toBe(
    "true",
  );

  renders.clear();
  press("ArrowUp");

  expect($('[data-time-analog-number][data-value="2"]')!.dataset.selected).toBe(
    "true",
  );
  expect([...renders.keys()].sort((a, b) => a - b)).toEqual([1, 2]);
});
