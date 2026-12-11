// Dev demo (`npx vite --port 3102`), mirroring ../solid-date-picker/src/App.tsx.
import { useEffect, useState } from "react";
import { DatePickerGroup } from "./components/DatePickerGroup";
import { PickerValue, TimeValue } from "./interface/general";
import TimeAnalogPicker from "./components/TimeAnalogPicker";
import { CustomPortal } from "./components/CustomPortal";
import { Popover } from "./components/Popover";
import CalendarExport from "./components/CalendarExport";
import YearSelectorExport from "./components/YearSelectorExport";
import MonthSelectorExport from "./components/MonthSelectorExport";
import {
  convertDateObjectToDate,
  convertDateToDateObject,
} from "@rnwonder/simple-datejs/utils";

// Themes come from the Solid package's sources (the React build copies them).
import "../../solid-date-picker/src/themes/solid-ui/solid-ui.css";
// import "../../solid-date-picker/src/themes/ark-ui/ark-ui.css";
// import "../../solid-date-picker/src/themes/shad-cn-ui/shad-cn-ui.css";
// import "../../solid-date-picker/src/themes/material-3/material-3.css";
// import "../../solid-date-picker/src/themes/mantine/mantine.css";
// import "../../solid-date-picker/src/themes/kobalte/kobalte.css";
// import "../../solid-date-picker/src/themes/fluent/fluent.css";
// import "../../solid-date-picker/src/themes/paper/paper.css";

const disabledDays = [
  {
    start: { day: 8, month: 5, year: 2025 },
    end: { day: 18, month: 5, year: 2025 },
  },
];

const yearRange = { start: 1998, end: 2030 };

const App = () => {
  const [date, setDate] = useState<PickerValue>({
    label: "",
    value: {
      selectedDateObject: {
        day: 2,
        month: 1,
        year: 99,
      },
    },
  });

  useEffect(() => {
    console.log(date.value);
  }, [date.value]);

  const [time, setTime] = useState<TimeValue>({
    value: {
      hour: 13,
      minute: 30,
      second: 15,
    },
    label: "01:30 PM",
  });

  const [value33, setValue33] = useState(2024);
  const [valueM, setValueM] = useState(1);

  useEffect(() => {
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
  }, []);

  const [show, setShow] = useState(false);

  return (
    <div className={"rn-min-h-screen rn-bg-red-200"}>
      <DatePickerGroup
        monthYearSelectorMode="combined"
        value={date}
        setValue={setDate}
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
        // twoMonthsDisplay
        // locale={"zh-u-nu-hanidec"}
        // locale={"ar-EG"}
        yearSelectorCount={12}
        disabledDays={disabledDays}
        onDisabledDayError={(data) => {
          console.log(data.day);
        }}
      />

      <TimeAnalogPicker />
      <TimeAnalogPicker variant="columns" value={time} setValue={setTime} />
      <button
        className={"rn-w-[10rem] rn-bg-white"}
        id={"portal"}
        onClick={() => setShow(true)}
      >
        Hey Click me
      </button>
      <CustomPortal setIsShown={setShow} isShown={show} referenceId={"portal"}>
        <div>
          <p>I am a portal</p>
        </div>
      </CustomPortal>

      <Popover
        content={
          <div
            className={"rn-start rn-flex rn-flex-col rn-gap-y-4 rn-px-4 rn-py-4"}
          >
            <button
              className={
                "rn-rounded-md rn-p-1 rn-text-start hover:rn-bg-slate-200"
              }
            >
              Open
            </button>
            <button
              className={
                "rn-rounded-md rn-p-1 rn-text-start hover:rn-bg-slate-200"
              }
            >
              Copy
            </button>
            <button
              className={
                "rn-rounded-md rn-p-1 rn-text-start hover:rn-bg-slate-200"
              }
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
        yearRange={yearRange}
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
