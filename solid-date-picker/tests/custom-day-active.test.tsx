import { describe, expect, test } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { mount, settle, day } from "./helpers";

// customDaysClassName entries can style their day differently while it is
// selected (activeClassName), on top of className.
describe("customDaysClassName activeClassName", () => {
  test("is added only while the day is selected", async () => {
    mount(() => (
      <Calendar
        startingMonth={11}
        startingYear={2026}
        value={{ selectedDateObject: { year: 2026, month: 11, day: 11 } }}
        customDaysClassName={[
          { year: 2026, month: 11, day: 11, className: "holiday", activeClassName: "holiday-on" },
          { year: 2026, month: 11, day: 14, className: "holiday", activeClassName: "holiday-on" },
        ]}
      />
    ));
    await settle();
    const selected = day("2026-12-11");
    const other = day("2026-12-14");
    expect(selected.classList.contains("holiday")).toBe(true);
    expect(selected.classList.contains("holiday-on")).toBe(true);
    expect(other.classList.contains("holiday")).toBe(true);
    expect(other.classList.contains("holiday-on")).toBe(false);
  });
});
