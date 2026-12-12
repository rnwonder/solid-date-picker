import type { ReactElement } from "react";
import { createGridStore } from "../src/store/gridStore";

/** The package entries the server rendering cases use. */
export interface Entries {
  DatePicker: typeof import("../src/index").default;
  Calendar: typeof import("../src/calendar").default;
  TimePicker: typeof import("../src/timePicker").default;
  TimeClock: typeof import("../src/timePicker").TimeClock;
  MonthSelector: typeof import("../src/monthSelector").default;
  YearSelector: typeof import("../src/yearSelector").default;
  CalendarArea: typeof import("../src/calendarArea").default;
  Popover: typeof import("../src/popover").default;
  RnPortal: typeof import("../src/rnPortal").default;
}

/** Loads the entries through the package's entry files. */
export const loadEntries = async (): Promise<Entries> => {
  const [index, calendar, timePicker, month, year, area, popover, portal] =
    await Promise.all([
      import("../src/index"),
      import("../src/calendar"),
      import("../src/timePicker"),
      import("../src/monthSelector"),
      import("../src/yearSelector"),
      import("../src/calendarArea"),
      import("../src/popover"),
      import("../src/rnPortal"),
    ]);
  return {
    DatePicker: index.default,
    Calendar: calendar.default,
    TimePicker: timePicker.default,
    TimeClock: timePicker.TimeClock,
    MonthSelector: month.default,
    YearSelector: year.default,
    CalendarArea: area.default,
    Popover: popover.default,
    RnPortal: portal.default,
  };
};

const noop = () => {};

export const calendarValue = {
  selectedDateObject: { year: 2020, month: 0, day: 15 },
};

/** Elements to render on the server (and hydrate), by name. */
export const cases = (e: Entries): Record<string, ReactElement> => ({
  "closed DatePicker": <e.DatePicker inputProps={{ id: "closed" }} />,
  "defaultOpen DatePicker": <e.DatePicker inputProps={{ id: "open" }} defaultOpen />,
  "controlled DatePicker": (
    <e.DatePicker
      inputProps={{ id: "controlled" }}
      value={{ label: "", value: { selected: "2021-03-10T00:00:00" } }}
      setValue={noop}
    />
  ),
  "range DatePicker": (
    <e.DatePicker
      inputProps={{ id: "range" }}
      type="range"
      value={{
        label: "",
        value: {
          startDateObject: { year: 2022, month: 4, day: 2 },
          endDateObject: { year: 2022, month: 4, day: 9 },
        },
      }}
      setValue={noop}
    />
  ),
  TimePicker: <e.TimePicker inputProps={{ id: "time" }} />,
  "defaultOpen TimePicker": <e.TimePicker inputProps={{ id: "time-open" }} defaultOpen />,
  TimeClock: <e.TimeClock />,
  Calendar: <e.Calendar />,
  "Calendar with a value": <e.Calendar value={calendarValue} />,
  "multiple Calendar": (
    <e.Calendar
      type="multiple"
      value={{
        multipleDateObject: [
          { year: 2019, month: 6, day: 3 },
          { year: 2019, month: 6, day: 8 },
        ],
      }}
    />
  ),
  "Calendar with startingMonth": <e.Calendar startingMonth={8} startingYear={2018} />,
  MonthSelector: <e.MonthSelector month={0} setMonth={noop} />,
  YearSelector: <e.YearSelector year={2020} setYear={noop} />,
  CalendarArea: (
    <e.CalendarArea
      month={0}
      year={2020}
      handleDayClick={noop}
      onHoverDay={noop}
      onHoverDayEnd={noop}
      startDay={undefined}
      endDay={undefined}
      multipleObject={[]}
      store={createGridStore()}
    />
  ),
  Popover: (
    <e.Popover content={<div>content</div>}>
      <button type="button">trigger</button>
    </e.Popover>
  ),
  "open Popover": (
    <e.Popover content={<div>content</div>} isShown setIsShown={noop}>
      <button type="button">trigger</button>
    </e.Popover>
  ),
  RnPortal: (
    <e.RnPortal isShown setIsShown={noop}>
      <div>portal</div>
    </e.RnPortal>
  ),
});

/** Records console.warn / console.error calls until `restore` is called. */
export const trapConsole = () => {
  const messages: string[] = [];
  const original = { warn: console.warn, error: console.error };
  for (const level of ["warn", "error"] as const) {
    console[level] = (...args: unknown[]) => {
      messages.push(args.map(String).join(" "));
    };
  }
  return {
    messages,
    restore: () => Object.assign(console, original),
  };
};

/** Text of the header button with this aria-label. */
export const headerText = (html: string, label: string) =>
  html.match(new RegExp(`aria-label="[^"]*${label}"[^>]*>([^<]*)<`))?.[1].trim();

/** ISO dates of the selected days of the current month. */
export const selectedDates = (html: string) =>
  [...html.matchAll(/<button[^>]*data-day-number="true"[^>]*>/g)]
    .map(([tag]) => tag)
    .filter(
      (tag) =>
        tag.includes('data-day-number-not-current-month="false"') &&
        (tag.includes('data-day-number-selected="true"') ||
          tag.includes('data-day-number-is-multiple-selected="true"')),
    )
    .map((tag) => tag.match(/data-date="([^"]*)"/)?.[1]);
