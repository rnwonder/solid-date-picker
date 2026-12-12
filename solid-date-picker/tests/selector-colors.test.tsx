import { describe, expect, test } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { $, mount, settle, waitFor } from "./helpers";

// jsdom has no scrollIntoView (the dropdown scrolls to the selected option).
Element.prototype.scrollIntoView ||= () => {};

// The selected option of the compact dropdowns must only carry the selected
// text colour: with the normal one too, CSS order made it dark on dark.
describe("compact dropdown selected option", () => {
  for (const [label, type] of [["Select a month", "monthSelectorType"], ["Select a year", "yearSelectorType"]] as const) {
    test(label, async () => {
      mount(() => <Calendar {...{ [type]: "compact-dropdown" }} />);
      await settle();
      $<HTMLButtonElement>(`button[aria-label$="${label}"]`)!.click();
      const selected = await waitFor(() => {
        const el = $('[date-selector-option-selected="true"]');
        if (!el) throw new Error("no selected option");
        return el;
      });
      expect(selected.classList.contains("rn-text-dp-primary-text")).toBe(true);
      expect(selected.classList.contains("rn-text-dp-text")).toBe(false);
    });
  }
});
