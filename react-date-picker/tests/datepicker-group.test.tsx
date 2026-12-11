import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { DatePickerGroup } from "../src/components/DatePickerGroup";
import DatePicker from "../src/components/DatePickerGroupExport";
import Calendar from "../src/components/CalendarExport";
import {
  calendar,
  closed,
  createState,
  input,
  mount,
  openCalendar,
  pointerClick,
  settle,
} from "./helpers";

test("<DatePicker ref> points at the open calendar's root element", async () => {
  const ref = createRef<HTMLDivElement>();
  mount(<DatePicker ref={ref} inputProps={{ id: "p" }} />);
  await settle();
  expect(ref.current).toBe(null);

  const root = await openCalendar("p");

  expect(ref.current).toBe(root);
  expect(ref.current?.dataset.type).toBe("date-picker-wrapper");
});

test("<DatePicker ref> and setRef both get the element", async () => {
  const ref = createRef<HTMLDivElement>();
  const setRef = vi.fn();
  mount(<DatePicker ref={ref} setRef={setRef} inputProps={{ id: "p" }} />);
  const root = await openCalendar("p");

  expect(ref.current).toBe(root);
  expect(setRef).toHaveBeenLastCalledWith(root);
});

test("<Calendar ref> points at the calendar's root element", async () => {
  const ref = createRef<HTMLDivElement>();
  const container = mount(<Calendar ref={ref} />);
  await settle();

  expect(ref.current).not.toBe(null);
  expect(ref.current).toBe(container.querySelector(".date-picker-wrapper"));
});

test("a click outside closes the calendar", async () => {
  mount(<DatePickerGroup inputProps={{ id: "p" }} />);
  await openCalendar("p");
  await settle();

  pointerClick(document.body);

  await closed();
  expect(input("p").getAttribute("aria-expanded")).toBe("false");
});

test("a click inside the calendar keeps it open", async () => {
  mount(<DatePickerGroup inputProps={{ id: "p" }} />);
  await openCalendar("p");
  await settle();

  pointerClick(calendar()!);
  await settle();

  expect(calendar()).not.toBe(null);
});

test("closeOnOutsideClick={false} keeps it open", async () => {
  mount(<DatePickerGroup closeOnOutsideClick={false} inputProps={{ id: "p" }} />);
  await openCalendar("p");
  await settle();

  pointerClick(document.body);
  await settle();

  expect(calendar()).not.toBe(null);
});

test("controlled open/setOpen with a useState setter", async () => {
  const [open, setOpen, Open] = createState(false);
  mount(
    <Open>
      {(o, set) => <DatePickerGroup open={o} setOpen={set} inputProps={{ id: "p" }} />}
    </Open>,
  );
  await settle();
  expect(calendar()).toBe(null);

  setOpen(true);
  await settle();
  expect(calendar()).not.toBe(null);

  pointerClick(document.body);
  await closed();
  expect(open()).toBe(false);

  await openCalendar("p");
  expect(open()).toBe(true);
});
