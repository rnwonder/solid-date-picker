import { afterEach, describe, expect, test, vi } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { $, mount, settle } from "./helpers";

// The combined month/year views look like the separate selectors by default
// (3 columns of long month names, 20 years in 4 columns, same padding and
// gaps), and the calendar keeps its width when the view changes. The Ark UI
// layout (4 columns of short names, 12-year decade pages) is opt-in.
const trigger = () => $<HTMLButtonElement>(".date-picker-view-trigger")!;
const grid = () => $(".date-picker-view-grid")!;
const options = () => [...document.querySelectorAll<HTMLElement>(".date-picker-view-option")];
const body = () => $(".date-picker-body")!;

const openView = async (clicks: number) => {
  for (let i = 0; i < clicks; i++) {
    trigger().click();
    await settle();
  }
};

describe("combined month/year views", () => {
  afterEach(() => vi.restoreAllMocks());

  test("the month view looks like the separate month selector", async () => {
    mount(() => <Calendar monthYearSelectorMode="combined" />);
    await settle();
    await openView(1);
    expect(grid().style.getPropertyValue("--rn-dp-grid-columns")).toBe("3");
    expect(grid().classList.contains("rn-gap-x-1")).toBe(true);
    expect(grid().classList.contains("rn-gap-y-4")).toBe(true);
    expect(options()[0].textContent).toBe("January");
    expect(options()[0].classList.contains("rn-p-2")).toBe(true);
  });

  test("the year view shows 20 years, paged like the separate year selector", async () => {
    mount(() => <Calendar monthYearSelectorMode="combined" startingYear={2026} startingMonth={7} />);
    await settle();
    await openView(2);
    const years = options().map((o) => o.textContent);
    expect(years.length).toBe(20);
    expect(years[0]).toBe("2021");
    expect(years.at(-1)).toBe("2040");
    expect(grid().style.getPropertyValue("--rn-dp-grid-columns")).toBe("4");
    expect(options()[0].classList.contains("rn-p-2")).toBe(true);
    expect(options()[0].classList.contains("rn-text-[0.9375rem]")).toBe(true);
  });

  test("props switch to the Ark UI layout", async () => {
    mount(() => (
      <Calendar
        monthYearSelectorMode="combined"
        monthYearGridColumns={4}
        monthSelectorFormat="short"
        yearGridCount={12}
        startingYear={2026}
        startingMonth={7}
      />
    ));
    await settle();
    await openView(1);
    expect(grid().style.getPropertyValue("--rn-dp-grid-columns")).toBe("4");
    expect(options()[0].textContent).toBe("Jan");
    await openView(1);
    const years = options().map((o) => o.textContent);
    expect(years.length).toBe(12);
    expect(years[0]).toBe("2019");
    expect(years.at(-1)).toBe("2030");
  });

  test("monthGridColumns and yearGridColumns set each grid on its own", async () => {
    mount(() => (
      <Calendar
        monthYearSelectorMode="combined"
        monthYearGridColumns={5}
        monthGridColumns={3}
        yearGridColumns={4}
      />
    ));
    await settle();
    await openView(1);
    expect(grid().style.getPropertyValue("--rn-dp-grid-columns")).toBe("3");
    await openView(1);
    expect(grid().style.getPropertyValue("--rn-dp-grid-columns")).toBe("4");
  });

  test("monthYearGridColumns still sets both grids", async () => {
    mount(() => (
      <Calendar monthYearSelectorMode="combined" monthYearGridColumns={5} />
    ));
    await settle();
    await openView(1);
    expect(grid().style.getPropertyValue("--rn-dp-grid-columns")).toBe("5");
    await openView(1);
    expect(grid().style.getPropertyValue("--rn-dp-grid-columns")).toBe("5");
  });

  test("yearGridCount sets the years per page", async () => {
    mount(() => (
      <Calendar monthYearSelectorMode="combined" yearGridCount={16} startingYear={2026} startingMonth={7} />
    ));
    await settle();
    await openView(2);
    expect(options().length).toBe(16);
  });

  test("the calendar keeps its width, not its height, when the view changes", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 256, height: 200, x: 0, y: 0, top: 0, left: 0, right: 256, bottom: 200, toJSON() {},
    } as DOMRect);
    mount(() => <Calendar monthYearSelectorMode="combined" />);
    await settle();
    await openView(1);
    // The grid gets the calendar's width; the body isn't sized, so presets or
    // side slots next to the calendar don't add their width a second time.
    expect(grid().style.width).toBe("256px");
    expect(body().style.minWidth).toBe("");
    // Only the width: a shorter grid leaves no space below.
    expect(grid().style.height).toBe("");
    options()[0].click(); // back to the day view
    await settle();
    expect(body().style.minWidth).toBe("");
  });

  test("with presets, the grid takes the calendar's width, not the body's", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const width = this.classList.contains("date-picker-body") ? 400 : 256;
      return { width, height: 200, x: 0, y: 0, top: 0, left: 0, right: width, bottom: 200, toJSON() {} } as DOMRect;
    });
    mount(() => (
      <Calendar monthYearSelectorMode="combined" presets={[{ label: "Today", value: { date: { year: 2026, month: 11, day: 11 } } }]} />
    ));
    await settle();
    await openView(1);
    expect(grid().style.width).toBe("256px");
  });

  test("a custom calendarJSX keeps its width too", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const width = this.classList.contains("date-picker-body")
        ? 600
        : this.querySelector(":scope > .my-calendar")
          ? 300
          : 100;
      return { width, height: 200, x: 0, y: 0, top: 0, left: 0, right: width, bottom: 200, toJSON() {} } as DOMRect;
    });
    mount(() => (
      <Calendar
        monthYearSelectorMode="combined"
        calendarLeftAreaJSX={<div class="side">side</div>}
        presets={[{ label: "Today", value: { date: { year: 2026, month: 11, day: 11 } } }]}
        calendarJSX={<div class="my-calendar">my calendar</div>}
      />
    ));
    await settle();
    await openView(1);
    expect(grid().style.width).toBe("300px");
  });
});
