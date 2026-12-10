import { describe, expect, test, vi } from "vitest";
import {
  handleSelectorOptionClick,
  isOptionDisabledOnSelector,
  isOptionSelectedOnSelector,
} from "../selector";

const d = (year: number, month: number, day: number) => ({ year, month, day });

// Year options pass their value as the name (`useValueAsName`).
const yearDisabled = (
  year: number,
  props: Parameters<typeof isOptionDisabledOnSelector>[2],
) => isOptionDisabledOnSelector(String(year), 0, { useValueAsName: true, ...props });

// Month options are identified by their index (0 to 11).
const disabledMonths = (
  props: Parameters<typeof isOptionDisabledOnSelector>[2],
) =>
  Array.from({ length: 12 }, (_, month) => month).filter((month) =>
    isOptionDisabledOnSelector("", month, props),
  );

const ALL_MONTHS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

describe("isOptionSelectedOnSelector", () => {
  test("months compare the index", () => {
    expect(isOptionSelectedOnSelector("March", 2, { option: 2 })).toBe(true);
    expect(isOptionSelectedOnSelector("March", 2, { option: 3 })).toBe(false);
    expect(isOptionSelectedOnSelector("March", () => 2, { option: () => 2 })).toBe(
      true,
    );
  });

  test("years compare the value", () => {
    const props = { useValueAsName: true, option: 2024 };
    expect(isOptionSelectedOnSelector("2024", 7, props)).toBe(true);
    expect(isOptionSelectedOnSelector("2023", 7, props)).toBe(false);
  });
});

describe("isOptionDisabledOnSelector: years", () => {
  test("nothing is disabled without limits", () => {
    expect(yearDisabled(1990, {})).toBe(false);
    expect(yearDisabled(2090, {})).toBe(false);
  });

  test("minDate and maxDate", () => {
    const props = { minDate: d(2020, 5, 10), maxDate: d(2024, 2, 1) };
    expect(yearDisabled(2019, props)).toBe(true);
    expect(yearDisabled(2020, props)).toBe(false);
    expect(yearDisabled(2022, props)).toBe(false);
    expect(yearDisabled(2024, props)).toBe(false);
    expect(yearDisabled(2025, props)).toBe(true);
  });

  test("only minDate or only maxDate", () => {
    expect(yearDisabled(2019, { minDate: d(2020, 0, 1) })).toBe(true);
    expect(yearDisabled(2100, { minDate: d(2020, 0, 1) })).toBe(false);
    expect(yearDisabled(2025, { maxDate: d(2024, 0, 1) })).toBe(true);
    expect(yearDisabled(1900, { maxDate: d(2024, 0, 1) })).toBe(false);
  });

  test("an enabled range enables every year it touches", () => {
    const props = {
      enabledDays: [{ start: d(2020, 5, 10), end: d(2024, 2, 1) }],
    };
    expect(yearDisabled(2019, props)).toBe(true);
    expect(yearDisabled(2020, props)).toBe(false);
    expect(yearDisabled(2021, props)).toBe(false);
    expect(yearDisabled(2023, props)).toBe(false);
    expect(yearDisabled(2024, props)).toBe(false);
    expect(yearDisabled(2025, props)).toBe(true);
  });

  test("an enabled range inside one year", () => {
    const props = {
      enabledDays: [{ start: d(2024, 1, 10), end: d(2024, 1, 20) }],
    };
    expect(yearDisabled(2023, props)).toBe(true);
    expect(yearDisabled(2024, props)).toBe(false);
    expect(yearDisabled(2025, props)).toBe(true);
  });

  test("single enabled days and several entries", () => {
    const props = {
      enabledDays: [
        d(2018, 3, 4),
        { start: d(2021, 11, 20), end: d(2022, 0, 5) },
      ],
    };
    expect(yearDisabled(2017, props)).toBe(true);
    expect(yearDisabled(2018, props)).toBe(false);
    expect(yearDisabled(2019, props)).toBe(true);
    expect(yearDisabled(2020, props)).toBe(true);
    expect(yearDisabled(2021, props)).toBe(false);
    expect(yearDisabled(2022, props)).toBe(false);
    expect(yearDisabled(2023, props)).toBe(true);
  });
});

describe("isOptionDisabledOnSelector: months", () => {
  test("nothing is disabled without limits", () => {
    expect(disabledMonths({ year: 2024 })).toEqual([]);
  });

  test("minDate", () => {
    const minDate = d(2024, 3, 10);
    expect(disabledMonths({ minDate, year: 2023 })).toEqual(ALL_MONTHS);
    expect(disabledMonths({ minDate, year: 2024 })).toEqual([0, 1, 2]);
    expect(disabledMonths({ minDate, year: 2025 })).toEqual([]);
  });

  test("maxDate", () => {
    const maxDate = d(2024, 5, 20);
    expect(disabledMonths({ maxDate, year: 2023 })).toEqual([]);
    expect(disabledMonths({ maxDate, year: 2024 })).toEqual([6, 7, 8, 9, 10, 11]);
    // Every month of a year after maxDate is out of range.
    expect(disabledMonths({ maxDate, year: 2025 })).toEqual(ALL_MONTHS);
    expect(disabledMonths({ maxDate, year: 2030 })).toEqual(ALL_MONTHS);
  });

  test("minDate and maxDate together", () => {
    const props = { minDate: d(2023, 10, 5), maxDate: d(2024, 1, 20) };
    expect(disabledMonths({ ...props, year: 2022 })).toEqual(ALL_MONTHS);
    expect(disabledMonths({ ...props, year: 2023 })).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
    ]);
    expect(disabledMonths({ ...props, year: 2024 })).toEqual([
      2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
    expect(disabledMonths({ ...props, year: 2025 })).toEqual(ALL_MONTHS);
  });

  test("the year can be an accessor", () => {
    expect(
      disabledMonths({ maxDate: d(2024, 5, 20), year: () => 2024 }),
    ).toEqual([6, 7, 8, 9, 10, 11]);
  });

  test("enabledDays", () => {
    const enabledDays = [
      { start: d(2024, 2, 15), end: d(2024, 4, 2) },
      d(2024, 9, 31),
    ];
    expect(disabledMonths({ enabledDays, year: 2024 })).toEqual([
      0, 1, 5, 6, 7, 8, 10, 11,
    ]);
    expect(disabledMonths({ enabledDays, year: 2023 })).toEqual(ALL_MONTHS);
  });
});

describe("handleSelectorOptionClick", () => {
  test("a year option", () => {
    const setOption = vi.fn();
    const onYearChange = vi.fn();
    const onMonthChange = vi.fn();
    const onChange = vi.fn();
    const callback = vi.fn();

    handleSelectorOptionClick(
      3,
      "2031",
      {
        useValueAsName: true,
        setOption,
        onYearChange,
        onMonthChange,
        onChange,
        startDay: d(2024, 1, 10),
      },
      callback,
    );

    expect(setOption).toHaveBeenCalledWith(2031);
    expect(onYearChange).toHaveBeenCalledWith(2031);
    expect(onMonthChange).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith({
      type: "single",
      selectedDate: d(2031, 1, 10),
    });
    expect(callback).toHaveBeenCalledTimes(1);
  });

  test("a month option", () => {
    const setOption = vi.fn();
    const onYearChange = vi.fn();
    const onMonthChange = vi.fn();
    const onChange = vi.fn();

    handleSelectorOptionClick(0, "January", {
      setOption,
      onYearChange,
      onMonthChange,
      onChange,
      startDay: d(2024, 5, 10),
    });

    expect(setOption).toHaveBeenCalledWith(0);
    expect(onMonthChange).toHaveBeenCalledWith(0);
    expect(onYearChange).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith({
      type: "single",
      selectedDate: d(2024, 0, 10),
    });
  });

  test("range and multiple pickers don't emit a change", () => {
    for (const type of ["range", "multiple"] as const) {
      const onChange = vi.fn();
      handleSelectorOptionClick(4, "May", { onChange, type });
      expect(onChange).not.toHaveBeenCalled();
    }
  });
});
