import { afterEach, describe, expect, test, vi } from "vitest";
import { numberFormatter } from "../localHelpers";

const expected = (num: number, locale?: any) =>
  new Intl.NumberFormat(locale || "en-US", { useGrouping: false }).format(num);

describe("numberFormatter", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("formats like a fresh Intl.NumberFormat for each locale", () => {
    const locales = [
      undefined,
      "en-US",
      "ar-EG",
      "zh-u-nu-hanidec",
      "fa-IR",
      ["de-DE", "en-US"],
      new Intl.Locale("hi-IN-u-nu-deva"),
    ];
    for (const locale of locales) {
      for (const num of [0, 1, 7, 10, 31, 2024, 12345]) {
        expect(numberFormatter(num, locale as any)).toBe(expected(num, locale));
      }
    }
  });

  test("reuses one Intl.NumberFormat per locale", () => {
    // Vitest 4 spies called with `new` don't construct native classes, so
    // the spy builds the real formatter itself.
    const NumberFormat = Intl.NumberFormat;
    const spy = vi
      .spyOn(Intl, "NumberFormat")
      .mockImplementation(function (...args: ConstructorParameters<typeof NumberFormat>) {
        return new NumberFormat(...args);
      } as unknown as typeof NumberFormat);
    for (let i = 1; i <= 31; i++) numberFormatter(i, "th-TH-u-nu-thai");
    for (let i = 1; i <= 31; i++) numberFormatter(i, "th-TH-u-nu-thai");
    expect(spy.mock.calls.length).toBeLessThanOrEqual(1);
  });
});
