import { act } from "react";
import { describe, expect, test } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import { calendar, header, mount, openCalendar, waitFor } from "./helpers";

// Fixed in simple-datejs after 1.1.2, so these only run against the local
// date helpers (`pnpm run test:local`) until the picker depends on a release
// that has the fix.
const localDateHelpers = process.env.SIMPLE_DATEJS === "local";

// The year page holding 2024 runs from 2021 to 2040.
const openYears = async () => {
  await openCalendar("picker");
  act(() => {
    calendar()!
      .querySelector<HTMLButtonElement>('button[aria-label$="Select a year"]')!
      .click();
  });
  await waitFor(() => yearOption("2024"));
};

const yearOption = (year: string) => {
  const option = calendar()?.querySelector<HTMLButtonElement>(
    `button[data-selector-option="true"][data-value="${year}"]`,
  );
  if (!option) throw new Error(`Year ${year} is not on screen`);
  return option;
};

describe.runIf(localDateHelpers)("year selector with an enabled range", () => {
  const mountPicker = () =>
    mount(
      <DatePickerGroup
        inputProps={{ id: "picker" }}
        startingMonth={5}
        startingYear={2024}
        enabledDays={[
          {
            start: { year: 2022, month: 2, day: 10 },
            end: { year: 2026, month: 8, day: 20 },
          },
        ]}
      />,
    );

  test("every year of the range can be chosen", async () => {
    mountPicker();
    await openYears();
    for (const year of ["2022", "2023", "2024", "2025", "2026"]) {
      expect(yearOption(year).disabled, year).toBe(false);
    }
  });

  test("years outside the range cannot", async () => {
    mountPicker();
    await openYears();
    for (const year of ["2021", "2027", "2030"]) {
      expect(yearOption(year).disabled, year).toBe(true);
    }
  });

  test("choosing a year in the middle of the range moves the calendar", async () => {
    mountPicker();
    await openYears();
    act(() => {
      yearOption("2023").click();
    });
    await waitFor(() => expect(header()).toBe("June 2023"));
  });
});
