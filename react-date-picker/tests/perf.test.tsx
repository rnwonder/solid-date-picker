import { act, useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { mount, press } from "./helpers";
import { dayRenders, resetDayRenders } from "./renderCounter";

// vi.mock is hoisted above the imports, so the factories import the helpers.
vi.mock("../src/components/DatePickerDay", async (importOriginal) => {
  const { mockDayRenders } = await import("./renderCounter");
  return mockDayRenders(await importOriginal());
});

// Counts renders of the grid parent (CalendarDays): a hover must not flow
// through the calendar's state.
const calendarDays = vi.hoisted(() => ({ renders: 0 }));
vi.mock("../src/components/CalendarDays", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../src/components/CalendarDays")>();
  const Counted = (props: Parameters<typeof actual.CalendarDays>[0]) => {
    calendarDays.renders++;
    return <actual.CalendarDays {...props} />;
  };
  return { ...actual, CalendarDays: Counted };
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 9, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

const cellIn = (root: ParentNode, iso: string) =>
  root.querySelector<HTMLButtonElement>(
    `button[data-date="${iso}"][data-day-number-not-current-month="false"]`,
  )!;

/** Moves the pointer onto `to` (from `from`, or from outside the grid). */
const hover = (to: HTMLElement, from?: HTMLElement) =>
  act(async () => {
    if (from) {
      from.dispatchEvent(
        new MouseEvent("mouseout", { bubbles: true, relatedTarget: to }),
      );
    } else {
      to.dispatchEvent(
        new MouseEvent("mouseover", { bubbles: true, relatedTarget: null }),
      );
    }
  });

test("arrow key re-renders at most the two cells whose focus changed", () => {
  const container = mount(<Calendar />);
  act(() => {
    cellIn(container, "2026-12-10").focus();
  });
  resetDayRenders();
  press("ArrowRight");
  expect(document.activeElement).toBe(cellIn(container, "2026-12-11"));
  expect(
    [...dayRenders.keys()].filter(
      (key) => !["2026-12-10", "2026-12-11"].includes(key),
    ),
  ).toEqual([]);
});

test("two calendars keep separate hover state", async () => {
  const first = mount(<Calendar type="range" />);
  const second = mount(<Calendar type="range" />);
  act(() => {
    cellIn(first, "2026-12-03").click();
  });
  await hover(cellIn(first, "2026-12-10"));

  expect(
    cellIn(first, "2026-12-07")
      .closest("[data-day-number-area]")!
      .getAttribute("data-day-number-area-range-between"),
  ).toBe("true");
  const between = second.querySelectorAll(
    '[data-day-number-area-range-between="true"]',
  );
  expect(between.length).toBe(0);
});

test("hovering the next day re-renders only the cells that changed, not the grid", async () => {
  const container = mount(<Calendar type="range" />);
  expect(calendarDays.renders).toBeGreaterThan(0);
  act(() => {
    cellIn(container, "2026-12-03").click();
  });
  await hover(cellIn(container, "2026-12-10"));

  resetDayRenders();
  calendarDays.renders = 0;
  await hover(cellIn(container, "2026-12-11"), cellIn(container, "2026-12-10"));

  expect(cellIn(container, "2026-12-11").dataset.dayNumberRangeEnd).toBe(
    "true",
  );
  expect(calendarDays.renders).toBe(0);
  expect(dayRenders.size).toBeGreaterThan(0);
  expect(
    [...dayRenders.keys()].filter(
      (key) => !["2026-12-10", "2026-12-11"].includes(key),
    ),
  ).toEqual([]);
});

test("a parent re-render with new inline props re-renders no day cell", () => {
  let rerender!: () => void;
  const Parent = (props: { weekDays?: boolean }) => {
    const [count, setCount] = useState(0);
    rerender = () => setCount((n) => n + 1);
    return (
      <Calendar
        // New functions, element and array on every render.
        onChange={() => {}}
        onValueChange={() => {}}
        close={() => {}}
        presets={[]}
        weekDaysJSX={props.weekDays ? <span>days {count}</span> : undefined}
      />
    );
  };

  for (const weekDays of [false, true]) {
    const container = mount(<Parent weekDays={weekDays} />);
    expect(cellIn(container, "2026-12-10")).toBeTruthy();
    resetDayRenders();
    act(() => rerender());
    expect([...dayRenders.keys()]).toEqual([]);
  }
});
