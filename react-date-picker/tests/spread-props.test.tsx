import { describe, expect, test } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import TimeAnalogPicker from "../src/components/TimeAnalogPicker";
import { TimeClock } from "../src/components/TimeClock";
import MonthSelector from "../src/components/MonthSelectorExport";
import YearSelector from "../src/components/YearSelectorExport";
import { $, createState, mount, settle } from "./helpers";

// Spreading an object of options into the props (<Calendar {...options} />)
// must render without React warnings (the helpers fail the test on any).
describe("props spread from a reactive object", () => {
  const dateOptions: Record<string, unknown> = {
    monthYearSelectorMode: "combined",
    weekDaysType: "single",
    noButtonAnimation: true,
  };
  const timeOptions: Record<string, unknown> = { variant: "columns" };

  test("Calendar", async () => {
    mount(<Calendar {...dateOptions} />);
    await settle();
    expect($(".date-picker-wrapper")).not.toBe(null);
  });

  test("DatePicker", async () => {
    mount(<DatePickerGroup {...dateOptions} inputProps={{ id: "picker" }} />);
    await settle();
    expect($("#picker")).not.toBe(null);
  });

  test("TimeClock", async () => {
    mount(<TimeClock {...timeOptions} />);
    await settle();
    expect($(".time-picker-columns")).not.toBe(null);
  });

  test("TimePicker", async () => {
    mount(<TimeAnalogPicker {...timeOptions} inputProps={{ id: "time" }} />);
    await settle();
    expect($("#time")).not.toBe(null);
  });
});

describe("props spread from a reactive object (more components)", () => {
  const rangeOptions: Record<string, unknown> = {
    type: "range",
    twoMonthsDisplay: true,
    showWeekNumbers: true,
  };
  const selectorOptions: Record<string, unknown> = {
    monthSelectorType: "full-size",
    yearSelectorType: "full-size",
  };

  test("Calendar with two months, a range and week numbers", async () => {
    mount(<Calendar {...rangeOptions} />);
    await settle();
    expect($(".date-picker-wrapper")).not.toBe(null);
  });

  test("MonthSelector and YearSelector", async () => {
    const [, , Month] = createState(0);
    const [, , Year] = createState(2024);
    mount(
      <>
        <Month>
          {(month, setMonth) => (
            <MonthSelector {...selectorOptions} month={month} setMonth={setMonth} />
          )}
        </Month>
        <Year>
          {(year, setYear) => (
            <YearSelector {...selectorOptions} year={year} setYear={setYear} />
          )}
        </Year>
      </>,
    );
    await settle();
    expect(document.body.textContent).toContain("2024");
  });
});
