import { useEffect } from "react";
import { expect, test } from "vitest";
import { useDaysArray } from "../src/hooks/useDaysArray";
import { boolAttr } from "../src/utils";
import { mount, takeWarnings } from "./helpers";

test("a console warning fails the test", () => {
  console.warn("boom");
  expect(takeWarnings()).toEqual(["boom"]);
});

test("mount renders under StrictMode", () => {
  let runs = 0;
  const Probe = () => {
    useEffect(() => {
      runs++;
    }, []);
    return <i />;
  };
  mount(<Probe />);
  expect(runs).toBe(2);
});

test("boolAttr gives string values", () => {
  expect(boolAttr(true)).toBe("true");
  expect(boolAttr(false)).toBe("false");
});

test("useDaysArray matches the Solid grid", () => {
  const grid = (fixedWeeks?: boolean) => {
    let out!: ReturnType<typeof useDaysArray>;
    const Probe = () => {
      out = useDaysArray({ month: 0, year: 2026, weekStartDay: 1, locale: "en", fixedWeeks });
      return null;
    };
    mount(<Probe />);
    return out;
  };
  const plain = grid();
  expect(plain).toHaveLength(5);
  expect(plain[0][0]).toMatchObject({ value: "29", month: "prev" });
  expect(grid(true)).toHaveLength(6);
});
