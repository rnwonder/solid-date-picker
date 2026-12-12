import { act } from "react";
import { expect, test } from "vitest";
import Calendar from "../src/components/CalendarExport";
import { $, mount, settle } from "./helpers";

const trigger = () =>
  $<HTMLButtonElement>('button[aria-label$="Select a month"]')!;
const dropdown = () => $('[data-type="date-selector-wrapper"]');

/**
 * A real pointer click: pointerdown, then click (jsdom's .click() sends only
 * the click). Separate act() calls, because the browser lets React render
 * between the two events.
 */
const pointerClick = async (el: HTMLElement) => {
  act(() => {
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  });
  act(() => {
    el.click();
  });
  await settle();
};

const openDropdown = async () => {
  await pointerClick(trigger());
  expect(dropdown()).not.toBeNull();
  expect(trigger().getAttribute("aria-expanded")).toBe("true");
};

test("the compact dropdown's trigger closes it again", async () => {
  mount(<Calendar monthSelectorType="compact-dropdown" />);
  await settle();
  await openDropdown();

  await pointerClick(trigger());

  expect(dropdown()).toBeNull();
  expect(trigger().getAttribute("aria-expanded")).toBe("false");
});

test("a click outside closes the compact dropdown", async () => {
  mount(<Calendar monthSelectorType="compact-dropdown" />);
  await settle();
  await openDropdown();

  await pointerClick(document.body);

  expect(dropdown()).toBeNull();
});

test("a click inside the compact dropdown keeps it open", async () => {
  mount(<Calendar monthSelectorType="compact-dropdown" />);
  await settle();
  await openDropdown();

  await pointerClick(dropdown()!);

  expect(dropdown()).not.toBeNull();
});
