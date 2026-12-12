import { act } from "react";
import { afterEach, beforeEach, test, vi } from "vitest";
import Calendar from "../src/components/CalendarExport";
import MonthSelector from "../src/components/MonthSelectorExport";
import YearSelector from "../src/components/YearSelectorExport";
import { $, mount, settle } from "./helpers";
import { expectSameDom } from "./parity";

// Same props and clicks as solid-date-picker/tests/dom-fixtures.test.tsx.
const click = async (selector: string) => {
  act(() => {
    $(selector)!.click();
  });
  await settle();
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 9, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

test("calendar-default", async () => {
  const container = mount(<Calendar />);
  await settle();
  expectSameDom("calendar-default", container);
});

test("calendar-range-2m-weeks", async () => {
  const container = mount(
    <Calendar type="range" numberOfMonths={2} showWeekNumbers fixedWeeks />,
  );
  await settle();
  expectSameDom("calendar-range-2m-weeks", container);
});

test("calendar-combined", async () => {
  const container = mount(<Calendar monthYearSelectorMode="combined" />);
  await settle();
  expectSameDom("calendar-combined", container);
});

test("calendar-combined-month-view", async () => {
  const container = mount(<Calendar monthYearSelectorMode="combined" />);
  await settle();
  await click(".date-picker-view-trigger");
  expectSameDom("calendar-combined-month-view", container);
});

test("calendar-month-selector-open", async () => {
  const container = mount(<Calendar />);
  await settle();
  await click('button[aria-label$="Select a month"]');
  expectSameDom("calendar-month-selector-open", container);
});

test("month-selector", async () => {
  const container = mount(<MonthSelector month={11} setMonth={() => {}} />);
  await settle();
  expectSameDom("month-selector", container);
});

test("year-selector", async () => {
  const container = mount(<YearSelector year={2026} setYear={() => {}} />);
  await settle();
  expectSameDom("year-selector", container);
});
