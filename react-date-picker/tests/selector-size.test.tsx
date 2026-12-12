import { act } from "react";
import { describe, expect, test } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { $, mount, settle, waitFor } from "./helpers";

// The full-size month/year selector covers the calendar. The calendar must
// keep its size while the selector is open (only the first week row used to
// stay laid out, which cut the selector off).
describe("full-size month/year selector", () => {
  const openMonths = async () => {
    mount(<Calendar />);
    await settle();
    act(() => {
      $<HTMLButtonElement>('button[aria-label$="Select a month"]')!.click();
    });
    await waitFor(() => $(".date-selector-wrapper"));
  };

  test("the week rows keep their space while it is open", async () => {
    await openMonths();
    const rows = [...document.querySelectorAll(".date-picker-calendar-days-area .date-picker-days-row")].slice(1);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row.classList.contains("rn-hidden")).toBe(false);
  });

  test("the hidden calendar is out of reach behind it", async () => {
    await openMonths();
    for (const row of document.querySelectorAll(".date-picker-calendar-days-area .date-picker-days-row")) {
      expect(row.classList.contains("rn-invisible")).toBe(true);
    }
  });

  test("it covers the calendar and can grow past it", async () => {
    await openMonths();
    const selector = $(".date-selector-wrapper")!;
    expect(selector.classList.contains("rn-min-h-full")).toBe(true);
    expect(selector.classList.contains("rn-max-h-full")).toBe(false);
    // Padding inside the height: without Preflight, boxes are content-box.
    expect(selector.classList.contains("rn-box-border")).toBe(true);
  });
});
