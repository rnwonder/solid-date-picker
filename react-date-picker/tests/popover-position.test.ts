import { describe, expect, test } from "vitest";
import { alignDropdownX } from "../src/utils/portal";

// pickerPositionX="left" / "right" line the popover's left / right edge up
// with the input's (they used to put it beside the input, off to the side).
const input = { left: 900, right: 1260 };

describe("alignDropdownX", () => {
  test('"left" lines up the left edges', () => {
    expect(alignDropdownX("left", input, 256, 1400, "1000px")).toBe("900px");
  });
  test('"right" lines up the right edges', () => {
    expect(alignDropdownX("right", input, 256, 1400, "1000px")).toBe("1004px");
  });
  test("stays inside the window", () => {
    expect(alignDropdownX("left", { left: 1300, right: 1390 }, 256, 1400, "0px")).toBe("1144px");
    expect(alignDropdownX("right", { left: 10, right: 100 }, 256, 1400, "0px")).toBe("0px");
  });
  test('"center" keeps the computed position', () => {
    expect(alignDropdownX("center", input, 256, 1400, "952px")).toBe("952px");
    expect(alignDropdownX(undefined, input, 256, 1400, "952px")).toBe("952px");
  });
});
