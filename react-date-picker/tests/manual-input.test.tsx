import { act } from "react";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import type { PickerValue } from "../src/interface/general";
import {
  click,
  createState,
  day,
  input,
  mount,
  openCalendar,
  settle,
  typeInto,
} from "./helpers";

const mountTyped = (props: Record<string, unknown> = {}) => {
  const [value, , Value] = createState<PickerValue>({ label: "", value: {} });
  mount(
    <Value>
      {(v, set) => (
        <DatePickerGroup
          value={v}
          setValue={set}
          allowManualInput
          inputProps={{ id: "picker" }}
          {...props}
        />
      )}
    </Value>,
  );
  return value;
};

/** Type text into the input and commit it (like pressing Enter or leaving). */
const type = async (text: string) => {
  await settle();
  const element = input("picker");
  typeInto(element, text);
  await settle(); // typing and committing never happen in the same tick
  act(() => {
    element.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await settle();
};

describe("typed dates follow the calendar's restrictions", () => {
  test("a date before minDate is rejected", async () => {
    const value = mountTyped({ minDate: { year: 2024, month: 5, day: 10 } });
    await type("Jun 1, 2024");
    expect(value().value.selectedDateObject).toBe(undefined);
    expect(input("picker").value).toBe("");
  });

  test("a date after maxDate is rejected", async () => {
    const value = mountTyped({ maxDate: { year: 2024, month: 5, day: 10 } });
    await type("Jun 11, 2024");
    expect(value().value.selectedDateObject).toBe(undefined);
  });

  test("a disabled date is rejected", async () => {
    const value = mountTyped({ disabledDays: [{ year: 2024, month: 5, day: 12 }] });
    await type("Jun 12, 2024");
    expect(value().value.selectedDateObject).toBe(undefined);
  });

  test("a date outside enabledDays is rejected", async () => {
    const value = mountTyped({
      enabledDays: [{ start: { year: 2024, month: 5, day: 1 }, end: { year: 2024, month: 5, day: 7 } }],
    });
    await type("Jun 8, 2024");
    expect(value().value.selectedDateObject).toBe(undefined);
  });

  test("an allowed date is still saved", async () => {
    const value = mountTyped({ minDate: { year: 2024, month: 5, day: 10 } });
    await type("Jun 12, 2024");
    expect(value().value.selectedDateObject).toEqual({ year: 2024, month: 5, day: 12 });
  });

  test("a range across a disabled day is rejected", async () => {
    const value = mountTyped({
      type: "range",
      disabledDays: [{ year: 2024, month: 5, day: 12 }],
    });
    await type("Jun 10, 2024 - Jun 14, 2024");
    expect(value().value.startDateObject).toBe(undefined);
  });

  test("a same-day range is rejected with disallowSameDayRange", async () => {
    const value = mountTyped({ type: "range", disallowSameDayRange: true });
    await type("Jun 10, 2024 - Jun 10, 2024");
    expect(value().value.startDateObject).toBe(undefined);
  });

  test("an allowed range is still saved", async () => {
    const value = mountTyped({ type: "range" });
    await type("Jun 10, 2024 - Jun 14, 2024");
    expect(value().value.startDateObject).toEqual({ year: 2024, month: 5, day: 10 });
    expect(value().value.endDateObject).toEqual({ year: 2024, month: 5, day: 14 });
  });
});

describe("typed ISO dates west of UTC", () => {
  const originalTZ = process.env.TZ;
  beforeEach(() => {
    process.env.TZ = "America/Los_Angeles";
  });
  afterEach(() => {
    process.env.TZ = originalTZ;
  });

  test("2024-06-20 is saved as June 20", async () => {
    const value = mountTyped();
    await type("2024-06-20");
    expect(value().value.selectedDateObject).toEqual({ year: 2024, month: 5, day: 20 });
  });
});

describe("the typed text resets on every value change", () => {
  const june12 = (): PickerValue => ({
    label: "",
    value: { selectedDateObject: { year: 2024, month: 5, day: 12 } },
  });
  const mountSelected = () => {
    const [value, setValue, Value] = createState<PickerValue>(june12());
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            value={v}
            setValue={set}
            allowManualInput
            inputProps={{ id: "picker" }}
          />
        )}
      </Value>,
    );
    return { value, setValue };
  };

  test("the same date set again from code shows the label", async () => {
    const { value, setValue } = mountSelected();
    await settle();
    expect(input("picker").value).toBe("Jun 12, 2024");

    typeInto(input("picker"), "2024-06-12");
    await settle();
    expect(input("picker").value).toBe("2024-06-12");

    // Same dates and label, new value object.
    setValue({ ...value(), value: { ...value().value } });
    await settle();

    expect(input("picker").value).toBe("Jun 12, 2024");
  });

  test("the same date picked again in the calendar shows the label", async () => {
    mountSelected();
    await settle();

    typeInto(input("picker"), "2024-06-12");
    await settle();
    await openCalendar("picker");
    click(day("2024-06-12"));
    await settle();

    expect(input("picker").value).toBe("Jun 12, 2024");
  });
});
