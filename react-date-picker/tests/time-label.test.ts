import { describe, expect, test } from "vitest";
import { buildTimeLabel } from "../src/utils/time";
import { defaultTimeTranslations as t } from "../src/utils/translations";

describe("buildTimeLabel with the default columns", () => {
  test("a full time keeps its format", () => {
    expect(buildTimeLabel({ time: { hour: 8, minute: 20 }, meridiem: "AM", t })).toBe("08:20 AM");
    expect(buildTimeLabel({ time: { hour: 8, minute: 0 }, meridiem: "PM", t, hourCycle: 24 })).toBe("20:00");
  });

  test("an hour without a minute has no dangling colon", () => {
    expect(buildTimeLabel({ time: { hour: 8 }, meridiem: "AM", t })).toBe("08 AM");
    expect(buildTimeLabel({ time: { hour: 8 }, meridiem: "PM", t, hourCycle: 24 })).toBe("20");
  });
});
