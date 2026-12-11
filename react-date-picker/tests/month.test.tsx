import { describe, expect, test } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import type { PickerValue } from "../src/interface/general";
import {
  createState,
  header,
  mount,
  nextMonth,
  openCalendar,
  prevMonth,
  selectedDays,
  waitFor,
} from "./helpers";

// January is month 0, which is falsy: these used to fall back to another month.
describe("January", () => {
  const mountMonthYear = (initialMonth: number) => {
    const [month, setMonth, Month] = createState(initialMonth);
    const [year, , Year] = createState(2024);
    mount(
      <Month>
        {(m, setM) => (
          <Year>
            {(y, setY) => (
              <DatePickerGroup
                month={m}
                setMonth={setM}
                year={y}
                setYear={setY}
                inputProps={{ id: "picker" }}
              />
            )}
          </Year>
        )}
      </Month>,
    );
    return { month, setMonth, year };
  };

  test("a controlled month of 0 opens on January", async () => {
    const { month, year } = mountMonthYear(0);

    await openCalendar("picker");

    expect(header()).toBe("January 2024");
    expect([month(), year()]).toEqual([0, 2024]);
  });

  test("navigation from a controlled January", async () => {
    const { month, year } = mountMonthYear(0);
    await openCalendar("picker");

    nextMonth();
    await waitFor(() => expect(header()).toBe("February 2024"));
    expect([month(), year()]).toEqual([1, 2024]);

    prevMonth();
    await waitFor(() => expect(header()).toBe("January 2024"));
    prevMonth();
    await waitFor(() => expect(header()).toBe("December 2023"));
    expect([month(), year()]).toEqual([11, 2023]);

    nextMonth();
    await waitFor(() => expect(header()).toBe("January 2024"));
    expect([month(), year()]).toEqual([0, 2024]);
  });

  test("the month set back to January from outside", async () => {
    const { setMonth } = mountMonthYear(5);
    await openCalendar("picker");
    expect(header()).toBe("June 2024");

    setMonth(0);
    await waitFor(() => expect(header()).toBe("January 2024"));

    nextMonth();
    await waitFor(() => expect(header()).toBe("February 2024"));
  });

  test("startingMonth 0", async () => {
    mount(
      <DatePickerGroup startingMonth={0} startingYear={2023} inputProps={{ id: "picker" }} />,
    );

    await openCalendar("picker");

    expect(header()).toBe("January 2023");
  });

  test("a single value in January opens on January", async () => {
    const [, , Value] = createState<PickerValue>({
      label: "",
      value: { selectedDateObject: { year: 2020, month: 0, day: 15 } },
    });
    mount(
      <Value>
        {(v, set) => (
          <DatePickerGroup value={v} setValue={set} inputProps={{ id: "picker" }} />
        )}
      </Value>,
    );

    await openCalendar("picker");

    expect(header()).toBe("January 2020");
    expect(selectedDays()).toEqual(["2020-01-15"]);
  });

  test("multiple dates ending in January open on that January", async () => {
    const [, , Value] = createState<PickerValue>({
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
            inputProps={{ id: "picker" }}
          />
        )}
      </Value>,
    );

    await openCalendar("picker");

    expect(header()).toBe("January 2021");
    expect(selectedDays()).toEqual(["2021-01-05"]);
  });
});
