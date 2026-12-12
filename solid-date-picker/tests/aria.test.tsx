import { describe, expect, test } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { mount, settle, day } from "./helpers";

describe("calendar grid ARIA", () => {
  test("every cell in a day row is a gridcell, and the selected one is aria-selected", async () => {
    mount(() => (
      <Calendar
        startingMonth={11}
        startingYear={2026}
        value={{ selectedDateObject: { year: 2026, month: 11, day: 11 } }}
      />
    ));
    await settle();
    const rows = document.querySelectorAll(
      '[data-type="calendar-days-area"] [role="row"]',
    );
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      for (const cell of row.children) {
        expect(cell.getAttribute("role")).toBe("gridcell");
      }
    }
    const selectedCell = day("2026-12-11").closest('[role="gridcell"]')!;
    expect(selectedCell.getAttribute("aria-selected")).toBe("true");
    const otherCell = day("2026-12-14").closest('[role="gridcell"]')!;
    expect(otherCell.getAttribute("aria-selected")).toBe("false");
  });

  test("the month and year buttons include their visible text in their names", async () => {
    mount(() => <Calendar startingMonth={11} startingYear={2026} />);
    await settle();
    const triggers = document.querySelectorAll<HTMLButtonElement>(
      '[data-type="date-month-year-selector-area"] button',
    );
    expect(triggers.length).toBe(2);
    expect(triggers[0].getAttribute("aria-label")).toBe("December, Select a month");
    expect(triggers[1].getAttribute("aria-label")).toBe("2026, Select a year");
  });

  test("days outside the month are faded to the muted grey, not below AA contrast", async () => {
    mount(() => <Calendar startingMonth={11} startingYear={2026} />);
    await settle();
    const outside = document.querySelector<HTMLButtonElement>(
      'button[data-day-number-not-current-month="true"]',
    )!;
    expect(outside.classList.contains("rn-opacity-[0.55]")).toBe(true);
    expect(outside.classList.contains("rn-opacity-50")).toBe(false);
  });
});
