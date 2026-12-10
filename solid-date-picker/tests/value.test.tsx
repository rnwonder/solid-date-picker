import { createSignal } from "solid-js";
import { describe, expect, test } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import type { PickerValue } from "../src/interface/general";
import {
  day,
  header,
  input,
  mount,
  openCalendar,
  selectedDays,
  settle,
  waitFor,
} from "./helpers";

const empty = (): PickerValue => ({ label: "", value: {} });

describe("range label", () => {
  test("alwaysShowRangeStartYear keeps both dates of a same-year range", async () => {
    const [value, setValue] = createSignal(empty());
    mount(() => (
      <DatePickerGroup
        type="range"
        alwaysShowRangeStartYear
        value={value}
        setValue={setValue}
        startingMonth={5}
        startingYear={2024}
        inputProps={{ id: "range" }}
      />
    ));

    await openCalendar("range");
    day("2024-06-10").click();
    await settle();
    day("2024-06-14").click();

    await waitFor(() =>
      expect(input("range").value).toBe("Jun 10, 2024 - Jun 14, 2024"),
    );
    expect(value().value.startDateObject).toEqual({ year: 2024, month: 5, day: 10 });
    expect(value().value.endDateObject).toEqual({ year: 2024, month: 5, day: 14 });
  });

  test("without it the start year is dropped for a same-year range", async () => {
    const [value, setValue] = createSignal(empty());
    mount(() => (
      <DatePickerGroup
        type="range"
        value={value}
        setValue={setValue}
        startingMonth={5}
        startingYear={2024}
        inputProps={{ id: "range" }}
      />
    ));

    await openCalendar("range");
    day("2024-06-10").click();
    await settle();
    day("2024-06-14").click();

    await waitFor(() => expect(input("range").value).toBe("Jun 10 - Jun 14, 2024"));
  });
});

describe("value set from outside", () => {
  test("the initial value gets its label and ISO string", async () => {
    const [value, setValue] = createSignal<PickerValue>({
      label: "",
      value: { selectedDateObject: { year: 2024, month: 5, day: 20 } },
    });
    mount(() => (
      <DatePickerGroup value={value} setValue={setValue} inputProps={{ id: "single" }} />
    ));

    await waitFor(() => expect(input("single").value).toBe("Jun 20, 2024"));
    expect(value().label).toBe("Jun 20, 2024");
    expect(value().value.selected).toBe(new Date(2024, 5, 20).toISOString());
  });

  test("setValue while closed updates the input", async () => {
    const [value, setValue] = createSignal(empty());
    mount(() => (
      <DatePickerGroup value={value} setValue={setValue} inputProps={{ id: "single" }} />
    ));
    await settle();

    setValue({
      label: "",
      value: { selectedDateObject: { year: 2020, month: 0, day: 15 } },
    });

    await waitFor(() => expect(input("single").value).toBe("Jan 15, 2020"));
    expect(value().label).toBe("Jan 15, 2020");
    expect(value().value.selected).toBe(new Date(2020, 0, 15).toISOString());

    await openCalendar("single");
    expect(header()).toBe("January 2020");
    expect(selectedDays()).toEqual(["2020-01-15"]);
  });

  test("setValue while open moves the calendar to the new date", async () => {
    const [value, setValue] = createSignal(empty());
    mount(() => (
      <DatePickerGroup
        value={value}
        setValue={setValue}
        startingMonth={5}
        startingYear={2024}
        inputProps={{ id: "single" }}
      />
    ));

    await openCalendar("single");
    expect(header()).toBe("June 2024");

    setValue({
      label: "",
      value: { selectedDateObject: { year: 2019, month: 11, day: 3 } },
    });

    await waitFor(() => expect(header()).toBe("December 2019"));
    expect(selectedDays()).toEqual(["2019-12-03"]);
    expect(input("single").value).toBe("Dec 3, 2019");
  });

  test("picking a day in the open calendar does not remount it", async () => {
    const [value, setValue] = createSignal(empty());
    mount(() => (
      <DatePickerGroup
        value={value}
        setValue={setValue}
        startingMonth={5}
        startingYear={2024}
        inputProps={{ id: "single" }}
      />
    ));

    const before = await openCalendar("single");
    day("2024-06-05").click();

    await waitFor(() => expect(input("single").value).toBe("Jun 5, 2024"));
    await settle();
    expect(document.querySelector(".date-picker-wrapper")).toBe(before);
    expect(selectedDays()).toEqual(["2024-06-05"]);
  });

  test("clearing from outside empties the input, even with a stale label", async () => {
    const [value, setValue] = createSignal<PickerValue>({
      label: "",
      value: { selectedDateObject: { year: 2024, month: 5, day: 20 } },
    });
    mount(() => (
      <DatePickerGroup value={value} setValue={setValue} inputProps={{ id: "single" }} />
    ));
    await waitFor(() => expect(input("single").value).toBe("Jun 20, 2024"));

    setValue((previous) => ({ ...previous, value: {} }));

    await waitFor(() => expect(input("single").value).toBe(""));
    expect(value()).toEqual({ label: "", value: {} });
  });

  test("a range set from outside", async () => {
    const [value, setValue] = createSignal(empty());
    mount(() => (
      <DatePickerGroup
        type="range"
        value={value}
        setValue={setValue}
        inputProps={{ id: "range" }}
      />
    ));
    await settle();

    setValue({
      label: "",
      value: {
        startDateObject: { year: 2023, month: 11, day: 28 },
        endDateObject: { year: 2024, month: 0, day: 3 },
      },
    });

    await waitFor(() =>
      expect(input("range").value).toBe("Dec 28, 2023 - Jan 3, 2024"),
    );
  });

  test("multiple dates replaced from outside rebuild a stale label", async () => {
    const [value, setValue] = createSignal<PickerValue>({
      label: "",
      value: {
        multipleDateObject: [
          { year: 2020, month: 5, day: 10 },
          { year: 2021, month: 0, day: 5 },
        ],
      },
    });
    mount(() => (
      <DatePickerGroup
        type="multiple"
        value={value}
        setValue={setValue}
        inputProps={{ id: "multiple" }}
      />
    ));
    await waitFor(() =>
      expect(input("multiple").value).toBe("Jun 10, 2020, Jan 5, 2021"),
    );

    // Same number of dates, and the old label is carried over.
    setValue((previous) => ({
      label: previous.label,
      value: {
        multipleDateObject: [
          { year: 2022, month: 2, day: 3 },
          { year: 2022, month: 2, day: 9 },
        ],
      },
    }));

    await waitFor(() =>
      expect(input("multiple").value).toBe("Mar 3, 2022, Mar 9, 2022"),
    );
    expect(value().value.multiple).toEqual([
      new Date(2022, 2, 3).toISOString(),
      new Date(2022, 2, 9).toISOString(),
    ]);
  });

  test("works without a value signal (uncontrolled)", async () => {
    mount(() => (
      <DatePickerGroup startingMonth={5} startingYear={2024} inputProps={{ id: "single" }} />
    ));

    await openCalendar("single");
    day("2024-06-12").click();

    await waitFor(() => expect(input("single").value).toBe("Jun 12, 2024"));
  });
});
