import { render } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { attribution } from "solid-js/attribution";
import { afterEach, expect, vi } from "vitest";

const disposers: Array<() => void> = [];

/** Render into a fresh container; everything is removed after the test. */
export const mount = (ui: () => JSX.Element) => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  disposers.push(render(ui, container));
  return container;
};

// Solid dev warnings fail the test that caused them. The attribution engine
// adds the diagnostics the dev server shows in the browser (an effect that
// writes its own source, derived state copied by an effect, ...).
attribution.enable({ log: false });
// Compute-time budgets depend on the machine running the tests.
const TIMING_DIAGNOSTICS = /^\[(HOT_SCOPE_TIME|WASTED_RECOMPUTE)\]/;
const warnings: string[] = [];
for (const level of ["warn", "error"] as const) {
  console[level] = (...args: unknown[]) => {
    const message = args.map(String).join(" ");
    if (!TIMING_DIAGNOSTICS.test(message)) warnings.push(message);
  };
}

afterEach(() => {
  disposers.splice(0).forEach((dispose) => dispose());
  document.body.innerHTML = "";
  expect(warnings.splice(0)).toEqual([]);
});

/** Let Solid render and the popover register its listeners. */
export const settle = () => new Promise<void>((done) => setTimeout(done, 0));

export const waitFor = <T,>(check: () => T) =>
  vi.waitFor(check, { timeout: 1000, interval: 5 });

export const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector);

export const input = (id: string) => {
  const element = $<HTMLInputElement>(`#${id}`);
  if (!element) throw new Error(`No input #${id}`);
  return element;
};

/** The open calendar (rendered in a portal). */
export const calendar = () => $(".date-picker-wrapper");

export const openCalendar = async (id: string) => {
  input(id).click();
  return waitFor(() => {
    const element = calendar();
    if (!element) throw new Error("The calendar did not open");
    return element;
  });
};

export const closed = () =>
  waitFor(() => {
    if (calendar()) throw new Error("The calendar is still open");
  });

/** A day of the month on screen, by ISO date (`2024-06-10`). */
export const day = (iso: string) => {
  const element = calendar()?.querySelector<HTMLButtonElement>(
    `button[data-day-number="true"][data-date="${iso}"][data-day-number-not-current-month="false"]`,
  );
  if (!element) throw new Error(`Day ${iso} is not on screen`);
  return element;
};

/** Month and year shown in the calendar header, e.g. "June 2024". */
export const header = () =>
  ["Select a month", "Select a year"]
    .map(
      (label) =>
        calendar()
          ?.querySelector(`button[aria-label$="${label}"]`)
          ?.textContent?.trim() || "",
    )
    .join(" ");

export const selectedDays = () =>
  [
    ...(calendar()?.querySelectorAll<HTMLButtonElement>(
      'button[data-day-number="true"][data-day-number-not-current-month="false"]',
    ) || []),
  ]
    .filter(
      (button) =>
        button.dataset.dayNumberSelected === "true" ||
        button.dataset.dayNumberIsMultipleSelected === "true",
    )
    .map((button) => button.dataset.date);

export const nextMonth = () =>
  calendar()!
    .querySelector<HTMLButtonElement>('button[aria-label^="Move forward"]')!
    .click();

export const prevMonth = () =>
  calendar()!
    .querySelector<HTMLButtonElement>('button[aria-label^="Move backward"]')!
    .click();

/** A key press on the focused element: keydown, then keyup. */
export const press = (key: string, modifiers: KeyboardEventInit = {}) => {
  const init = { key, bubbles: true, cancelable: true, composed: true, ...modifiers };
  document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", init));
  document.activeElement!.dispatchEvent(new KeyboardEvent("keyup", init));
};
