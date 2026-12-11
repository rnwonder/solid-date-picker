import { act, useCallback, useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  applyDateRangeProps,
  handleDateRange,
} from "@rnwonder/simple-datejs/datePicker";
import { CalendarDays } from "../src/components/CalendarDays";
import { WeekDays } from "../src/components/WeekDays";
import { createGridStore } from "../src/store/gridStore";
import type {
  ApplyDateRange,
  DateObjectUnits,
  DayRenderProps,
  HandleDayClick,
  RenderDay,
} from "../src/interface/general";
import { $, mount } from "./helpers";
import { expectSameDom } from "./parity";
import { dayRenders, resetDayRenders } from "./renderCounter";

// vi.mock is hoisted above the imports, so the factory imports the helper.
vi.mock("../src/components/DatePickerDay", async (importOriginal) => {
  const { mockDayRenders } = await import("./renderCounter");
  return mockDayRenders(await importOriginal());
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 9, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

const noop: HandleDayClick = () => {};

/**
 * Stands in for DatePicker (Task 3): owns the store and updates it from the
 * hover handlers the way Solid's DatePicker updates hoverRangeValue.
 */
const Grid = (props: {
  startDay?: DateObjectUnits;
  handleDayClick?: HandleDayClick;
  renderDay?: RenderDay;
}) => {
  const [store] = useState(() => {
    const created = createGridStore();
    if (props.startDay) created.setHover({ start: props.startDay });
    return created;
  });
  const onHoverDay = useCallback<HandleDayClick>(
    (day, month, year) => {
      if (!store.getHover()?.start) return;
      const { start, end } = handleDateRange({
        day,
        month,
        year,
        endDay: store.getHover()?.end,
        startDay: props.startDay,
        hover: true,
      });
      store.setHover({ start, end });
    },
    [store, props.startDay],
  );
  const onHoverDayEnd = useCallback<HandleDayClick>(() => {
    if (!store.getHover()?.start) return;
    store.setHover({ start: props.startDay, end: undefined });
  }, [store, props.startDay]);
  return (
    <CalendarDays
      month={11}
      year={2026}
      store={store}
      handleDayClick={props.handleDayClick ?? noop}
      renderDay={props.renderDay}
      startDay={props.startDay}
      endDay={undefined}
      multipleObject={EMPTY}
      onHoverDay={onHoverDay}
      onHoverDayEnd={onHoverDayEnd}
    />
  );
};
const EMPTY: DateObjectUnits[] = [];

const cell = (iso: string) =>
  $(`button[data-date="${iso}"][data-day-number-not-current-month="false"]`)!;

/**
 * Moves the pointer onto `to`, from `from` (or from outside the grid), and
 * lets the store notify the cells (on the next microtask).
 */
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

test("hovering the next day re-renders only cells whose hover state changed", async () => {
  const startDay = { year: 2026, month: 11, day: 3 };
  mount(<Grid startDay={startDay} />);
  await hover(cell("2026-12-10"));
  expect(cell("2026-12-10").dataset.dayNumberRangeEnd).toBe("true");
  expect(cell("2026-12-07").dataset.dayNumberRangeBetween).toBe("true");

  resetDayRenders();
  await hover(cell("2026-12-11"), cell("2026-12-10"));

  expect(cell("2026-12-11").dataset.dayNumberRangeEnd).toBe("true");
  expect(cell("2026-12-10").dataset.dayNumberRangeBetween).toBe("true");
  expect(dayRenders.size).toBeGreaterThan(0);
  expect(
    [...dayRenders.keys()].filter(
      (key) => !["2026-12-10", "2026-12-11"].includes(key),
    ),
  ).toEqual([]);
});

test("week rows render the Solid DOM", () => {
  const container = mount(<Grid />);
  expectSameDom(
    "calendar-default",
    container,
    ".date-picker-calendar-days-area",
  );
});

test("weekend and today attributes", () => {
  mount(<Grid />);
  expect(cell("2026-12-10").dataset.dayNumberCurrentDay).toBe("true");
  expect(cell("2026-12-09").dataset.dayNumberCurrentDay).toBe("false");
  expect(cell("2026-12-12").dataset.dayNumberIsWeekend).toBe("true");
  expect(cell("2026-12-13").dataset.dayNumberIsWeekend).toBe("true");
  expect(cell("2026-12-14").dataset.dayNumberIsWeekend).toBe("false");
});

test("week day names render the Solid DOM", () => {
  const container = mount(<WeekDays />);
  // The first calendar row is the week day names (WeekDays does not pass
  // `header` to DatePickerWeek, in Solid either).
  expectSameDom(
    "calendar-default",
    container,
    '[data-type="date-picker-calendar-row"]',
  );
});

test("a day click reports the grid day, month and year", () => {
  const handleDayClick = vi.fn<HandleDayClick>();
  mount(<Grid handleDayClick={handleDayClick} />);
  act(() => {
    $<HTMLButtonElement>('button[data-date="2026-11-29"]')!.click();
    cell("2026-12-10").click();
  });
  expect(handleDayClick.mock.calls).toEqual([
    [{ value: 29, month: "prev" }, 11, 2026, false],
    [{ value: 10, month: "current" }, 11, 2026, false],
  ]);
});

test("renderDay sees the hover range, as Solid passes it", async () => {
  const startDay = { year: 2026, month: 11, day: 3 };
  const seen = new Map<string, DayRenderProps>();
  const renderDay: RenderDay = (props) => {
    const { year, month, day } = props.date;
    seen.set(`${year}-${month}-${day}`, props);
    return (
      <span data-between={String(props.state.dayRangeBetween)}>
        {props.label}
      </span>
    );
  };
  mount(<Grid startDay={startDay} renderDay={renderDay} />);
  expect(seen.get("2026-11-7")?.state.dayRangeBetween).toBe(false);

  await hover(cell("2026-12-10"));

  // What Solid's CalendarDays passes: applyDateRangeProps with the hover range.
  const solidState = (day: number): ApplyDateRange =>
    applyDateRangeProps({
      year: 2026,
      month: 11,
      day: { value: day, month: "current" },
      startDay,
      endDay: undefined,
      multipleObject: [],
      hoverRangeValue: {
        start: startDay,
        end: { year: 2026, month: 11, day: 10 },
      },
    });
  for (const day of [3, 7, 10, 11]) {
    expect(seen.get(`2026-11-${day}`)?.state).toEqual(solidState(day));
  }
  expect(seen.get("2026-11-7")).toMatchObject({
    date: { year: 2026, month: 11, day: 7 },
    label: "7",
    state: { dayRangeBetween: true },
  });
  expect(seen.get("2026-11-10")?.state).toMatchObject({
    dayRangeEnd: true,
    dayRangeEndHover: true,
  });
  expect(cell("2026-12-07").querySelector("span")?.dataset.between).toBe(
    "true",
  );
});
