// @vitest-environment node
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { renderToString } from "react-dom/server";
import {
  calendarValue,
  cases,
  headerText,
  loadEntries,
  selectedDates,
  trapConsole,
} from "./ssr-cases";

let trap: ReturnType<typeof trapConsole>;
beforeEach(() => {
  trap = trapConsole();
});
afterEach(() => {
  trap.restore();
  expect(trap.messages).toEqual([]);
});

describe("server rendering", () => {
  test("every entry renders on the server without warnings", async () => {
    const entries = await loadEntries();
    for (const [name, element] of Object.entries(cases(entries))) {
      const html = renderToString(element);
      // A portal renders nothing on the server.
      if (name !== "RnPortal") expect(html.length, name).toBeGreaterThan(0);
    }
  });

  test("an inline Calendar renders its value's month and selected day", async () => {
    const { Calendar } = await loadEntries();
    const html = renderToString(<Calendar value={calendarValue} />);
    expect(headerText(html, "Select a month")).toBe("January");
    expect(headerText(html, "Select a year")).toBe("2020");
    expect(selectedDates(html)).toEqual(["2020-01-15"]);
  });
});
