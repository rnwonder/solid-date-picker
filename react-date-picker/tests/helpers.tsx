import { StrictMode, act } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { afterEach, expect, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const roots: Root[] = [];

/** Render into a fresh container under StrictMode; everything is removed after the test. */
export const mount = (ui: ReactElement) => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  roots.push(root);
  act(() => {
    root.render(<StrictMode>{ui}</StrictMode>);
  });
  return container;
};

// React dev warnings (and any console.warn / console.error) fail the test
// that caused them.
const warnings: string[] = [];
for (const level of ["warn", "error"] as const) {
  console[level] = (...args: unknown[]) => {
    warnings.push(args.map(String).join(" "));
  };
}

/** Returns the warnings captured so far and clears the buffer. */
export const takeWarnings = () => warnings.splice(0);

afterEach(() => {
  act(() => {
    roots.splice(0).forEach((root) => root.unmount());
  });
  document.body.innerHTML = "";
  expect(warnings.splice(0)).toEqual([]);
});

/** Let React render and the popover register its listeners. */
export const settle = () =>
  act(async () => {
    await new Promise<void>((done) => setTimeout(done, 0));
  });

export const waitFor = async <T,>(check: () => T): Promise<T> => {
  let result!: T;
  await act(async () => {
    result = await vi.waitFor(check, { timeout: 1000, interval: 5 });
  });
  return result;
};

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
  act(() => {
    input(id).click();
  });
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
          ?.querySelector(`button[aria-label="${label}"]`)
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
  act(() => {
    calendar()!
      .querySelector<HTMLButtonElement>('button[aria-label^="Move forward"]')!
      .click();
  });

export const prevMonth = () =>
  act(() => {
    calendar()!
      .querySelector<HTMLButtonElement>('button[aria-label^="Move backward"]')!
      .click();
  });

/** A key press on the focused element: keydown, then keyup. */
export const press = (key: string, modifiers: KeyboardEventInit = {}) => {
  const init = { key, bubbles: true, cancelable: true, composed: true, ...modifiers };
  act(() => {
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", init));
    document.activeElement!.dispatchEvent(new KeyboardEvent("keyup", init));
  });
};
