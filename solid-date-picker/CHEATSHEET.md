# @rnwonder/solid-date-picker: agent cheatsheet

A complete, task-oriented reference for coding agents. It lists every prop, every styling hook (class names, data attributes, CSS variables) and recipes for reaching a specific look and feel. Version: <!-- solid-only -->2.x (Solid 2.0)<!-- /solid-only --><!-- react-only 1.x (React 18 and 19) -->.

<!-- react-note -->
React: the React package (`@rnwonder/react-date-picker` 1.x) has the same API. The differences are `className` on DOM elements and controlled `value` / `setValue` with plain values instead of accessors. That package ships its own copy of this cheatsheet.
<!-- /react-note -->

---

## 1. Install and import

<!-- solid-only -->
```bash
npm i @rnwonder/solid-date-picker solid-js@^2 @solidjs/web@^2
```
<!-- /solid-only -->
<!-- react-only
```bash
npm i @rnwonder/solid-date-picker
```

Peer dependencies: `react` and `react-dom` 18 or 19.
-->

```tsx
import "@rnwonder/solid-date-picker/dist/style.css"; // required base styles (scoped, no global reset)
import DatePicker, { PickerValue } from "@rnwonder/solid-date-picker";
```

Entry points (all default exports):

| Import path | Component / value |
| --- | --- |
| `@rnwonder/solid-date-picker` | `DatePicker` (input + popover). Also re-exports all types. |
| `@rnwonder/solid-date-picker/calendar` | `Calendar`: the picker without input/popover (inline calendar). |
| `@rnwonder/solid-date-picker/monthSelector` | `MonthSelector` (standalone month picker). |
| `@rnwonder/solid-date-picker/yearSelector` | `YearSelector` (standalone year picker). |
| `@rnwonder/solid-date-picker/timePicker` | `TimePicker` (default export: input + popover clock) and `TimeClock` (named export: the clock inline, no input/popover). |
| `@rnwonder/solid-date-picker/popover` | `Popover` (the positioning popover used by the picker). |
| `@rnwonder/solid-date-picker/rnPortal` | `RnPortal` (portal + click outside helper). |
| `@rnwonder/solid-date-picker/utilities` | `utils()` helper functions. |
| `@rnwonder/solid-date-picker/dateMath` | `DateMath` (immutable date arithmetic). |
| `@rnwonder/solid-date-picker/themes/<name>` | Theme CSS: `ark-ui`, `shad-cn-ui`, `solid-ui`, `material-3`, `mantine`, `kobalte`, `fluent`, `paper` (typed for side-effect imports). |

<!-- solid-only -->
**SolidStart / SSR (Solid 2):** the components are browser-only. Re-export them from local files and wrap with `clientOnly` from `@solidjs/web`; the server renders `fallback`:

```tsx
// src/components/DatePicker.tsx
export { default } from "@rnwonder/solid-date-picker";

// route
import { clientOnly } from "@solidjs/web";
import "@rnwonder/solid-date-picker/dist/style.css";
const DatePicker = clientOnly(() => import("../components/DatePicker"));
<DatePicker value={date} setValue={setDate} fallback={<input readonly />} />
```

Client-only Solid apps import the components directly. (The local re-export keeps the production server from logging an "Asset manifest returned no client assets" warning.)
<!-- /solid-only -->
<!-- react-only
**Next.js App Router / SSR:** every entry point ships with `"use client"`, so no dynamic import or client-only wrapper is needed. Import the stylesheet once (e.g. in `app/layout.tsx`) and render the components from a Client Component when you pass state or callbacks (a Server Component can render them with serialisable props only). The server renders the input (and inline components such as `Calendar`); the popover opens on the client.

```tsx
// app/layout.tsx
import "@rnwonder/solid-date-picker/dist/style.css";

// app/booking-form.tsx
"use client";
import { useState } from "react";
import DatePicker, { PickerValue } from "@rnwonder/solid-date-picker";

export function BookingForm() {
  const [date, setDate] = useState<PickerValue>({ label: "", value: {} });
  return <DatePicker value={date} setValue={setDate} placeholder="Pick a date" />;
}
```

Client-only apps (Vite and the like) import the components directly.
-->

---

## 2. Core concepts (read before writing code)

- **Months are 0-based** everywhere (`DateObjectUnits.month`): January is `0`, June is `5`, December is `11`.
- **`DateObjectUnits`**: `{ year?: number; month?: number; day?: number }`.
- **`PickerValue`** (what `value`/`setValue` hold): `{ label: string; value: PickerAloneValue }`.
  - `label`: the text shown in the input.
  - `value`: `selected`/`selectedDateObject` (single), `start`/`startDateObject`/`end`/`endDateObject` (range), `multiple`/`multipleDateObject` (multiple). The string fields are ISO strings.
- <!-- solid-only -->**Controlled value**: pass a Solid signal pair. `value` is the accessor (`value={date}`, not `value={date()}`).<!-- /solid-only --><!-- react-only **Controlled value**: pass a `useState` pair: `value={date}` (the plain value) and `setValue={setDate}`. -->
- **Default value**: initialise the <!-- solid-only -->signal<!-- /solid-only --><!-- react-only state --> with a value (either the ISO string or the `...DateObject` field is enough).
- **Setting the value from your code**: call your setter at any time, e.g. `setDate({ label: "", value: { selectedDateObject: { year: 2020, month: 0, day: 15 } } })`. The picker fills in `label` and the ISO strings (so whatever `label` you pass is replaced), and an open calendar jumps to the new date. `setDate({ label: "", value: {} })` clears it.
- <!-- solid-only -->**Solid 2 props**: props typed `Accessor<T>` (`value`, `month`, `year`, `inputLabel`, `ref`) take the accessor function. All other props take plain values.<!-- /solid-only --><!-- react-only **Props are plain values**: `value`, `month`, `year`, `inputLabel` and `open` take the value itself, and their setters (`setValue`, `setMonth`, `setYear`, `setOpen`) take any `(value) => void`, such as a `useState` setter. `ref` is a normal React ref. Slots typed `JSX.Element` below take any `ReactNode`. -->
- **Dark mode**: add `.dark` or `[data-theme="dark"]` to any ancestor (usually `<html>`).
- **Popover**: rendered in a portal (`#portal-island`, created on demand, or `portalContainer`). It fades and scales in and out over 150ms (`disableOpenAnimation` turns that off; reduced motion skips it).

<!-- solid-only -->
```tsx
const [date, setDate] = createSignal<PickerValue>({
  label: "",
  value: { selectedDateObject: { year: 2010, month: 5, day: 10 } }, // June 10, 2010
});
<DatePicker value={date} setValue={setDate} />
```
<!-- /solid-only -->
<!-- react-only
```tsx
const [date, setDate] = useState<PickerValue>({
  label: "",
  value: { selectedDateObject: { year: 2010, month: 5, day: 10 } }, // June 10, 2010
});
<DatePicker value={date} setValue={setDate} />
```
-->

`onChange` payload (`DatePickerOnChange`):

```ts
| { type: "single"; selectedDate?: DateObjectUnits }
| { type: "range"; startDate?: DateObjectUnits; endDate?: DateObjectUnits }
| { type: "multiple"; multipleDates?: DateObjectUnits[] }
```

---

## 3. `DatePicker` props

All props are optional. Defaults in parentheses.

### 3.1 Selection and value

| Prop | Type | Description |
| --- | --- | --- |
| `type` | `"single" \| "range" \| "multiple"` (`"single"`) | Selection mode. |
| `value` | <!-- solid-only -->`Accessor<PickerValue>`<!-- /solid-only --><!-- react-only `PickerValue` --> | Controlled value<!-- solid-only --> accessor<!-- /solid-only --><!-- react-only  -->. |
| `setValue` | <!-- solid-only -->`Setter<PickerValue>`<!-- /solid-only --><!-- react-only `(value: PickerValue) => void` --> | Setter for the controlled value. |
| `onChange` | `(data: DatePickerOnChange) => void` | Fires when a date is picked. |
| `onValueChange` | `(data: DatePickerOnChange) => void` | Fires on any change, including month/year navigation. |
| `onMonthChange` / `onYearChange` | `(n: number) => void` | Fires when the visible month/year changes. |
| `onDisabledDayError` | `(day: DateObjectUnits) => void` | Fires when a disabled day is clicked. |
| `shouldCloseOnSelect` | `boolean` (`false`) | Close the popover after a date (or the range end) is picked. |
| `disallowSameDayRange` | `boolean` (`false`) | Range start and end cannot be the same day. |
| `showEndOfRange` | `boolean` (`false`) | With a default range value, open on the end date's month. |
| `startingMonth` / `startingYear` | `number` | Month (0-11) / year shown on open when there is no value. |
| `month` / `setMonth`, `year` / `setYear` | <!-- solid-only -->`Accessor<number>` / `Setter<number>`<!-- /solid-only --><!-- react-only `number` / `(value: number) => void` --> | Control the visible month/year from outside. |
| `presets` | `{ label: string; value: DatePresetValue \| (() => DatePresetValue) }[]` | Preset buttons beside the calendar. `DatePresetValue = { date? (single), start?, end? (range), dates? (multiple) }`. |

### 3.2 Restricting dates

| Prop | Type | Description |
| --- | --- | --- |
| `minDate` / `maxDate` | `{ year, month, day }` | Earliest / latest selectable date. Also disables prev/next and selector options. |
| `disabledDays` | `DateArray[]` | Days or ranges that can't be picked. `DateArray = { year, month, day } \| { start, end }`. |
| `enabledDays` | `DateArray[]` | Only these days/ranges can be picked. |
| `yearRange` | `{ start: number; end: number }` | Years offered by the year selectors. |

### 3.3 Input

| Prop | Type | Description |
| --- | --- | --- |
| `placeholder` | `string` | Input placeholder. |
| `inputProps` | <!-- solid-only -->`JSX.InputHTMLAttributes<HTMLInputElement>`<!-- /solid-only --><!-- react-only `InputHTMLAttributes<HTMLInputElement>` --> | Extra attributes for the default input. |
| `inputClass` / `inputWrapperClass` | `string` | Classes for the input / its wrapper. |
| `inputWrapperWidth` | CSS width | Width of the trigger area the popover is positioned against (use `"fit-content"` for a fixed-width custom input). |
| `inputLabel` | <!-- solid-only -->`Accessor<string>`<!-- /solid-only --><!-- react-only `string` --> | Override the input text. |
| `renderInput` | `JSX.Element \| ({ value, showDate }) => JSX.Element` | Replace the input. Call `showDate()` to open. |
| `formatInputLabel` | `string` | Label format for single/multiple (tokens below). |
| `formatInputLabelRangeStart` / `formatInputLabelRangeEnd` | `string` | Label formats for range start/end. |
| `localeOptions` | `Intl.DateTimeFormatOptions` (`{ month: "short", day: "numeric", year: "numeric" }`) | Label format via Intl when no format string is given. |
| `alwaysShowRangeStartYear` | `boolean` (`false`) | Keep the year on the range start label. |
| `rangeDatesSeparator` | `string` (`"-"`) | Between range start and end in the label. |
| `multipleDatesSeparator` | `string` (`", "`) | Between dates for `type="multiple"`. |
| `allowManualInput` | `boolean` (`false`) | Let users type a date in the default input (committed on Enter / blur; invalid text reverts). |
| `parseInput` | `(text, type) => DatePresetValue \| undefined` | Custom parser for typed text. Default: `Date` parsing; ranges as `"start - end"` (uses `rangeDatesSeparator`; the start may omit the year). Needed for `type="multiple"`. |
| `showCalendarButton` | `boolean` (`false`) | Built-in calendar button next to the default input (`.date-picker-calendar-trigger`). |
| `calendarButtonClass` / `calendarButtonIcon` | `string` / `JSX.Element` | Class / icon of that button. |

Format tokens: `yyyy` `yy` year; `m` `mm` month number; `M` `MM` `MMM` month name (narrow, short, long); `d` `dd` day; `D` `DD` `DDD` weekday (narrow, short, long); `H` `HH` 24h hour; `h` `hh` 12h hour; `n` `nn` minutes; `s` `ss` seconds; `a` AM/PM. Escape a letter with `~` (e.g. `~at`).

### 3.4 Popover and behaviour

| Prop | Type | Description |
| --- | --- | --- |
| `pickerPositionX` | `"left" \| "right" \| "center"` (`"center"`) | Horizontal alignment to the input. |
| `pickerPositionY` | `"top" \| "bottom" \| "auto"` (`"auto"`) | Opens below, above, or wherever it fits. |
| `zIndex` | `number` (`1000`) | Popover z-index. |
| `portalContainer` | `HTMLElement` | Render the popover inside this element. |
| `disableOpenAnimation` | `boolean` (`false`) | Turn off the open/close fade + scale animation. |
| `componentsToAllowOutsideClick` | `HTMLElement[]` | Clicks on these don't close the popover. |
| `onOpen` / `onClose` | `() => void` | Popover open/close events. |
| `open` / `setOpen` | <!-- solid-only -->`Accessor<boolean>` / `Setter<boolean>`<!-- /solid-only --><!-- react-only `boolean` / `(value: boolean) => void` --> | Controlled open state (open/close from code). |
| `defaultOpen` | `boolean` (`false`) | Open on mount (uncontrolled). |
| `popoverClass` | `string` | Class for the popover content around the picker. |
| `popoverOffset` | `number` (`0`) | Gap in px between the input and the popover (either side). |
| `animation` | `{ duration?, easing?, enterKeyframes?, exitKeyframes? }` (`150`, `"ease"`, fade + scale 0.95) | Customise the open/close animation (exit defaults to the reverse of enter). |
| `matchInputWidth` | `boolean` (`false`) | Popover as wide as the input. |
| `closeOnEscape` / `closeOnOutsideClick` | `boolean` (`true`) | Turn off closing with Escape / outside clicks. |
| `trapFocus` | `boolean` (`true`) | Keep Tab inside the open popover. `false` lets Tab leave it (the popover is then `aria-modal="false"`); Tab from the input still moves into it. |
| `ref` / `setRef` | <!-- solid-only -->`Accessor` / `Setter<HTMLDivElement \| null>`<!-- /solid-only --><!-- react-only `Ref<HTMLDivElement>` / `(el: HTMLDivElement or null) => void` --> | Get the picker's root element. |

### 3.5 Calendar layout

| Prop | Type | Description |
| --- | --- | --- |
| `twoMonthsDisplay` | `boolean` (`false`) | Show two months side by side (stacks under 567px). |
| `weekStartDay` | `0-6` (`0` = Sunday) | First day of the week. Values outside 0-6 render an error. |
| `weekDaysType` | `"short" \| "single" \| "double"` (`"short"`) | Week day names: `Mon`, `M`, `Mo`. |
| `hideOutSideDays` | `boolean` (`false`) | Hide days from the previous/next month (their slots stay). |
| `shouldHighlightWeekends` | `boolean` (`false`) | Colour weekend days. |
| `customDaysClassName` | `{ year, month, day, className, activeClassName? }[]` | Extra class on specific day buttons; `activeClassName` is added while that day is selected. |
| `disableRangeHoverEffect` | `boolean` (`false`) | No range preview while hovering. |
| `hideCalendar` | `boolean` (`false`) | Hide the day grid. |
| `hideTopArea` | `boolean` (`false`) | Hide the header (arrows + selectors). |
| `locale` | `Intl.LocalesArgument` (`"en-US"`) | Locale for names, numbers and labels (numbering systems such as `ar-EG` work). |
| `numberOfMonths` | `number` (`1`, or `2` with `twoMonthsDisplay`) | Months shown side by side. |
| `multiMonthHeader` | `"shared" \| "per-month"` (`"shared"`) | With several months, add a title above each month. |
| `fixedWeeks` | `boolean` (`false`) | Always 6 weeks, so the height never changes between months. |
| `showWeekNumbers` | `boolean` (`false`) | ISO week number column (header text from `translations.weekNumberHeader`). |
| `weekDayNames` | `string[]` (7 labels, Sunday first) | Custom week day labels; rotated by `weekStartDay`. |
| `renderDay` | `({ date, label, state }) => JSX.Element` | Custom day button content (dots, prices, badges). `state` has `dayRangeStart`, `dayRangeEnd`, `dayRangeBetween`, `daysCurrent`, `isWeekend`, `disabled`, `isMultipleSelected`, ... |
| `colorScheme` | `"light" \| "dark" \| "system"` | Force light/dark for this picker (also inside a page of the other scheme) or follow the OS. |
| `translations` | `Partial<DatePickerTranslations>` | Every user-facing string (aria-labels, titles, messages). Keys: `prevMonth`, `nextMonth`, `chooseDate(date)` (`date` is the full date in the picker's `locale`, e.g. `"Thursday, June 20, 2024"`), `calendar`, `input`, `selectMonth`, `selectYear` (the month and year buttons are named with their visible text first, e.g. `"June, Select a month"`), `monthSelectorTopLabel`, `prevYears(count)`, `nextYears(count)`, `switchToMonthView`, `switchToYearView`, `weekNumberHeader`, `openCalendar`, `presets`, `invalidWeekStartDay`. |

### 3.6 Header, navigation and month/year selection

| Prop | Type | Description |
| --- | --- | --- |
| `monthYearSelectorMode` | `"separate" \| "combined"` (`"separate"`) | `separate`: month and year selectors open separately. `combined`: one header button ("June 2010") switches day view, month grid (12 months, 3 columns of long names), year grid (20 years in 4 columns, the same pages as the separate year selector, e.g. 2021 to 2040); prev/next step by month, year or a page of years; picking a year returns to the month grid, picking a month returns to the calendar (solid-ui / Ark UI v4 behaviour). |
| `monthSelectorType` / `yearSelectorType` | `"full-size" \| "compact-dropdown"` (`"full-size"`) | Separate mode: full-size grid over the calendar, or a small dropdown. |
| `monthSelectorFormat` | `"short" \| "long"` | Month names in the selector (default: short for dropdown, long for full-size and the combined month grid). |
| `monthSelectorTopLabel` | `string` (`"Select A Month"`) | Title of the full-size month grid. |
| `yearSelectorCount` | `number` (`20`) | Years per page in the full-size year grid (separate mode). |
| `monthYearSelectorFlexDirection` | `"row" \| "column"` (`"row"`) | Month/year triggers side by side or stacked. |
| `removeNavButtons` | `boolean` | Remove the prev/next buttons. |
| `prevIcon` / `nextIcon` | `JSX.Element` | Replace the arrow icons. |
| `noButtonAnimation` | `boolean` (`false`) | Remove the press (scale) animation of all buttons. |
| `headerLayout` | `"split" \| "arrows-start" \| "arrows-end"` (`"split"`) | Arrows on both sides, or grouped before / after the selectors (`.date-picker-nav-group`). |
| `viewTriggerFormat` | `Intl.DateTimeFormatOptions` (`{ month: "long", year: "numeric" }`) | Combined mode: header button text format. |
| `yearGridCount` | `number` (`20`) | Combined mode: years in the year grid. `12` gives Ark UI decade pages that step by 10 (2019 to 2030); other sizes page like the separate year selector. The calendar keeps its width, not its height, so fewer rows leave no space below. |
| `monthYearGridColumns` | `number` (`3` months, `4` years) | Combined mode: columns of the month and year grids. |
| `monthGridColumns` / `yearGridColumns` | `number` (`monthYearGridColumns`, then `3` / `4`) | Combined mode: columns of the month grid / the year grid on its own. |
| `minView` / `maxView` | `"day" \| "month" \| "year"` (`"day"` / `"year"`) | Combined mode: lowest / highest view. `minView="month"` makes a month picker, `minView="year"` a year picker. Single: picking selects the period's 1st day. Range: the first pick starts the range and the second ends it, from the 1st day of the earlier period to the last day of the later one. Multiple: each pick adds or removes the period's 1st day. |
| `selectorPrevIcon` / `selectorNextIcon` | `JSX.Element` | Arrows of the full-size year selector. |
| `yearSelectorColumns` | `number` (`4`) | Years per row in the full-size year selector. |

### 3.7 Custom JSX slots

Each takes `JSX.Element` or a render function receiving `PickerRenderJSXProps`: `{ month, setMonth, year, setYear, selectedDate, endDate, multipleDates, handleNextMonth, handlePrevMonth, handleDayClick, setRefToAllowOutsideClick, close, selectDate, selectRange, selectDates }`. `selectDate(date)`, `selectRange(start, end?)` and `selectDates(dates)` select a value as if clicked (presets, shortcuts). Call `setRefToAllowOutsideClick(el)` for elements that must not close the popover.

| Prop | Where |
| --- | --- |
| `calendarAboveTopAreaJSX` | Above the header (header stays). |
| `calendarTopAreaJSX` | Replaces the header. |
| `beforePrevButtonAreaJSX` / `afterNextButtonAreaJSX` | Next to the arrows. |
| `monthSelectorJSX` / `yearSelectorJSX` | Replace the month / year selector. |
| `weekDaysJSX` | Replaces the week day names row. |
| `calendarJSX` | Replaces the day grid. |
| `calendarLeftAreaJSX` / `calendarRightAreaJSX` | Beside the calendar (e.g. presets list). |
| `calendarBottomAreaJSX` | Below the calendar (e.g. footer buttons). |

### 3.8 Class props (add your own classes)

| Prop | Element |
| --- | --- |
| `datePickerWrapperClass` | Picker root (`.date-picker-wrapper`). |
| `datePickerTopAreaClass` | Header (`.date-picker-top`). |
| `prevNextMonthBtnClass`, `prevMonthBtnClass`, `nextMonthBtnClass` | Arrow buttons. |
| `datePickerTopMonthYearAreaClass` | Month/year triggers area (separate mode). |
| `monthYearTriggerBtnClass` | Month/year trigger buttons, and the combined-mode header button. |
| `monthYearTriggerBtnWrapperClass` | Dropdown trigger wrapper (compact selectors). |
| `monthYearSelectorWrapperClass` | Month/year grid container (all selector types and combined mode). |
| `monthYearOptionBtnClass` / `monthYearOptionBtnActiveClass` | Month/year option buttons / the selected one. |
| `datePickerBodyAreaClass` | Body (`.date-picker-body`). |
| `calendarWrapperClass`, `calendarOneAreaClass`, `calendarTwoAreaClass`, `calendarDividerClass` | Calendar(s) and the divider in two-month mode. |
| `weekNamesRowClass` / `weekNamesClass` | Week day names row / each name. |
| `datePickerCalendarDaysArea` / `daysRowClass` | Day grid / each week row. |
| `daysWrapperClass` | Every day cell wrapper. |
| `daysBtnClass` | Every day button. |
| `currentDayBtnClass`, `weekEndDaysBtnClass`, `saturdaysBtnClass`, `sundaysBtnClass`, `daysNotInCurrentMonthBtnClass` | Day buttons by state. |
| `daysActivePrimaryBtnClass`, `daysActiveRangeStartBtnClass`, `daysActiveRangeEndBtnClass`, `daysActiveRangeBetweenBtnClass` | Selected / range day buttons. |
| `daysActivePrimaryWrapperClass`, `daysActiveRangeStartWrapperClass`, `daysActiveRangeEndWrapperClass`, `daysActiveRangeBetweenWrapperClass` | Selected / range day cell wrappers. |
| `disabledDayBtnClass`, `rangeHoverBtnClass`, `todayWrapperClass` | Disabled day buttons, the hovered (not yet picked) range end, today's cell. |
| `weekNumberClass`, `monthHeaderClass` | Week number cells, per-month titles. |
| `selectorTopAreaClass`, `selectorPrevNextBtnClass`, `monthYearOptionsWrapperClass` | Full-size selector title row, its arrows, its option containers. |
| `presetsClass`, `presetBtnClass` | Presets list and its buttons. |

### 3.9 Colour props (inline styles, quickest way to brand it)

| Prop | Applies to |
| --- | --- |
| `primaryColor` / `primaryTextColor` | Selected day and selected month/year option background / text. |
| `secondaryColor` / `secondaryTextColor` | Range band (days between start and end) background / text. |
| `textColor` | Day numbers and selector text. |
| `arrowsColor` | Prev/next arrows. |
| `weekDaysNameColor` | Week day names. |
| `weekEndDayBgColor` / `weekEndDayTextColor` | Weekend days (with `shouldHighlightWeekends`). |
| `backgroundColor` | Picker and selector background. |

---

## 4. Styling hooks (for CSS and themes)

Specificity tip: default styles are single utility classes (up to `(0,3,0)` for dark hover states); the daisyUI button base has zero specificity. The easiest way to restyle is the design tokens (4.3). For CSS overrides, prefix selectors with `.date-picker-wrapper[data-scope="date-picker"]` to always win, regardless of import order. The stylesheet never styles anything outside the picker (no global reset, no input styles).

### 4.1 Class names

| Area | Classes |
| --- | --- |
| Root / layout | `date-picker-wrapper`, `date-picker-top`, `date-picker-body`, `date-picker-calendar-wrapper`, `date-picker-calendar-area-one`, `date-picker-calendar-area-two`, `date-picker-calendar-area-divider` |
| Buttons | `date-picker-main-btn` (every button), `date-prev-next-btn`, `date-prev-btn`, `date-next-btn` |
| Separate selectors | `date-month-year-selector-area`, `date-selector-trigger`, `date-selector-trigger-wrapper`, `date-selector-wrapper`, `date-selector-option`, `month-selector-option`, `year-selector-option`, `selector-picker-top`, `selector-prev-next-btn`, `date-full-size-selector-area`, `date-month-full-size-selector-options-wrapper`, `date-year-full-size-selector-options` |
| Combined mode | `date-picker-view-trigger` (also has `date-selector-trigger`), `date-picker-view-grid`, `date-picker-view-option` (+ `month-selector-option` / `year-selector-option`) |
| Week names | `date-picker-week-names-row`, `date-picker-weekday-name` |
| Days | `date-picker-calendar-days-area`, `date-picker-days-row`, `date-picker-day-number-area` (cell), `date-picker-day-number` (button), `day-number-current-month`, `day-number-not-current-month`, `day-number-current-day`, `day-number-range-start-or-end`, `day-number-multiple-select`, `day-range-between`, `date-picker-day-number-area-selected`, `day-number-area-outside-days` |
| New parts | `date-picker-week-number`, `date-picker-week-number-header`, `date-picker-month-header`, `date-picker-nav-group`, `date-picker-presets`, `date-picker-preset-btn` |
| Input | `date-picker-input-wrapper`, `date-picker-input-area`, `date-picker-input`, `date-picker-calendar-trigger` |

### 4.2 Data attributes

Booleans are always the strings `"true"` / `"false"` (e.g. `[data-day-number-selected="true"]`).

- Day cell (`.date-picker-day-number-area`): `data-day-number-area`, `-range-start`, `-range-end`, `-range-between`, `-range-start-or-end`, `-range-tip` (cell is a range end while both ends exist), `-range-tip-start`, `-range-tip-end`, `-current-day`, `-not-current-month`; plus `data-value="YYYY-M-D"` (0-based month, e.g. `2026-10-3` is Nov 3), `aria-selected`. Week name cells: `data-day-name="true"`.
- Day button (`.date-picker-day-number`): `data-day-number`, `data-day-number-selected`, `-range-start`, `-range-end`, `-range-between`, `-range-start-or-end`, `-range-end-hover` (hover preview end), `-range-end-selected` (`"false"` on a hovered, not yet picked, end), `-current-day`, `-not-current-month`, `-is-weekend`, `-is-saturday`, `-is-sunday`, `-is-multiple-selected`, `data-highlight-weekend`, `data-type="day"`, `data-date="YYYY-MM-DD"` (real date, 1-based month, used by keyboard navigation), `disabled`. One day per month has `tabindex="0"` (roving focus).
- Selector options: `date-selector-option-selected="true"`, `aria-selected`, `aria-disabled`, `data-month="true"` / `data-year="true"`, `data-view-option="month" | "year"` (combined mode), `data-selector-type="selector-option-out-of-range"` (empty year slots).
- Header: `data-prev`, `data-next`, combined trigger `data-view="day" | "month" | "year"`.
- Popover: the positioned element has `data-state="open" | "closed"` and `data-placement="bottom" | "top"`.
- Picker root: `data-rn-color-scheme="light" | "dark"` when `colorScheme` is set.
- Generic: `data-scope="date-picker"`, `data-part` (`content`, `grid`, `row`, `header`, `cell-trigger`, `control`, `input`, `view-trigger`, `root`), `data-type` (`date-picker-wrapper`, `date-picker-top`, `date-picker-main-btn`, `date-selector-trigger`, ...).

### 4.3 Design tokens (CSS variables)

Set them on `:root`, on a parent, or on one picker. Dark values apply under `.dark`, `[data-theme="dark"]` or `colorScheme="dark"`.

| Variable | Light / dark default | Used for |
| --- | --- | --- |
| `--rn-dp-surface` | `#ffffff` / `#111111` | Picker and full-size selector background. |
| `--rn-dp-surface-raised` | `#ffffff` / `#1b1b1b` | Compact dropdown background. |
| `--rn-dp-text` | `#000000` / `#ffffff` | Day numbers, header and selector text. |
| `--rn-dp-text-muted` | `#737373` / `#ffffff` | Week day names, week numbers. |
| `--rn-dp-primary` / `--rn-dp-primary-text` | `#18181b` / `#ffffff` (dark: `#ffffff` / `#000000`) | Selected day / option background and text. |
| `--rn-dp-range` | `rgb(224 224 224 / 0.5)` / `#474747` | Range band. |
| `--rn-dp-hover` | `--date-picker-hover-color` / `#474747` | Button hover. |
| `--rn-dp-border` | `#d1d5db` / `#374151` | Picker border. |
| `--rn-dp-today-border` | `#000000` / `#ffffff` | Today's dashed border. |
| `--rn-dp-weekend` | `#ef4444` | Weekend days (`shouldHighlightWeekends`). |
| `--rn-dp-radius` | `0.375rem` | Picker corner radius. |
| `--rn-dp-day-radius` | `9999px` | Day button radius (round by default). |
| `--rn-dp-cell-size` | `2rem` | Day button size. |

Legacy variables (still supported):

| Variable | Default | Used for |
| --- | --- | --- |
| `--date-picker-before-bg` | `#e0e0e0` (`#474747` dark) | Range tip half-bar background. |
| `--date-picker-before-color` | `#0277bd` | Range tip half-bar text. |
| `--date-picker-hover-color` | `#d2d4d7` | Button hover background. |

`secondaryColor` / `secondaryTextColor` set `--date-picker-before-bg` / `--date-picker-before-color` on that picker's root only.

### 4.4 Themes

```tsx
import "@rnwonder/solid-date-picker/themes/solid-ui";   // solid-ui / Ark UI look
import "@rnwonder/solid-date-picker/themes/shad-cn-ui"; // shadcn look
import "@rnwonder/solid-date-picker/themes/ark-ui";     // Ark UI look
import "@rnwonder/solid-date-picker/themes/material-3"; // Material Design 3 (docked picker)
import "@rnwonder/solid-date-picker/themes/mantine";    // Mantine v7 defaults
import "@rnwonder/solid-date-picker/themes/kobalte";    // neutral Kobalte / Radix style
import "@rnwonder/solid-date-picker/themes/fluent";     // Fluent UI 2 (Microsoft)
import "@rnwonder/solid-date-picker/themes/paper";      // quiet, warm, rounded-square days
```

Import one theme at a time. Every theme switches to its dark colours with `.dark` or `[data-theme="dark"]` on an ancestor, or `colorScheme` on the picker (`colorScheme="light"` keeps a picker light inside a dark page). `solid-ui`, `material-3`, `mantine`, `kobalte`, `fluent` and `paper` style the date picker (including the compact month/year dropdown), the standalone `MonthSelector` / `YearSelector` and the time picker. The last five share the same variable names with a prefix (`--m3-`, `--mt-`, `--kb-`, `--fl-`, `--pp-`): `surface`, `text`, `muted`, `primary`, `on-primary`, `hover`, `on-hover`, `range`, `on-range`, `border`, `ring`, `weekend`, `today-bg`, `today-text`, `today-ring`, `face` (clock), `meridiem`, `on-meridiem`, `trigger-bg`, e.g. `--mt-primary: #7048e8`. Recommended props: `monthYearSelectorMode="combined"`; `weekDaysType="single"` for `material-3` and `fluent`; `variant="columns"` on the time picker for `mantine`, `kobalte` and `fluent`.

`solid-ui` exposes CSS variables (`--sui-background`, `--sui-foreground`, `--sui-popover`, `--sui-primary`, `--sui-primary-foreground`, `--sui-muted-foreground`, `--sui-accent`, `--sui-accent-foreground`, `--sui-border`, `--sui-input`, `--sui-ring`, `--sui-radius`, `--sui-weekend-color`) and styles the built-in calendar button (`showCalendarButton`). Like the base stylesheet, it never styles inputs.

---

## 5. Recipes

### solid-ui / shadcn style (Ark UI look)

```tsx
import "@rnwonder/solid-date-picker/themes/solid-ui";
<DatePicker
  monthYearSelectorMode="combined"
  monthYearGridColumns={4}
  monthSelectorFormat="short"
  yearGridCount={12}
  weekStartDay={1}
  localeOptions={{ month: "long", day: "numeric", year: "numeric" }}
  shouldCloseOnSelect
  noButtonAnimation
/>
```

### Brand colours without a theme

```tsx
<DatePicker
  type="range"
  primaryColor="#4f46e5" primaryTextColor="#fff"
  secondaryColor="#e0e7ff" secondaryTextColor="#312e81"
  arrowsColor="#4f46e5" weekDaysNameColor="#6b7280"
/>
```

### Two-month range picker that closes when done

```tsx
<DatePicker type="range" twoMonthsDisplay shouldCloseOnSelect hideOutSideDays />
```

### Inline calendar (no input, no popover)

```tsx
import Calendar from "@rnwonder/solid-date-picker/calendar";
<Calendar type="single" onChange={(d) => console.log(d)} />
```

### Custom input (icon button, chip, anything)

<!-- solid-only -->
```tsx
<DatePicker
  inputWrapperWidth="fit-content"
  renderInput={({ value, showDate }) => (
    <button onClick={showDate}>{value().label || "Pick a date"}</button>
  )}
/>
```
<!-- /solid-only -->
<!-- react-only
```tsx
<DatePicker
  inputWrapperWidth="fit-content"
  renderInput={({ value, showDate }) => (
    <button onClick={showDate}>{value.label || "Pick a date"}</button>
  )}
/>
```
-->

### Presets sidebar

```tsx
<DatePicker
  type="range"
  calendarLeftAreaJSX={({ setMonth, setYear }) => (
    <div>
      <button onClick={() => { setMonth(0); setYear(2026); }}>January 2026</button>
    </div>
  )}
/>
```

### Compact dropdown selectors

```tsx
<DatePicker monthSelectorType="compact-dropdown" yearSelectorType="compact-dropdown" />
```

### Only allow the next 30 days

```tsx
import DateMath from "@rnwonder/solid-date-picker/dateMath";
const today = DateMath.set(new Date());
<DatePicker minDate={today.toObject()} maxDate={today.plus({ day: 30 }).toObject()} />
```

### Highlight specific days

```tsx
<DatePicker
  customDaysClassName={[
    { year: 2026, month: 11, day: 25, className: "holiday", activeClassName: "holiday-on" },
  ]}
/>
```

```css
.date-picker-wrapper[data-scope="date-picker"] button.holiday { color: crimson; }
/* while selected, keep it readable on the selected background */
.date-picker-wrapper[data-scope="date-picker"] button.holiday.holiday-on { color: white; }
```

### Combined grids with the Ark UI layout

The combined month and year grids look like the separate selectors by default. For the solid-ui / Ark UI layout:

```tsx
<DatePicker
  monthYearSelectorMode="combined"
  monthYearGridColumns={4}    // 4 columns (default 3 months, 4 years)
  monthSelectorFormat="short" // "Jan" (default "January")
  yearGridCount={12}          // decade pages, 2019 to 2030 (default 20 years)
/>
```

### Month picker / year picker

```tsx
<DatePicker monthYearSelectorMode="combined" minView="month" maxView="year" />
<DatePicker monthYearSelectorMode="combined" minView="year" />
<DatePicker type="range" monthYearSelectorMode="combined" minView="month" /> {/* Mar to May: Mar 1 to May 31 */}
```

### Presets

```tsx
import DateMath from "@rnwonder/solid-date-picker/dateMath";
const today = new Date();
const d = (offset: number) => DateMath.set(today).plus({ day: offset }).toObject();
<DatePicker
  type="range"
  presets={[
    { label: "Next 7 days", value: () => ({ start: d(0), end: d(6) }) },
    { label: "Next 30 days", value: () => ({ start: d(0), end: d(29) }) },
  ]}
/>
```

### Custom day content

<!-- solid-only -->
```tsx
<DatePicker
  renderDay={({ label, date, state }) => (
    <span title={`${date.year}-${date.month + 1}-${date.day}`}>
      {label}
      {state.isWeekend && !state.disabled && <i class="weekend-dot" />}
    </span>
  )}
/>
```
<!-- /solid-only -->
<!-- react-only
```tsx
<DatePicker
  renderDay={({ label, date, state }) => (
    <span title={`${date.year}-${date.month + 1}-${date.day}`}>
      {label}
      {state.isWeekend && !state.disabled && <i className="weekend-dot" />}
    </span>
  )}
/>
```
-->

### Rebrand with tokens

```css
:root {
  --rn-dp-primary: #4f46e5;
  --rn-dp-range: #e0e7ff;
  --rn-dp-day-radius: 0.5rem;
  --rn-dp-cell-size: 2.25rem;
}
```

### Typed input, calendar button, controlled open

<!-- solid-only -->
```tsx
const [open, setOpen] = createSignal(false);
<DatePicker allowManualInput showCalendarButton open={open} setOpen={setOpen} popoverOffset={8} />
```
<!-- /solid-only -->
<!-- react-only
```tsx
const [open, setOpen] = useState(false);
<DatePicker allowManualInput showCalendarButton open={open} setOpen={setOpen} popoverOffset={8} />
```
-->

### i18n

```tsx
<DatePicker
  locale="es-ES"
  translations={{ prevMonth: "Mes anterior", nextMonth: "Mes siguiente", chooseDate: (d) => `Elegir ${d}` }}
/>
```

### Dark mode

```html
<html class="dark"> <!-- or data-theme="dark" -->
```

Or per picker: `<DatePicker colorScheme="dark" />` / `colorScheme="system"`.

Keyboard: ArrowDown on the input (or the calendar button) opens the picker and moves focus into the day grid (onto the selected day when there is one). The day grid supports arrows, Home/End (week start/end), PageUp/PageDown (month; with Shift: year), Enter/Space to select, Escape to close. While the popover is open, Tab from the input moves focus into it, and Tab / Shift+Tab cycle through its controls without leaving it (turn off with `trapFocus={false}`). Closing from the keyboard returns focus to the input. With a custom `renderInput`, ArrowDown works when the trigger is an `<input>` or `<button>`.

Screen readers: each day is announced as its full date (`"Choose Thursday, June 20, 2024"`, see `translations.chooseDate`), the default input is `role="combobox"` with `aria-haspopup="dialog"`, `aria-expanded` and (while open) `aria-controls` pointing at the popover, and the popover is `role="dialog"` with `aria-modal="true"` (`"false"` with `trapFocus={false}`), labelled by `translations.calendar` (time picker: `translations.timePicker`). The calendar / clock buttons get the same `aria-expanded` and `aria-controls`. With a custom `renderInput`, add these attributes to your own input.

---

## 6. Other components

### `Calendar`
Same props as `DatePicker` except the input/popover ones (`renderInput`, `inputProps`, `placeholder`, `pickerPosition*`, `portalContainer`, `onOpen`/`onClose`, <!-- solid-only -->`value`/`setValue` as accessors<!-- /solid-only --><!-- react-only the controlled `value`/`setValue` -->). It takes `value?: PickerAloneValue` (plain) and `yearSelectorCount?`.

### `MonthSelector` / `YearSelector`
- Both: `locale`, `minDate`, `maxDate`, `zIndex`, `noButtonAnimation`, colour props (`primaryColor`, `primaryTextColor`, `textColor`, `backgroundColor`, `arrowsColor`) and the `monthYear*Class` props.
- `MonthSelector`: `month` / `setMonth` (<!-- solid-only -->accessor / setter<!-- /solid-only --><!-- react-only value / setter -->), `monthSelectorType`, `monthSelectorFormat`, `monthSelectorTopLabel`, `twoMonthsDisplay`, `onMonthChange`.
- `YearSelector`: `year` / `setYear`, `yearSelectorType`, `yearSelectorCount`, `yearRange`, `onYearChange`.

### `TimePicker` and `TimeClock`

```tsx
import TimePicker, { TimeClock } from "@rnwonder/solid-date-picker/timePicker";
```

`TimeValue = { label: string; value: { hour?, minute?, second? } }`, `hour` is always 24-hour (0 to 23). Defaults render the original analog clock; everything below is opt-in.

**Value and behaviour** (both components)

| Prop | Type (default) | What it does |
| --- | --- | --- |
| `value` / `setValue` | <!-- solid-only -->`Accessor<TimeValue>` / `Setter<TimeValue>`<!-- /solid-only --><!-- react-only `TimeValue` / `(value: TimeValue) => void` --> | Controlled value. |
| `onChange` | `(time) => void` | Every change (each step while dragging the hand). |
| `onCommit` | `(time) => void` | Once the last allowed view is picked (Enter, click, end of drag, last column). |
| `allowedView` | `("hour" \| "minute" \| "second")[]` (`["hour", "minute"]`) | Which parts can be picked. |
| `hourCycle` | `12 \| 24` (`12`) | 24: inner ring 13 to 00, no AM/PM buttons, labels like `"15:30"`. |
| `variant` | `"analog" \| "columns"` (`"analog"`) | Clock, or scrollable columns (hours, minutes, seconds, AM/PM). |
| `clockSize` | `number` (`237`) | Clock diameter in px (numbers are repositioned); also the columns' height. |
| `minuteStep` / `secondStep` | `number` (`1`) | Only multiples can be picked (others are disabled / hidden in columns). |
| `minTime` / `maxTime` | `{ hour?, minute?, second? }` (24-hour) | Earliest / latest time. Missing fields count as 0. |
| `disabledTimes` | `(time) => boolean` | Disable any (partial, 24-hour) time, e.g. `({ hour }) => hour === 13`. |
| `shouldCloseOnSelect` | `boolean` (`false`) | Close the popover on commit. |
| `setCurrentTimeOnOpen` | `boolean` (`false`) | Start at the current time when empty. |
| `locale` | `Intl.LocalesArgument` (`"en-US"`) | Digits of the clock / columns (`ar-EG` etc.). |
| `renderNumber` | `({ value, label, view, selected, disabled }) => JSX.Element` | Custom clock number content. |
| `translations` | `Partial<TimePickerTranslations>` | All strings: `hourLabel`, `minuteLabel`, `secondLabel`, `am`, `pm`, `minutes(n)`, `seconds(n)`, `input`, `prevView`, `nextView`, `numberLabel(value, view)`, `clock(view, label)`, `openClock`, `clear`, `timePicker` (accessible name of the popover). |
| `colorScheme` | `"light" \| "dark" \| "system"` | Force light/dark or follow the OS. |
| `primaryColor` / `primaryTextColor` / `backgroundColor` | `string` | Quick colours (set `--rn-tp-hand`, `--rn-tp-hand-text`, `--rn-dp-surface` on the picker). |
| `hideTopArea` / `hideBottomArea` / `hideViewLabel` | `boolean` | Hide the top row, the AM/PM row, or only the "HH" label. |
| `topAreaJSX` / `bottomAreaJSX` / `leftAreaJSX` / `rightAreaJSX` | `JSX \| ({ view, setView, meridiem, setMeridiem, handleNext, handlePrev, time }) => JSX` | Custom slots. |
| `prevIcon` / `nextIcon`, `arrowsColor`, `noButtonAnimation` | | Top area arrows. |

**`TimePicker` only** (input and popover)

| Prop | Type (default) | What it does |
| --- | --- | --- |
| `formatLabel` | `(time, meridiem) => string` | Custom input label (24-hour time). Default `"03:30 PM"`, `"5 mins"`, `"15:30"` (24h). |
| `allowManualInput` / `parseInput` | `boolean` / `(text) => time \| undefined` | Type a time; default parser accepts `3:30 PM`, `3pm`, `15:30`, `15:30:20`. Invalid or disabled times revert. |
| `showClockButton`, `clockButtonClass`, `clockButtonIcon` | | Clock button next to the default input (`.time-picker-clock-trigger`). |
| `clearable`, `clearButtonClass` | | Clear button when a time is set (`.time-picker-clear-btn`). |
| `open` / `setOpen`, `defaultOpen` | | Controlled / initial open state. |
| `popoverClass`, `popoverOffset`, `animation`, `disableOpenAnimation`, `matchInputWidth`, `closeOnEscape`, `closeOnOutsideClick`, `trapFocus` | | Same as `DatePicker`. |
| `placeholder`, `renderInput` (`{ value, showTime }`), `inputClass`, `inputWrapperClass`, `inputProps`, `inputLabel`, `inputWrapperWidth`, `pickerPositionX`/`Y`, `zIndex`, `onOpen`/`onClose` | | Input and position. |

**Classes and hooks**

| Class prop | Element (semantic class, data hooks) |
| --- | --- |
| `timePickerWrapperClass` | `.time-picker-wrapper` (`data-scope="time-picker"`, `data-variant`, `data-rn-color-scheme`) |
| `timePickerTopAreaClass`, `timeViewLabelClass` | `.time-picker-top`, `.time-picker-view-label` (`data-view`) |
| `prevNextTimeViewBtnClass`, `prevTimeViewBtnClass`, `nextTimeViewBtnClass` | `.time-analog-prev-next-btn` |
| `timeAnalogWrapperClass` | `.time-analog-wrapper` (clock face, `data-view`, keyboard focus) |
| `timeAnalogNumberClass`, `timeAnalogNumberSelectedClass` | `.time-analog-number` (`data-value`, `data-selected`, `data-disabled`, `data-inner` for the 24h inner ring) |
| `timeAnalogClockHandClass`, `timeAnalogClockCenterDotClass` | `.time-analog-center-hand`, `.time-analog-center-dot` |
| `timePickerBottomAreaClass`, `timePickerMeridiemBtnClass`, `timePickerMeridiemBtnActiveClass` | `.time-picker-analog-bottom`, `.time-picker-meridiem-btn` (`data-meridiem`, `data-selected`, `aria-pressed`) |
| `timeColumnsClass`, `timeColumnClass`, `timeColumnLabelClass`, `timeColumnOptionClass`, `timeColumnOptionActiveClass` | `.time-picker-columns`, `.time-picker-column` (`data-time-column`), `.time-picker-column-label`, `.time-picker-column-option` (`data-value`, `data-selected`) |

**Tokens**: `--rn-tp-face` (clock face, `#f1f5f9` / dark `#1b1b1b`), `--rn-tp-hand` (hand, selected number, active AM/PM, `#8f8f8f`), `--rn-tp-hand-text` (`#ffffff`), `--rn-tp-text` (numbers and labels; unset = inherit in light, `--rn-dp-text` in dark). The wrapper also uses `--rn-dp-surface`, `--rn-dp-border` and `--rn-dp-radius`, so a tokenised date picker and time picker match. To use the date picker's primary colour: `--rn-tp-hand: var(--rn-dp-primary); --rn-tp-hand-text: var(--rn-dp-primary-text);`.

**Keyboard**: ArrowDown on the input (or the clock button) opens the picker and focuses the clock; closing from the keyboard (Escape, or confirming with `shouldCloseOnSelect`) returns focus to the input. Clock focused: arrows +/- 1, PageUp/PageDown +/- 5, Home/End, Enter/Space to confirm and go to the next view, `A`/`P` for AM/PM. Disabled values are skipped. Columns: Up/Down/Home/End move focus, Enter/Space picks.

**Recipes**

<!-- solid-only -->
```tsx
// 24-hour, 15-minute steps, office hours only
<TimePicker hourCycle={24} minuteStep={15} minTime={{ hour: 9 }} maxTime={{ hour: 17 }} />

// Columns (desktop style), typed input and a clear button
<TimePicker variant="columns" allowManualInput clearable showClockButton />

// Inline clock next to a calendar (date + time)
const [date, setDate] = createSignal<DateObjectUnits>();
const [time, setTime] = createSignal<TimeValue>({ label: "", value: {} });
<Calendar onChange={(data) => data.type === "single" && setDate(data.selectedDate)} />
<TimeClock variant="columns" value={time} setValue={setTime} />
// date-time: { ...date(), ...time().value }
```
<!-- /solid-only -->
<!-- react-only
```tsx
// 24-hour, 15-minute steps, office hours only
<TimePicker hourCycle={24} minuteStep={15} minTime={{ hour: 9 }} maxTime={{ hour: 17 }} />

// Columns (desktop style), typed input and a clear button
<TimePicker variant="columns" allowManualInput clearable showClockButton />

// Inline clock next to a calendar (date + time)
const [date, setDate] = useState<DateObjectUnits>();
const [time, setTime] = useState<TimeValue>({ label: "", value: {} });
<Calendar onChange={(data) => data.type === "single" && setDate(data.selectedDate)} />
<TimeClock variant="columns" value={time} setValue={setTime} />
// date-time: { ...date, ...time.value }
```
-->

There is no single date-time picker component: combine `Calendar` / `DatePicker` with `TimeClock` (for example in `calendarRightAreaJSX`) and merge the two values.

### `Popover`
`children` (trigger), `content` (`JSX.Element | ({ close }) => JSX.Element`), `isShown`/`setIsShown` (controlled), `positionX`, `positionY`, `width`, `zIndex`, `className` (trigger wrapper), `contentClassName`, `useRefWidth`, `portalContainer`, `disableOpenAnimation`, `onOpen`, `onClose`, `onClickOutside`, `handleChildrenClick`, `closeOnEscape`, `ariaLabel` (name of the popover, which has `role="dialog"` and `aria-modal="true"`), `id` (for `aria-controls` on your trigger), `trapFocus` (default `true`: Tab is kept inside the open popover; `false` also sets `aria-modal="false"`).

### `RnPortal`
`isShown`, `setIsShown`, `children`, `referenceId` or `reference` (mount target), `portalContainer`, <!-- solid-only -->`class`<!-- /solid-only --><!-- react-only `className` -->, `style`, `innerWrapperClass`, `hideDefaultStyle`, `useRefWidth`, `onClose`, `onClickOutside`, `ignoreClickOutside`, `clickOutsideRef`, `onClickOutsideRef`.

### `utils()`
`getToday`, `checkIfItsTodayDate`, `isBeforeDate`, `getMonthName(month, format?, locale?)`, `formatDate`, `labelFormat`, `convertDateObjectToDate`, `convertDateToDateObject`, `convert12HourTo24Hour`, `convert24HourTo12Hour`, `getAmPm`, `getCurrentTime`, `leadingZeros`, `smartDropDownPosition`, `clickOutside`.

### `DateMath`
`DateMath.set(date).plus({ day: 3 }).minus({ month: 1 }).toObject()`; also `diff`, `diffNow`, `toString({ format, locale, localeOptions })`, `toJSDate`, `toMillis`, `toISO`.

---

## 7. Gotchas

- Import `dist/style.css` once; without it the picker is unstyled.
- <!-- solid-only -->Pass accessors for `value`, `month`, `year`, `inputLabel` (`value={date}`), plain values for everything else.<!-- /solid-only --><!-- react-only Pass plain values everywhere (`value={date}` with `const [date, setDate] = useState(...)`), and keep props like `value`, `renderDay` and `renderNumber` stable. -->
- Month numbers are 0-based.
- Themes target the classes and data attributes above; check `data-*="true"` strings, not presence.
- `weekStartDay` outside 0-6 renders an error message instead of the calendar.
