import { createSignal } from "solid-js";
import { describe, expect, test } from "vitest";
import TimeAnalogPicker from "../src/components/TimeAnalogPicker";
import type { TimeValue } from "../src/interface/general";
import { $, input, mount, settle, waitFor } from "./helpers";

const mountTime = (props: Record<string, unknown>, value: TimeValue["value"] = {}) => {
  const [time, setTime] = createSignal<TimeValue>({ label: "", value });
  mount(() => (
    <TimeAnalogPicker
      value={time}
      setValue={setTime}
      inputProps={{ id: "time" }}
      {...props}
    />
  ));
  return time;
};

const open = async (selector: string) => {
  await settle();
  input("time").click();
  return waitFor(() => {
    const element = $(selector);
    if (!element) throw new Error(`${selector} did not open`);
    return element;
  });
};

const option = (column: string, value: string | number) => {
  const element = $<HTMLButtonElement>(
    `[data-time-column="${column}"] button[data-value="${value}"]`,
  );
  if (!element) throw new Error(`No ${column} option ${value}`);
  return element;
};

describe("time limits check the whole time", () => {
  test("PM in the meridiem column can't push the time past maxTime", async () => {
    mountTime({ variant: "columns", maxTime: { hour: 17 } });
    await open('[data-time-column="hour"]');

    option("hour", 9).click();
    await settle();
    option("meridiem", "PM").click();
    await settle();

    expect(option("meridiem", "AM").dataset.selected).toBe("true");
    expect(option("meridiem", "PM").dataset.selected).toBe("false");
  });

  test("the PM button can't push the time past maxTime", async () => {
    mountTime({ maxTime: { hour: 17 } }, { hour: 9, minute: 0 });
    await open("[data-meridiem]");

    $<HTMLButtonElement>('[data-meridiem="PM"]')!.click();
    await settle();

    expect($('[data-meridiem="AM"]')!.dataset.selected).toBe("true");
  });

  test("an hour is disabled when the chosen minutes would pass maxTime", async () => {
    mountTime({ variant: "columns", hourCycle: 24, maxTime: { hour: 17 } });
    await open('[data-time-column="hour"]');

    option("minute", 30).click();
    await settle();

    expect(option("hour", 16).disabled).toBe(false);
    expect(option("hour", 17).disabled).toBe(true);
  });
});

describe("time column keyboard focus", () => {
  test("the tab stop goes to the first enabled hour", async () => {
    mountTime({ variant: "columns", hourCycle: 24, minTime: { hour: 9 } });
    await open('[data-time-column="hour"]');

    const tabStops = [
      ...document.querySelectorAll<HTMLButtonElement>(
        '[data-time-column="hour"] button[tabindex="0"]',
      ),
    ];
    expect(tabStops.map((b) => b.dataset.value)).toEqual(["9"]);
  });
});
