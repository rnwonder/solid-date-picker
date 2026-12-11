// Feature showcase for @rnwonder/react-date-picker (dev only, not part of the
// package). Run `npx vite --port 3102` in react-date-picker/ and open
// http://localhost:3102/showcase/
import { StrictMode, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../src/index.css";
import "./showcase.css";

// Imported through the package's public entry points, as an app would.
import DatePicker, {
  type DateObjectUnits,
  type PickerValue,
  type TimeValue,
} from "../src/index";
import Calendar from "../src/calendar";
import TimePicker, { TimeClock } from "../src/timePicker";
import MonthSelector from "../src/monthSelector";
import YearSelector from "../src/yearSelector";
import DateMath from "../src/dateMath";

const themeUrls = import.meta.glob<string>(
  "../../solid-date-picker/src/themes/*/*.css",
  { query: "?url", import: "default", eager: true },
);
const themes = Object.entries(themeUrls)
  .map(([path, url]) => ({ id: path.split("/").at(-2)!, url }))
  .sort((a, b) => a.id.localeCompare(b.id));

const today = DateMath.set(new Date());
const day = (offset: number) => today.plus({ day: offset }).toObject();
const thisYear = new Date().getFullYear();
const thisMonth = new Date().getMonth();

const emptyDate: PickerValue = { label: "", value: {} };
const emptyTime: TimeValue = { label: "", value: {} };

function Card(props: {
  title: string;
  props: string;
  children: ReactNode;
  wide?: boolean;
  note?: string;
}) {
  return (
    <section className={`card${props.wide ? " card-wide" : ""}`}>
      <h3>{props.title}</h3>
      <code className="props">{props.props}</code>
      {props.note && <p className="note">{props.note}</p>}
      <div className="demo">{props.children}</div>
    </section>
  );
}

const Show = (props: { value: unknown }) => (
  <pre className="value">{JSON.stringify(props.value, null, 1)}</pre>
);

function Showcase() {
  const [theme, setTheme] = useState("");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    let link = document.getElementById("theme") as HTMLLinkElement | null;
    if (!theme) return link?.remove();
    if (!link) {
      link = document.createElement("link");
      link.id = "theme";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    link.href = themes.find((t) => t.id === theme)!.url;
  }, [theme]);

  const [single, setSingle] = useState<PickerValue>(emptyDate);
  const [range, setRange] = useState<PickerValue>(emptyDate);
  const [multiple, setMultiple] = useState<PickerValue>(emptyDate);
  const [fromCode, setFromCode] = useState<PickerValue>(emptyDate);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(thisMonth);
  const [year, setYear] = useState(thisYear);
  const [time, setTime] = useState<TimeValue>({
    label: "",
    value: { hour: 14, minute: 30 },
  });
  const [inlineTime, setInlineTime] = useState<TimeValue>(emptyTime);
  const [pickedDate, setPickedDate] = useState<DateObjectUnits>();
  const [dateTimeClock, setDateTimeClock] = useState<TimeValue>(emptyTime);

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>@rnwonder/react-date-picker 1.0</h1>
          <p>
            Every feature of the React date and time picker. Same API, DOM and
            themes as the Solid package.
          </p>
        </div>
        <div className="controls">
          <label>
            Theme{" "}
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="">None (base styles)</option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={dark}
              onChange={(e) => setDark(e.target.checked)}
            />{" "}
            Dark page
          </label>
        </div>
      </header>

      <h2>Date picker: selection</h2>
      <div className="grid">
        <Card title="Single date (controlled)" props={`value / setValue`}>
          <DatePicker value={single} setValue={setSingle} placeholder="Pick a date" />
          <Show value={single.value.selected ?? null} />
        </Card>
        <Card
          title="Range, two months, closes when done"
          props={`type="range" twoMonthsDisplay shouldCloseOnSelect`}
        >
          <DatePicker
            type="range"
            twoMonthsDisplay
            shouldCloseOnSelect
            value={range}
            setValue={setRange}
            placeholder="Pick a range"
          />
          <Show value={{ start: range.value.start ?? null, end: range.value.end ?? null }} />
        </Card>
        <Card title="Multiple dates" props={`type="multiple"`}>
          <DatePicker
            type="multiple"
            value={multiple}
            setValue={setMultiple}
            placeholder="Pick several"
          />
          <Show value={multiple.label || null} />
        </Card>
        <Card
          title="Set the value from code"
          props={`setValue({ label: "", value: { selectedDateObject } })`}
          note="The picker fills in the label and ISO strings."
        >
          <DatePicker value={fromCode} setValue={setFromCode} placeholder="Set from code" />
          <div className="row">
            <button onClick={() => setFromCode({ label: "", value: { selectedDateObject: { year: 2020, month: 0, day: 15 } } })}>
              Jan 15, 2020
            </button>
            <button onClick={() => setFromCode({ label: "", value: { selectedDateObject: day(0) } })}>
              Today
            </button>
            <button onClick={() => setFromCode(emptyDate)}>Clear</button>
          </div>
        </Card>
        <Card title="Presets" props={`presets={[{ label, value: () => ({ start, end }) }]}`}>
          <DatePicker
            type="range"
            placeholder="Choose a preset"
            presets={[
              { label: "Today", value: () => ({ start: day(0), end: day(0) }) },
              { label: "Next 7 days", value: () => ({ start: day(0), end: day(6) }) },
              { label: "Next 30 days", value: () => ({ start: day(0), end: day(29) }) },
            ]}
          />
        </Card>
        <Card
          title="Controlled open state"
          props={`open / setOpen`}
          note="Open and close it from outside."
        >
          <DatePicker open={open} setOpen={setOpen} placeholder="Opened from code" />
          <div className="row">
            <button onClick={() => setOpen(true)}>Open</button>
            <button onClick={() => setOpen(false)}>Close</button>
            <span>open: {String(open)}</span>
          </div>
        </Card>
      </div>

      <h2>Date picker: month and year selection</h2>
      <div className="grid">
        <Card title="Combined month / year header" props={`monthYearSelectorMode="combined"`}>
          <DatePicker monthYearSelectorMode="combined" placeholder="Click the header" />
        </Card>
        <Card
          title="Compact dropdown selectors"
          props={`monthSelectorType="compact-dropdown" yearSelectorType="compact-dropdown"`}
        >
          <DatePicker
            monthSelectorType="compact-dropdown"
            yearSelectorType="compact-dropdown"
            placeholder="Dropdown selectors"
          />
        </Card>
        <Card title="Month picker" props={`monthYearSelectorMode="combined" minView="month"`}>
          <DatePicker monthYearSelectorMode="combined" minView="month" placeholder="Pick a month" />
        </Card>
        <Card title="Year picker" props={`monthYearSelectorMode="combined" minView="year"`}>
          <DatePicker monthYearSelectorMode="combined" minView="year" placeholder="Pick a year" />
        </Card>
        <Card title="Month range" props={`type="range" monthYearSelectorMode="combined" minView="month"`}>
          <DatePicker type="range" monthYearSelectorMode="combined" minView="month" placeholder="Mar to May" />
        </Card>
        <Card title="Combined with presets" props={`monthYearSelectorMode="combined" presets={[...]}`} note="The month and year grids keep the calendar's width beside the presets.">
          <DatePicker
            type="range"
            monthYearSelectorMode="combined"
            placeholder="Presets + combined"
            presets={[
              { label: "Next 7 days", value: () => ({ start: day(0), end: day(6) }) },
              { label: "Next 30 days", value: () => ({ start: day(0), end: day(29) }) },
            ]}
          />
        </Card>
        <Card title="Combined, Ark UI layout" props={`monthYearSelectorMode="combined" monthYearGridColumns={4} monthSelectorFormat="short" yearGridCount={12}`} note="Opt-in: the defaults look like the separate selectors.">
          <DatePicker monthYearSelectorMode="combined" monthYearGridColumns={4} monthSelectorFormat="short" yearGridCount={12} placeholder="4 columns, 12 years" />
        </Card>
        <Card title="Header layout" props={`headerLayout="arrows-end"`}>
          <DatePicker headerLayout="arrows-end" monthYearSelectorMode="combined" placeholder="Arrows on the right" />
        </Card>
      </div>

      <h2>Date picker: restrictions</h2>
      <div className="grid">
        <Card title="Only the next 30 days" props={`minDate={today} maxDate={today + 30}`}>
          <DatePicker minDate={day(0)} maxDate={day(30)} placeholder="Next 30 days" />
        </Card>
        <Card title="Disabled days" props={`disabledDays={[{ start, end }, day]}`}>
          <DatePicker
            disabledDays={[{ start: day(2), end: day(6) }, day(10)]}
            onDisabledDayError={(d) => console.log("disabled day clicked", d)}
            placeholder="Some days blocked"
          />
        </Card>
        <Card title="Enabled days only" props={`enabledDays={[{ start, end }]}`}>
          <DatePicker enabledDays={[{ start: day(1), end: day(8) }]} placeholder="Only the next week" />
        </Card>
        <Card title="Same-day range not allowed" props={`type="range" disallowSameDayRange`}>
          <DatePicker type="range" disallowSameDayRange placeholder="At least two days" />
        </Card>
      </div>

      <h2>Date picker: input</h2>
      <div className="grid">
        <Card title="Typed input + calendar button" props={`allowManualInput showCalendarButton`} note="Type a date and press Enter.">
          <DatePicker allowManualInput showCalendarButton placeholder="Type or pick" />
        </Card>
        <Card title="Custom label format" props={`formatInputLabel="DDD, MMM d yyyy"`}>
          <DatePicker formatInputLabel="DDD, MMM d yyyy" placeholder="Long format" />
        </Card>
        <Card title="Custom input" props={`renderInput={({ value, showDate }) => <button ...>}`}>
          <DatePicker
            inputWrapperWidth="fit-content"
            renderInput={({ value, showDate }) => (
              <button className="chip" onClick={showDate}>
                📅 {value.label || "Choose a date"}
              </button>
            )}
          />
        </Card>
        <Card title="Locale" props={`locale="fr-FR" weekStartDay={1}`}>
          <DatePicker locale="fr-FR" weekStartDay={1} placeholder="Français" />
        </Card>
        <Card title="Numbering system" props={`locale="ar-EG"`}>
          <DatePicker locale="ar-EG" placeholder="العربية" />
        </Card>
        <Card title="Popover position and size" props={`pickerPositionX="left" matchInputWidth popoverOffset={8}`}>
          <DatePicker pickerPositionX="left" matchInputWidth popoverOffset={8} placeholder="Left aligned" />
        </Card>
      </div>

      <h2>Calendar layout and appearance (inline Calendar)</h2>
      <div className="grid">
        <Card title="Weekends, single-letter days, Monday first" props={`shouldHighlightWeekends weekDaysType="single" weekStartDay={1}`}>
          <Calendar shouldHighlightWeekends weekDaysType="single" weekStartDay={1} />
        </Card>
        <Card title="Week numbers, fixed height" props={`showWeekNumbers fixedWeeks hideOutSideDays`}>
          <Calendar showWeekNumbers fixedWeeks hideOutSideDays />
        </Card>
        <Card title="Custom day content" props={`renderDay={({ label, state }) => ...}`} note="Hover a range to see state updates.">
          <Calendar
            type="range"
            renderDay={({ label, state }) => (
              <span className="custom-day">
                {label}
                {state.isWeekend && !state.disabled && <i className="dot" />}
              </span>
            )}
          />
        </Card>
        <Card title="Highlight specific days" props={`customDaysClassName={[{ ...today, className: "holiday", activeClassName: "holiday-on" }]}`} note="Select a red day: activeClassName keeps it readable.">
          <Calendar customDaysClassName={[{ ...day(0), className: "holiday", activeClassName: "holiday-on" }, { ...day(3), className: "holiday", activeClassName: "holiday-on" }]} />
        </Card>
        <Card title="Colour props" props={`primaryColor secondaryColor textColor arrowsColor`}>
          <Calendar primaryColor="#7c3aed" secondaryColor="#ede9fe" textColor="#4c1d95" arrowsColor="#7c3aed" />
        </Card>
        <Card title="Forced dark" props={`colorScheme="dark"`}>
          <Calendar colorScheme="dark" />
        </Card>
        <Card title="Visible month controlled from outside" props={`month / setMonth, year / setYear`}>
          <Calendar month={month} setMonth={setMonth} year={year} setYear={setYear} />
          <div className="row">
            <button onClick={() => setMonth(0)}>January</button>
            <button onClick={() => setYear(year + 1)}>Next year</button>
            <span>{month + 1}/{year}</span>
          </div>
        </Card>
        <Card title="Sidebar and footer slots" props={`calendarLeftAreaJSX calendarBottomAreaJSX`}>
          <Calendar
            calendarLeftAreaJSX={({ setMonth, setYear }) => (
              <div className="slot-side">
                <button onClick={() => { setMonth(0); setYear(thisYear); }}>Jan</button>
                <button onClick={() => { setMonth(6); setYear(thisYear); }}>Jul</button>
              </div>
            )}
            calendarBottomAreaJSX={<p className="slot-foot">Footer slot</p>}
          />
        </Card>
        <Card title="Three months, a title per month" props={`numberOfMonths={3} multiMonthHeader="per-month" type="range"`} wide>
          <Calendar numberOfMonths={3} multiMonthHeader="per-month" type="range" />
        </Card>
      </div>

      <h2>Month and year selectors</h2>
      <div className="grid">
        <Card title="MonthSelector" props={`month / setMonth`}>
          <MonthSelector month={month} setMonth={setMonth} />
        </Card>
        <Card title="YearSelector" props={`year / setYear yearRange`}>
          <YearSelector year={year} setYear={setYear} yearRange={{ start: 2000, end: 2040 }} />
        </Card>
      </div>

      <h2>Time picker</h2>
      <div className="grid">
        <Card title="Clock (controlled)" props={`value / setValue`}>
          <TimePicker value={time} setValue={setTime} placeholder="Pick a time" />
          <Show value={time.value} />
        </Card>
        <Card title="Columns, typed input, clear button" props={`variant="columns" allowManualInput clearable showClockButton`}>
          <TimePicker variant="columns" allowManualInput clearable showClockButton placeholder="3:30 PM" />
        </Card>
        <Card title="24-hour, 15-minute steps, office hours" props={`hourCycle={24} minuteStep={15} minTime={{ hour: 9 }} maxTime={{ hour: 17 }}`}>
          <TimePicker hourCycle={24} minuteStep={15} minTime={{ hour: 9 }} maxTime={{ hour: 17 }} placeholder="09:00 to 17:00" />
        </Card>
        <Card title="Hours, minutes and seconds" props={`allowedView={["hour", "minute", "second"]}`}>
          <TimePicker allowedView={["hour", "minute", "second"]} placeholder="With seconds" />
        </Card>
        <Card title="Disabled times" props={`disabledTimes={({ hour }) => hour === 12 || hour === 13}`} note="No lunchtime slots.">
          <TimePicker variant="columns" disabledTimes={({ hour }) => hour === 12 || hour === 13} placeholder="Not 12:00 to 13:59" />
        </Card>
        <Card title="Disabled times on the clock" props={`disabledTimes={({ hour }) => hour === 12 || hour === 13}`} note="Pick PM: 12 and 1 are disabled.">
          <TimeClock disabledTimes={({ hour }) => hour === 12 || hour === 13} />
        </Card>
        <Card title="Closes on commit, starts at now" props={`shouldCloseOnSelect setCurrentTimeOnOpen`}>
          <TimePicker shouldCloseOnSelect setCurrentTimeOnOpen placeholder="Now" />
        </Card>
        <Card title="Inline clock" props={`<TimeClock value setValue />`}>
          <TimeClock value={inlineTime} setValue={setInlineTime} />
          <Show value={inlineTime.label || null} />
        </Card>
        <Card title="Inline columns" props={`<TimeClock variant="columns" />`}>
          <TimeClock variant="columns" />
        </Card>
        <Card title="Custom clock numbers" props={`renderNumber clockSize={200}`}>
          <TimeClock
            clockSize={200}
            renderNumber={({ label, selected }) => <b className={selected ? "num-on" : ""}>{label}</b>}
          />
        </Card>
      </div>

      <h2>Date and time together</h2>
      <div className="grid">
        <Card title="Calendar + TimeClock" props={`onChange + setValue, merged into one value`} wide>
          <div className="row align-top">
            <Calendar onChange={(data) => data.type === "single" && setPickedDate(data.selectedDate)} />
            <TimeClock variant="columns" value={dateTimeClock} setValue={setDateTimeClock} />
          </div>
          <Show value={{ ...pickedDate, ...dateTimeClock.value }} />
        </Card>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Showcase />
  </StrictMode>,
);
