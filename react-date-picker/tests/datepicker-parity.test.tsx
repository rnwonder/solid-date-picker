import { afterEach, beforeEach, test, vi } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import { mount, openCalendar, settle } from "./helpers";
import { expectSameDom } from "./parity";

// Same props as solid-date-picker/tests/dom-fixtures.test.tsx.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 9, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

test("datepicker-closed", async () => {
  const container = mount(<DatePickerGroup inputProps={{ id: "p" }} />);
  await settle();
  expectSameDom("datepicker-closed", container);
});

test("datepicker-open", async () => {
  mount(<DatePickerGroup inputProps={{ id: "p" }} />);
  await settle();
  await openCalendar("p");
  expectSameDom("datepicker-open", document.body);
});
