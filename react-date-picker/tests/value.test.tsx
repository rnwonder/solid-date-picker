import { act, useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import type { PickerValue } from "../src/interface/general";
import {
  click,
  createState,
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
    const [value, , Value] = createState(empty());
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            type="range"
            alwaysShowRangeStartYear
            value={v}
            setValue={set}
            startingMonth={5}
            startingYear={2024}
            inputProps={{ id: "range" }}
          />
        )}
      </Value>,
    );

    await openCalendar("range");
    click(day("2024-06-10"));
    await settle();
    click(day("2024-06-14"));

    await waitFor(() =>
      expect(input("range").value).toBe("Jun 10, 2024 - Jun 14, 2024"),
    );
    expect(value().value.startDateObject).toEqual({ year: 2024, month: 5, day: 10 });
    expect(value().value.endDateObject).toEqual({ year: 2024, month: 5, day: 14 });
  });

  test("without it the start year is dropped for a same-year range", async () => {
    const [, , Value] = createState(empty());
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            type="range"
            value={v}
            setValue={set}
            startingMonth={5}
            startingYear={2024}
            inputProps={{ id: "range" }}
          />
        )}
      </Value>,
    );

    await openCalendar("range");
    click(day("2024-06-10"));
    await settle();
    click(day("2024-06-14"));

    await waitFor(() => expect(input("range").value).toBe("Jun 10 - Jun 14, 2024"));
  });
});

describe("value set from outside", () => {
  test("the initial value gets its label and ISO string", async () => {
    const [value, , Value] = createState<PickerValue>({
      label: "",
      value: { selectedDateObject: { year: 2024, month: 5, day: 20 } },
    });
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup value={v} setValue={set} inputProps={{ id: "single" }} />
        )}
      </Value>,
    );

    await waitFor(() => expect(input("single").value).toBe("Jun 20, 2024"));
    expect(value().label).toBe("Jun 20, 2024");
    expect(value().value.selected).toBe(new Date(2024, 5, 20).toISOString());
  });

  test("normalises a value set from code once", async () => {
    const spy = vi.fn();
    let setFromCode: (v: PickerValue) => void = () => {};
    const Wrapper = () => {
      const [value, setValue] = useState<PickerValue>({
        label: "",
        value: { selectedDateObject: { year: 2020, month: 0, day: 15 } },
      });
      setFromCode = setValue;
      return (
        <DatePickerGroup
          value={value}
          setValue={(next) => {
            spy(next);
            setValue(next);
          }}
          inputProps={{ id: "single" }}
        />
      );
    };
    mount(<Wrapper />);
    await settle();
    await settle();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].label).toBe("Jan 15, 2020");
    expect(spy.mock.calls[0][0].value.selected).toBe(
      new Date(2020, 0, 15).toISOString(),
    );
    expect(input("single").value).toBe("Jan 15, 2020");

    // A later value from code is completed once too.
    act(() =>
      setFromCode({
        label: "",
        value: { selectedDateObject: { year: 2021, month: 2, day: 4 } },
      }),
    );
    await settle();
    await settle();

    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls[1][0].label).toBe("Mar 4, 2021");
    expect(input("single").value).toBe("Mar 4, 2021");
  });

  test("setValue while closed updates the input", async () => {
    const [value, setValue, Value] = createState(empty());
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup value={v} setValue={set} inputProps={{ id: "single" }} />
        )}
      </Value>,
    );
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
    const [, setValue, Value] = createState(empty());
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            value={v}
            setValue={set}
            startingMonth={5}
            startingYear={2024}
            inputProps={{ id: "single" }}
          />
        )}
      </Value>,
    );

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
    const [, , Value] = createState(empty());
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            value={v}
            setValue={set}
            startingMonth={5}
            startingYear={2024}
            inputProps={{ id: "single" }}
          />
        )}
      </Value>,
    );

    const before = await openCalendar("single");
    click(day("2024-06-05"));

    await waitFor(() => expect(input("single").value).toBe("Jun 5, 2024"));
    await settle();
    expect(document.querySelector(".date-picker-wrapper")).toBe(before);
    expect(selectedDays()).toEqual(["2024-06-05"]);
  });

  test("clearing from outside empties the input, even with a stale label", async () => {
    const [value, setValue, Value] = createState<PickerValue>({
      label: "",
      value: { selectedDateObject: { year: 2024, month: 5, day: 20 } },
    });
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup value={v} setValue={set} inputProps={{ id: "single" }} />
        )}
      </Value>,
    );
    await waitFor(() => expect(input("single").value).toBe("Jun 20, 2024"));

    setValue((previous) => ({ ...previous, value: {} }));

    await waitFor(() => expect(input("single").value).toBe(""));
    expect(value()).toEqual({ label: "", value: {} });
  });

  test("a range set from outside", async () => {
    const [, setValue, Value] = createState(empty());
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            type="range"
            value={v}
            setValue={set}
            inputProps={{ id: "range" }}
          />
        )}
      </Value>,
    );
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
    const [value, setValue, Value] = createState<PickerValue>({
      label: "",
      value: {
        multipleDateObject: [
          { year: 2020, month: 5, day: 10 },
          { year: 2021, month: 0, day: 5 },
        ],
      },
    });
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            type="multiple"
            value={v}
            setValue={set}
            inputProps={{ id: "multiple" }}
          />
        )}
      </Value>,
    );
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
    mount(
      <DatePickerGroup startingMonth={5} startingYear={2024} inputProps={{ id: "single" }} />,
    );

    await openCalendar("single");
    click(day("2024-06-12"));

    await waitFor(() => expect(input("single").value).toBe("Jun 12, 2024"));
  });
});
