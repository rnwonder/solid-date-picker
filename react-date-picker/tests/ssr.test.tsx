// @vitest-environment node
import { describe, expect, test } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import DatePicker from "../src/index";
import Calendar from "../src/calendar";
import TimePicker, { TimeClock } from "../src/timePicker";
import MonthSelector from "../src/monthSelector";
import YearSelector from "../src/yearSelector";

describe("server rendering", () => {
  test("every component renders on the server", () => {
    const components = {
      DatePicker,
      Calendar,
      TimePicker,
      TimeClock,
      MonthSelector,
      YearSelector,
    } as Record<string, any>;
    for (const [name, Component] of Object.entries(components)) {
      const html = renderToString(createElement(Component));
      expect(html.length, name).toBeGreaterThan(0);
    }
  });
});
