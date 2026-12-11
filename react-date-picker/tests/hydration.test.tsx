// @vitest-environment node
// Server-renders each case in plain Node (no DOM globals), then installs a
// jsdom window, loads the components again and hydrates the server HTML.
// Hydration must not report a mismatch or log anything.
import { beforeAll, describe, expect, test, vi } from "vitest";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { builtinEnvironments } from "vitest/runtime";
import {
  cases,
  headerText,
  loadEntries,
  selectedDates,
  trapConsole,
} from "./ssr-cases";

const HYDRATED = [
  "closed DatePicker",
  "defaultOpen DatePicker",
  "controlled DatePicker",
  "range DatePicker",
  "TimePicker",
  "defaultOpen TimePicker",
  "Calendar with a value",
  "multiple Calendar",
  "Calendar with startingMonth",
];

/** Installs the jsdom globals the same way Vitest's jsdom environment does. */
const installDom = async () => {
  await builtinEnvironments.jsdom.setup(globalThis, {});
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
    true;
};

let html: Record<string, string> = {};
let serverMessages: string[] = [];
let clientElements: Record<string, ReactElement>;
let act: typeof import("react").act;
let hydrateRoot: typeof import("react-dom/client").hydrateRoot;

beforeAll(async () => {
  const trap = trapConsole();
  try {
    const elements = cases(await loadEntries());
    html = Object.fromEntries(
      HYDRATED.map((name) => [name, renderToString(elements[name])]),
    );
  } finally {
    trap.restore();
  }
  serverMessages = trap.messages;

  await installDom();
  vi.resetModules();
  ({ act } = await import("react"));
  ({ hydrateRoot } = await import("react-dom/client"));
  clientElements = cases(await loadEntries());
});

describe("hydration", () => {
  test("the server render logs nothing", () => {
    expect(serverMessages).toEqual([]);
  });

  test("the server HTML of an inline Calendar shows its value", () => {
    expect(headerText(html["Calendar with a value"], "Select a month")).toBe(
      "January",
    );
    expect(headerText(html["Calendar with a value"], "Select a year")).toBe(
      "2020",
    );
    expect(selectedDates(html["Calendar with a value"])).toEqual([
      "2020-01-15",
    ]);
    expect(selectedDates(html["multiple Calendar"])).toEqual([
      "2019-07-03",
      "2019-07-08",
    ]);
    expect(
      headerText(html["Calendar with startingMonth"], "Select a month"),
    ).toBe("September");
  });

  test.each(HYDRATED)("%s hydrates without mismatches or warnings", async (name) => {
    const trap = trapConsole();
    const errors: string[] = [];
    const container = document.createElement("div");
    container.innerHTML = html[name];
    document.body.appendChild(container);
    try {
      const root = await act(async () =>
        hydrateRoot(container, clientElements[name], {
          onRecoverableError: (error) => errors.push(String(error)),
        }),
      );
      await act(async () => {
        await new Promise((done) => setTimeout(done, 10));
      });
      // An open picker shows its calendar or clock once hydrated.
      if (name.startsWith("defaultOpen")) {
        expect(
          document.querySelector(".date-picker-wrapper, .time-picker-wrapper"),
          name,
        ).not.toBeNull();
      }
      await act(async () => root.unmount());
    } finally {
      trap.restore();
      document.body.innerHTML = "";
    }
    expect({ errors, console: trap.messages }).toEqual({ errors: [], console: [] });
  });
});
