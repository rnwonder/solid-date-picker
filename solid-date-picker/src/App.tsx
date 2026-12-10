import { Component, createSignal, Setter } from "solid-js";
import { createEffect, onSettled } from "solid-js";
import { DatePickerGroup } from "./components/DatePickerGroup";
import { PickerValue, TimeValue } from "./interface/general";
import TimeAnalogPicker from "./components/TimeAnalogPicker";
import { CustomPortal } from "./components/CustomPortal";
import { Popover } from "./components/Popover";
import CalendarExport from "./components/CalendarExport";
import YearSelectorExport from "./components/YearSelectorExport";
import MonthSelectorExport from "./components/MonthSelectorExport";
import { utils } from "./utils";
import {
  convertDateObjectToDate,
  convertDateToDateObject,
} from "@rnwonder/simple-datejs/utils";

import "./themes/solid-ui/solid-ui.css";
// import "./themes/ark-ui/ark-ui.css";
// import "./themes/shad-cn-ui/shad-cn-ui.css";
// import "./themes/material-3/material-3.css";
// import "./themes/mantine/mantine.css";
// import "./themes/kobalte/kobalte.css";
// import "./themes/fluent/fluent.css";
// import "./themes/paper/paper.css";

const App: Component = () => {
  const [value, setValue] = createSignal<TimeValue>({
    label: "",
    value: {},
  });
  const [select, setSelect] = createSignal("");
  const [date, setDate] = createSignal<PickerValue>({
    label: "",
    value: {
      selectedDateObject: {
        day: 2,
        month: 1,
        year: 99,
      },
    },
  });

  createEffect(
    () => date().value,
    (v) => {
      console.log(v);
    },
  );

  const [date2, setDate2] = createSignal<PickerValue>({
    label: "",
    value: {},
  });

  const [singleCustomDate, setSingleCustomDate] = createSignal<PickerValue>({
    label: "",
    value: {},
  });

  const [time, setTime] = createSignal<TimeValue>({
    value: {
      hour: 13,
      minute: 30,
      second: 15,
    },
    label: "01:30 PM",
  });

  const [value33, setValue33] = createSignal(2024);
  const [valueM, setValueM] = createSignal(1);
  onSettled(() => {
    // console.log("value", value());
    console.log(
      convertDateObjectToDate({
        day: 2,
        month: 1,
        year: 99,
      }),
    );

    console.log(
      convertDateToDateObject(
        convertDateObjectToDate({
          day: 2,
          month: 1,
          year: 99,
        }),
      ),
    );
  });

  const [show, setShow] = createSignal(false);

  const [ref, setRef] = createSignal<HTMLDivElement>();

  createEffect(ref, (el) => {
    console.log("ref", el);
  });

  return (
    <div class={"rn-min-h-screen rn-bg-red-200"}>
      <DatePickerGroup
        monthYearSelectorMode="combined"
        // weekStartDay={1}
        // localeOptions={{ month: "long", day: "numeric", year: "numeric" }}
        // shouldCloseOnSelect
        // noButtonAnimation
      />

      <DatePickerGroup
        disableOpenAnimation
        type="range"
        // weekStartDay={3}
        hideOutSideDays={true}
        twoMonthsDisplay={true}
        onClose={() => {
          console.log("onClose");
        }}
        // startingMonth={0}
        // customDaysClassName={[
        //   { day: 8, month: 5, year: 2024, className: "jjjj" },
        //   {
        //     month: 5,
        //     year: 2024,
        //     day: 18,
        //     className: "orangeDay",
        //   },
        // ]}
        // twoMonthsDisplay
        onValueChange={(value) => {
          // console.log(value);
        }}
        // locale={"zh-u-nu-hanidec"}
        // locale={"ar-EG"}
        yearSelectorCount={12}
        disabledDays={[
          {
            start: {
              day: 8,
              month: 5,
              year: 2025,
            },
            end: {
              day: 18,
              month: 5,
              year: 2025,
            },
          },
        ]}
        onDisabledDayError={(data) => {
          console.log(data.day);
        }}
        // value={date}
        // setValue={setDate}
      />

      <TimeAnalogPicker />
      <button
        class={"rn-w-[10rem] rn-bg-white"}
        id={"portal"}
        onClick={() => setShow(true)}
      >
        Hey Click me
      </button>
      <CustomPortal
        setIsShown={setShow}
        isShown={show()}
        // reference={ref}
        referenceId={"portal"}
      >
        <div>
          <p>I am a portal</p>
        </div>
      </CustomPortal>

      <Popover
        content={
          <div
            class={"rn-start rn-flex rn-flex-col rn-gap-y-4 rn-px-4 rn-py-4"}
          >
            <button
              class={"rn-rounded-md rn-p-1 rn-text-start hover:rn-bg-slate-200"}
            >
              Open
            </button>
            <button
              class={"rn-rounded-md rn-p-1 rn-text-start hover:rn-bg-slate-200"}
            >
              Copy
            </button>
            <button
              class={"rn-rounded-md rn-p-1 rn-text-start hover:rn-bg-slate-200"}
            >
              Download
            </button>
          </div>
        }
        contentClassName={"rn-bg-white  rn-shadow-md rn-rounded-md"}
        className={"rn-w-40"}
        useRefWidth
      >
        <button>Click to see a popover</button>
      </Popover>

      <CalendarExport
        onChange={(value) => {
          console.log("onChange", value);
        }}
        onValueChange={(value) => {
          console.log("onValueChange", value);
        }}
        monthSelectorType={"full-size"}
        yearSelectorType={"full-size"}
        yearSelectorCount={32}
        weekStartDay={3}
        yearRange={{ start: 1998, end: 2030 }}
      />

      <YearSelectorExport
        setYear={setValue33}
        year={value33}
        yearSelectorType={"compact-dropdown"}
      />

      <YearSelectorExport setYear={setValue33} year={value33} />
      <MonthSelectorExport
        setMonth={setValueM}
        month={valueM}
        monthSelectorType={"full-size"}
        twoMonthsDisplay
        locale={"es-MX"}
      />
    </div>
  );
};

export default App;
