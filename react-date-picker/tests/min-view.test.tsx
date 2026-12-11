import { act } from "react";
import { describe, expect, test } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import type { PickerValue } from "../src/interface/general";
import {
  calendar,
  closed,
  createState,
  input,
  mount,
  openCalendar,
  press,
  settle,
} from "./helpers";

const mountView = (props: Record<string, unknown>) => {
  const [value, , Value] = createState<PickerValue>({ label: "", value: {} });
  mount(
    <Value>
      {(v, set) => (
        <DatePickerGroup
          value={v}
          setValue={set}
          monthYearSelectorMode="combined"
          startingYear={2024}
          inputProps={{ id: "picker" }}
          {...props}
        />
      )}
    </Value>,
  );
  return value;
};

const options = (view: "month" | "year") => [
  ...(calendar()?.querySelectorAll<HTMLButtonElement>(
    `button[data-view-option="${view}"]`,
  ) || []),
];

/** Month by index (0 = January) in the month grid. */
const month = (index: number) => options("month")[index];
const year = (value: number) => {
  const button = options("year").find((b) => b.textContent?.trim() === String(value));
  if (!button) throw new Error(`Year ${value} is not on screen`);
  return button;
};
const selected = (view: "month" | "year") =>
  options(view)
    .filter((b) => b.getAttribute("aria-selected") === "true")
    .map((b) => b.textContent?.trim());

const click = async (button: HTMLButtonElement) => {
  act(() => {
    button.click();
  });
  await settle();
};

describe('minView="month" with type="range"', () => {
  test("two months select from the first day of one to the last day of the other", async () => {
    const value = mountView({ type: "range", minView: "month" });
    await openCalendar("picker");

    await click(month(2));
    await click(month(4));

    expect(value().value.startDateObject).toEqual({ year: 2024, month: 2, day: 1 });
    expect(value().value.endDateObject).toEqual({ year: 2024, month: 4, day: 31 });
    expect(selected("month")).toEqual(["March", "April", "May"]);
  });

  test("picking the later month first still gives an ordered range", async () => {
    const value = mountView({ type: "range", minView: "month" });
    await openCalendar("picker");

    await click(month(4));
    await click(month(1));

    expect(value().value.startDateObject).toEqual({ year: 2024, month: 1, day: 1 });
    expect(value().value.endDateObject).toEqual({ year: 2024, month: 4, day: 31 });
  });

  test("the same month twice selects that whole month", async () => {
    const value = mountView({ type: "range", minView: "month" });
    await openCalendar("picker");

    await click(month(1));
    await click(month(1));

    expect(value().value.startDateObject).toEqual({ year: 2024, month: 1, day: 1 });
    expect(value().value.endDateObject).toEqual({ year: 2024, month: 1, day: 29 });
  });
});

describe('minView="year" with type="range"', () => {
  test("two years select from 1 January to 31 December", async () => {
    const value = mountView({ type: "range", minView: "year" });
    await openCalendar("picker");

    await click(year(2023));
    await click(year(2025));

    expect(value().value.startDateObject).toEqual({ year: 2023, month: 0, day: 1 });
    expect(value().value.endDateObject).toEqual({ year: 2025, month: 11, day: 31 });
    expect(selected("year")).toEqual(["2023", "2024", "2025"]);
  });
});

describe('minView="month" with type="multiple"', () => {
  test("each month click adds or removes that month", async () => {
    const value = mountView({ type: "multiple", minView: "month" });
    await openCalendar("picker");

    await click(month(2));
    await click(month(4));
    await click(month(2));

    expect(value().value.multipleDateObject).toEqual([{ year: 2024, month: 4, day: 1 }]);
    expect(selected("month")).toEqual(["May"]);
  });
});

describe("an unfinished month range survives closing", () => {
  test("the second month after reopening finishes the range", async () => {
    const value = mountView({ type: "range", minView: "month" });
    await openCalendar("picker");
    await click(month(2));

    input("picker").focus();
    press("Escape");
    await closed();
    await openCalendar("picker");
    await click(month(4));

    expect(value().value.startDateObject).toEqual({ year: 2024, month: 2, day: 1 });
    expect(value().value.endDateObject).toEqual({ year: 2024, month: 4, day: 31 });
  });
});

describe("an unfinished month range survives closing (uncontrolled)", () => {
  test("the second month after reopening finishes the range", async () => {
    mount(
      <DatePickerGroup
        type="range"
        monthYearSelectorMode="combined"
        minView="month"
        startingYear={2024}
        inputProps={{ id: "picker" }}
      />,
    );
    await openCalendar("picker");
    await click(month(2));

    input("picker").focus();
    press("Escape");
    await closed();
    await openCalendar("picker");
    await click(month(4));

    expect(input("picker").value).toBe("Mar 1 - May 31, 2024");
  });
});
