import { CustomAccessor } from "./generate";
import { Locale } from "./types";

export const getAccessorValue = <T>(accessor: CustomAccessor<T>): T => {
  return typeof accessor === "function" ? (accessor as () => T)() : accessor;
};

// Creating an Intl.NumberFormat is expensive and this runs for every day cell,
// so keep one formatter per locale.
const numberFormatters = new Map<string, Intl.NumberFormat>();

export const numberFormatter = (num: number, locale?: Locale) => {
  const resolved = (locale as any) || "en-US";
  const key = Array.isArray(resolved)
    ? resolved.map(String).join(",")
    : String(resolved);
  let formatter = numberFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(resolved, { useGrouping: false });
    numberFormatters.set(key, formatter);
  }
  return formatter.format(num);
};

export const modifiedDate = (
  year: number,
  month: number,
  day: number | undefined,
) => {
  const result = new Date(year, month, day);
  result.setFullYear(year);
  return result;
};
