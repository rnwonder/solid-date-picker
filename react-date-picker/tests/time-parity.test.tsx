import { afterEach, beforeEach, test, vi } from "vitest";
import { TimeClock } from "../src/components/TimeClock";
import { mount, settle } from "./helpers";
import { expectSameDom } from "./parity";

// Same props as solid-date-picker/tests/dom-fixtures.test.tsx.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 9, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

test("timeclock-analog", async () => {
  const container = mount(<TimeClock />);
  await settle();
  expectSameDom("timeclock-analog", container);
});

test("timeclock-columns", async () => {
  const container = mount(<TimeClock variant="columns" />);
  await settle();
  expectSameDom("timeclock-columns", container);
});
