import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { mount, settle } from "./helpers";

// jsdom has no CSS cascade, so the contrast is computed from the colour
// tokens in index.css and the opacity class the calendar actually renders.
// The React build generates its styles from the Solid package's index.css.
const css = readFileSync(join(import.meta.dirname, "../../solid-date-picker/src/index.css"), "utf8");

const tokens = (selector: string) => {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`No ${selector} block in index.css`);
  const body = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...body.matchAll(/(--rn-dp-[\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map(([, name, value]) => [name, value]),
  );
};
const light = tokens(":root");
const dark = { ...light, ...tokens('[data-rn-color-scheme="dark"]') };
const lightInDark = { ...dark, ...tokens('[data-rn-color-scheme="light"]') };

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** `foreground` drawn at `opacity` over `background`. */
const blend = (foreground: Rgb, background: Rgb, opacity: number) =>
  foreground.map((c, i) => Math.round(c * opacity + background[i] * (1 - opacity))) as Rgb;

/** Opacity of the first rendered day outside the month, from its class. */
const outsideDayOpacity = async () => {
  mount(<Calendar startingMonth={11} startingYear={2026} />);
  await settle();
  const day = document.querySelector('button[data-day-number-not-current-month="true"]')!;
  const match = day.className.match(/(?:^|\s)rn-opacity-(?:\[([\d.]+)\]|(\d+))(?:\s|$)/);
  if (!match) throw new Error("Outside-month day has no opacity class");
  return match[1] ? Number(match[1]) : Number(match[2]) / 100;
};

describe("default colours meet WCAG AA text contrast (4.5:1)", () => {
  for (const [scheme, t] of [["light", light], ["dark", dark], ["light inside dark", lightInDark]] as const) {
    test(`week day names and week numbers (${scheme})`, () => {
      for (const surface of [t["--rn-dp-surface"], t["--rn-dp-surface-raised"]]) {
        expect(contrast(rgb(t["--rn-dp-text-muted"]), rgb(surface))).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`days outside the month (${scheme})`, async () => {
      const opacity = await outsideDayOpacity();
      for (const surface of [t["--rn-dp-surface"], t["--rn-dp-surface-raised"]]) {
        const faded = blend(rgb(t["--rn-dp-text"]), rgb(surface), opacity);
        expect(contrast(faded, rgb(surface))).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});
