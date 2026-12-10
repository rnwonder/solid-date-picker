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
    const hours: (number | undefined)[] = [];
    mountTime({
      variant: "columns",
      maxTime: { hour: 17 },
      onChange: (time: { hour?: number }) => hours.push(time.hour),
    });
    await open('[data-time-column="hour"]');

    option("hour", 9).click();
    await settle();
    option("meridiem", "PM").click();
    await settle();

    // 9 PM isn't allowed: the hour moves to the closest allowed one, 5 PM.
    expect(option("meridiem", "PM").dataset.selected).toBe("true");
    expect(option("hour", 5).dataset.selected).toBe("true");
    expect(hours.every((hour) => hour === undefined || hour <= 17)).toBe(true);
  });

  test("the PM button can't push the time past maxTime", async () => {
    const hours: (number | undefined)[] = [];
    mountTime(
      { maxTime: { hour: 17 }, onChange: (time: { hour?: number }) => hours.push(time.hour) },
      { hour: 9, minute: 0 },
    );
    await open("[data-meridiem]");

    $<HTMLButtonElement>('[data-meridiem="PM"]')!.click();
    await settle();

    expect($('[data-meridiem="PM"]')!.dataset.selected).toBe("true");
    expect(hours.at(-1)).toBe(17);
    expect(hours.every((hour) => hour === undefined || hour <= 17)).toBe(true);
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

describe("switching AM/PM within limits", () => {
  test("PM moves to the closest allowed afternoon hour instead of being blocked", async () => {
    mountTime(
      { variant: "columns", minTime: { hour: 9 }, maxTime: { hour: 17 } },
      { hour: 9, minute: 0 },
    );
    await open('[data-time-column="hour"]');

    option("meridiem", "PM").click();
    await settle();

    expect(option("meridiem", "PM").dataset.selected).toBe("true");
    expect(option("hour", 5).dataset.selected).toBe("true");
    // 1 PM can now be picked.
    expect(option("hour", 1).disabled).toBe(false);
  });
});
