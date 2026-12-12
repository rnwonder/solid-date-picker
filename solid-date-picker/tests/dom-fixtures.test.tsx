// Writes the DOM this package renders for a set of props to
// ../react-date-picker/tests/fixtures/<name>.html, so the React port can be
// compared against it (react-date-picker/tests/parity.ts).
//
// MonthSelector and YearSelector need their controlled props: the React tests
// pass month={11} / year={2026} (and no-op setters).
//
//   WRITE_FIXTURES=1 npx vitest run tests/dom-fixtures.test.tsx
//
// Without WRITE_FIXTURES it only checks that every fixture renders cleanly.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Calendar from "../src/components/CalendarExport";
import MonthSelector from "../src/components/MonthSelectorExport";
import YearSelector from "../src/components/YearSelectorExport";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import { TimeClock } from "../src/components/TimeClock";
import { $, mount, openCalendar, settle } from "./helpers";

const outDir = join(import.meta.dirname, "..", "..", "react-date-picker", "tests", "fixtures");
const write = process.env.WRITE_FIXTURES === "1";

const save = (name: string, html: string) => {
  expect(html).not.toBe("");
  if (!write) return;
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, `${name}.html`), html);
};

const click = async (selector: string) => {
  $(selector)!.click();
  await settle();
};

beforeEach(() => {
  vi.setSystemTime(new Date(2026, 11, 10, 9, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

describe("DOM fixtures", () => {
  test("calendar-default", async () => {
    const container = mount(() => <Calendar />);
    await settle();
    save("calendar-default", container.innerHTML);
  });

  test("calendar-range-2m-weeks", async () => {
    const container = mount(() => (
      <Calendar type="range" numberOfMonths={2} showWeekNumbers fixedWeeks />
    ));
    await settle();
    save("calendar-range-2m-weeks", container.innerHTML);
  });

  test("calendar-combined", async () => {
    const container = mount(() => <Calendar monthYearSelectorMode="combined" />);
    await settle();
    save("calendar-combined", container.innerHTML);
  });

  test("calendar-combined-month-view", async () => {
    const container = mount(() => <Calendar monthYearSelectorMode="combined" />);
    await settle();
    await click(".date-picker-view-trigger");
    save("calendar-combined-month-view", container.innerHTML);
  });

  test("calendar-month-selector-open", async () => {
    const container = mount(() => <Calendar />);
    await settle();
    await click('button[aria-label$="Select a month"]');
    save("calendar-month-selector-open", container.innerHTML);
  });

  test("datepicker-closed", async () => {
    const container = mount(() => <DatePickerGroup inputProps={{ id: "p" }} />);
    await settle();
    save("datepicker-closed", container.innerHTML);
  });

  test("datepicker-open", async () => {
    mount(() => <DatePickerGroup inputProps={{ id: "p" }} />);
    await settle();
    await openCalendar("p");
    save("datepicker-open", document.body.innerHTML);
  });

  test("timeclock-analog", async () => {
    const container = mount(() => <TimeClock />);
    await settle();
    save("timeclock-analog", container.innerHTML);
  });

  test("timeclock-columns", async () => {
    const container = mount(() => <TimeClock variant="columns" />);
    await settle();
    save("timeclock-columns", container.innerHTML);
  });

  test("month-selector", async () => {
    const container = mount(() => <MonthSelector month={() => 11} setMonth={() => {}} />);
    await settle();
    save("month-selector", container.innerHTML);
  });

  test("year-selector", async () => {
    const container = mount(() => <YearSelector year={() => 2026} setYear={() => {}} />);
    await settle();
    save("year-selector", container.innerHTML);
  });
});
