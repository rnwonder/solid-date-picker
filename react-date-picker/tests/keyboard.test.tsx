import { act } from "react";
import { describe, expect, test } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import TimeAnalogPicker from "../src/components/TimeAnalogPicker";
import type { PickerValue, TimeValue } from "../src/interface/general";
import {
  $,
  calendar,
  closed,
  createState,
  day,
  input,
  mount,
  openCalendar,
  press,
  settle,
  typeInto,
  waitFor,
} from "./helpers";

const june20 = (): PickerValue => ({
  label: "",
  value: { selectedDateObject: { year: 2024, month: 5, day: 20 } },
});

const mountPicker = (props: Record<string, unknown> = {}) => {
  const [value, , Value] = createState(june20());
  mount(
    <>
      <Value>
        {(v, set) => (
          <DatePickerGroup
            value={v}
            setValue={set}
            inputProps={{ id: "picker" }}
            {...props}
          />
        )}
      </Value>
      <button id="elsewhere">elsewhere</button>
    </>,
  );
  return value;
};

/** ArrowDown on the focused input, then wait for focus to land in the calendar. */
const arrowDownIntoCalendar = async () => {
  press("ArrowDown");
  await waitFor(() =>
    expect(calendar()?.contains(document.activeElement)).toBe(true),
  );
};

describe("screen reader labels", () => {
  test("a day is announced as its full date", async () => {
    mountPicker();
    await openCalendar("picker");

    expect(day("2024-06-20").getAttribute("aria-label")).toBe(
      "Choose Thursday, June 20, 2024",
    );
    expect(day("2024-06-01").getAttribute("aria-label")).toBe(
      "Choose Saturday, June 1, 2024",
    );
  });

  test("the full date follows the locale and goes through translations", async () => {
    mountPicker({
      locale: "es-ES",
      translations: { chooseDate: (date: string) => `Elegir ${date}` },
    });
    await openCalendar("picker");

    expect(day("2024-06-20").getAttribute("aria-label")).toBe(
      "Elegir jueves, 20 de junio de 2024",
    );
  });

  test("the default inputs announce a popup", async () => {
    const [, , Time] = createState<TimeValue>({ label: "", value: {} });
    mount(
      <>
        <DatePickerGroup inputProps={{ id: "date" }} />
        <Time>
          {(time, setTime) => (
            <TimeAnalogPicker value={time} setValue={setTime} inputProps={{ id: "time" }} />
          )}
        </Time>
      </>,
    );
    await settle();

    expect(input("date").getAttribute("aria-haspopup")).toBe("dialog");
    expect(input("time").getAttribute("aria-haspopup")).toBe("dialog");
  });
});

describe("keyboard", () => {
  test("ArrowDown on the input opens the calendar and focuses the selected day", async () => {
    mountPicker();
    await settle();
    input("picker").focus();
    expect(calendar()).toBe(null);

    await arrowDownIntoCalendar();

    expect(document.activeElement).toBe(day("2024-06-20"));
  });

  test("ArrowDown on an open calendar moves focus into it", async () => {
    mountPicker();
    await openCalendar("picker");
    input("picker").focus();

    await arrowDownIntoCalendar();

    expect(document.activeElement).toBe(day("2024-06-20"));
    expect(calendar()).not.toBe(null);
  });

  test("opening with the mouse leaves focus where it was", async () => {
    mountPicker();
    await settle();
    $("#elsewhere")!.focus();

    await openCalendar("picker");
    await settle();

    expect(document.activeElement).toBe($("#elsewhere"));
  });

  test("Escape closes the calendar and returns focus to the input", async () => {
    mountPicker();
    await settle();
    input("picker").focus();
    await arrowDownIntoCalendar();

    press("ArrowRight");
    await waitFor(() =>
      expect(document.activeElement).toBe(day("2024-06-21")),
    );
    press("Escape");

    await closed();
    expect(document.activeElement).toBe(input("picker"));
  });

  test("selecting with the keyboard returns focus when the calendar closes", async () => {
    const value = mountPicker({ shouldCloseOnSelect: true });
    await settle();
    input("picker").focus();
    await arrowDownIntoCalendar();
    press("ArrowLeft");
    await waitFor(() =>
      expect(document.activeElement).toBe(day("2024-06-19")),
    );

    // Enter on a button: keydown, click, keyup.
    const target = document.activeElement as HTMLButtonElement;
    const init = { key: "Enter", bubbles: true, cancelable: true };
    act(() => {
      target.dispatchEvent(new KeyboardEvent("keydown", init));
      target.click();
      document.activeElement!.dispatchEvent(new KeyboardEvent("keyup", init));
    });

    await closed();
    expect(value().value.selectedDateObject).toEqual({ year: 2024, month: 5, day: 19 });
    expect(document.activeElement).toBe(input("picker"));
  });

  test("selecting with the mouse does not move focus to the input", async () => {
    mountPicker({ shouldCloseOnSelect: true });
    await settle();
    $("#elsewhere")!.focus();
    await openCalendar("picker");

    const target = day("2024-06-25");
    act(() => {
      target.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      target.click();
    });

    await closed();
    expect(input("picker").value).toBe("Jun 25, 2024");
    expect(document.activeElement).not.toBe(input("picker"));
  });

  test("closeOnEscape={false} keeps the calendar open", async () => {
    mountPicker({ closeOnEscape: false });
    await settle();
    input("picker").focus();
    await arrowDownIntoCalendar();

    press("Escape");
    await settle();

    expect(calendar()).not.toBe(null);
  });

  test("ArrowDown from a typed input still moves into the calendar", async () => {
    mountPicker({ allowManualInput: true });
    await settle();
    const field = input("picker");
    field.focus();

    typeInto(field, "Mar 4, 2023");
    act(() => {
      field.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
      );
    });
    await waitFor(() => expect(field.value).toBe("Mar 4, 2023"));

    await arrowDownIntoCalendar();

    expect(document.activeElement).toBe(day("2023-03-04"));
  });
});

describe("time picker keyboard", () => {
  const clock = () => $(".time-analog-wrapper");

  test("ArrowDown opens the clock and focuses it; Escape returns focus", async () => {
    const [, , Time] = createState<TimeValue>({ label: "", value: {} });
    mount(
      <Time>
        {(time, setTime) => (
          <TimeAnalogPicker value={time} setValue={setTime} inputProps={{ id: "time" }} />
        )}
      </Time>,
    );
    await settle();
    input("time").focus();

    press("ArrowDown");
    await waitFor(() => expect(document.activeElement).toBe(clock()));
    expect(clock()).not.toBe(null);

    press("Escape");
    await waitFor(() => expect(clock()).toBe(null));
    expect(document.activeElement).toBe(input("time"));
  });

  test("confirming with the keyboard returns focus when it closes", async () => {
    const [time, , Time] = createState<TimeValue>({ label: "", value: {} });
    mount(
      <Time>
        {(value, setValue) => (
          <TimeAnalogPicker
            value={value}
            setValue={setValue}
            shouldCloseOnSelect
            inputProps={{ id: "time" }}
          />
        )}
      </Time>,
    );
    await settle();
    input("time").focus();
    press("ArrowDown");
    await waitFor(() => expect(document.activeElement).toBe(clock()));

    // Hour, confirm, minute, confirm.
    press("ArrowUp");
    await settle();
    press("Enter");
    await settle();
    press("ArrowUp");
    await settle();
    press("ArrowUp");
    await settle();
    press("Enter");

    await waitFor(() => expect(clock()).toBe(null));
    expect(document.activeElement).toBe(input("time"));
    expect(time().value.hour).not.toBe(undefined);
    expect(time().value.minute).not.toBe(undefined);
    expect(input("time").value).toBe(time().label);
  });
});

describe("calendar keyboard navigation", () => {
  const mountOn = (
    date: { year: number; month: number; day: number },
    props: Record<string, unknown> = {},
  ) => {
    const [, , Value] = createState<PickerValue>({
      label: "",
      value: { selectedDateObject: date },
    });
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup
            value={v}
            setValue={set}
            inputProps={{ id: "picker" }}
            {...props}
          />
        )}
      </Value>,
    );
  };
  const focusedDate = () => (document.activeElement as HTMLElement)?.dataset.date;

  test("PageDown from December moves to January of the next year", async () => {
    mountOn({ year: 2024, month: 11, day: 15 });
    await settle();
    input("picker").focus();
    await arrowDownIntoCalendar();

    press("PageDown");
    await waitFor(() => expect(focusedDate()).toBe("2025-01-15"));
  });

  test("Shift+PageDown moves to the same day next year", async () => {
    mountOn({ year: 2024, month: 5, day: 20 });
    await settle();
    input("picker").focus();
    await arrowDownIntoCalendar();

    press("PageDown", { shiftKey: true });
    await waitFor(() => expect(focusedDate()).toBe("2025-06-20"));
  });

  test("Shift+PageUp moves to the same day last year", async () => {
    mountOn({ year: 2024, month: 0, day: 31 });
    await settle();
    input("picker").focus();
    await arrowDownIntoCalendar();

    press("PageUp", { shiftKey: true });
    await waitFor(() => expect(focusedDate()).toBe("2023-01-31"));
  });

  test("skipping a disabled last day still moves into the next month", async () => {
    mountOn(
      { year: 2024, month: 5, day: 29 },
      { hideOutSideDays: true, disabledDays: [{ year: 2024, month: 5, day: 30 }] },
    );
    await settle();
    input("picker").focus();
    await arrowDownIntoCalendar();
    expect(focusedDate()).toBe("2024-06-29");

    press("ArrowRight");
    await waitFor(() => expect(focusedDate()).toBe("2024-07-01"));
  });
});
