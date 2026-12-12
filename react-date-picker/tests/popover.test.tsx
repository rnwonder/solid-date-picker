import { afterEach, describe, expect, test, vi } from "vitest";
import { act } from "react";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import { $, calendar, input, mount, openCalendar, settle, waitFor } from "./helpers";

// jsdom has no layout, so the input's position is faked: `inputTop` is where
// the input wrapper sits in the viewport.
let inputTop = 100;
const rect = (top: number, height: number, width: number) =>
  ({
    top,
    bottom: top + height,
    left: 50,
    right: 50 + width,
    width,
    height,
    x: 50,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect;

const fakeLayout = () => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      if (this.querySelector("#picker")) return rect(inputTop, 30, 200);
      return rect(0, 0, 0);
    },
  );
};

/** The fixed-position element the calendar is rendered in. */
const popoverTop = () => {
  let element: HTMLElement | null = calendar();
  while (element && element.style.position !== "fixed") {
    element = element.parentElement;
  }
  if (!element) throw new Error("No positioned popover");
  return parseFloat(element.style.top);
};

/**
 * Opens the calendar and waits past the popover's own delayed re-position
 * (100ms after opening), so that only a scroll event can move it afterwards.
 */
const openAndSettle = async () => {
  await openCalendar("picker");
  await waitFor(() => expect(popoverTop()).not.toBeNaN());
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 150));
  });
  return popoverTop();
};

const scroll = (target: EventTarget) =>
  act(() => {
    target.dispatchEvent(new Event("scroll"));
  });

afterEach(() => {
  vi.restoreAllMocks();
  inputTop = 100;
});

describe("popover position", () => {
  const mountInScrollArea = () =>
    mount(
      <div id="scroll-area" style={{ height: "160px", overflow: "auto" }}>
        <div style={{ height: "900px" }}>
          <DatePickerGroup inputProps={{ id: "picker" }} />
        </div>
      </div>,
    );

  test("follows the input when a scrollable ancestor scrolls", async () => {
    fakeLayout();
    mountInScrollArea();
    const before = await openAndSettle();

    // The container scrolls by 40px: the input moves up, and the scroll event
    // fires on the container (scroll events don't bubble).
    inputTop -= 40;
    scroll($("#scroll-area")!);

    await waitFor(() => expect(popoverTop()).toBe(before - 40));
  });

  test("follows the input when the page scrolls", async () => {
    fakeLayout();
    mountInScrollArea();
    const before = await openAndSettle();

    inputTop -= 25;
    scroll(document);

    await waitFor(() => expect(popoverTop()).toBe(before - 25));
  });

  test("scrolling inside the popover does not move it", async () => {
    fakeLayout();
    mountInScrollArea();
    const before = await openAndSettle();

    // A list inside the calendar scrolls while the input happens to move:
    // the popover must not be repositioned by that event.
    inputTop -= 40;
    scroll(calendar()!);
    await settle();

    expect(popoverTop()).toBe(before);
    expect(input("picker")).not.toBe(null);
  });
});

describe("matchInputWidth", () => {
  test("the popover matches the input but never gets narrower than the calendar", async () => {
    // jsdom has no layout: a 200px input (narrower than the 256px calendar).
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    mount(<DatePickerGroup inputProps={{ id: "picker" }} matchInputWidth />);
    await openCalendar("picker");
    let element: HTMLElement | null = calendar();
    while (element && element.style.position !== "fixed") {
      element = element.parentElement;
    }
    const inner = element!.firstElementChild as HTMLElement;
    for (const wrapper of [element!, inner]) {
      // As wide as the input, but min-width wins when the calendar is wider
      // (checked in the browser: a 200px input gives a 256px popover).
      expect(wrapper.style.width).toBe("200px");
      expect(wrapper.style.minWidth).toBe("min-content");
    }
  });
});
