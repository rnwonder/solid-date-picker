import { describe, expect, test } from "vitest";

// Runtime export names of each entry file in solid-date-picker/src (types are
// erased, so only values count).
const entries: Record<string, string[]> = {
  index: ["default"],
  timePicker: ["TimeClock", "default"],
  rnPortal: ["default"],
  monthSelector: ["default"],
  dateMath: ["default"],
  calendarArea: ["default"],
  popover: ["default"],
  yearSelector: ["default"],
  calendar: ["default"],
  utilities: ["default"],
};

describe("entry points", () => {
  test("every entry point exports what Solid's does", async () => {
    for (const [name, expected] of Object.entries(entries)) {
      const mod = await import(`../src/${name}.ts`);
      expect(Object.keys(mod).sort(), name).toEqual(expected);
      expect(mod.default, name).toBeDefined();
    }
  });
});
