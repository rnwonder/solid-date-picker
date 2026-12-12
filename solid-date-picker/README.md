<!-- solid-only -->
# @rnwonder/solid-date-picker

A simple and reusable Datepicker component for SolidJS ([Demo](https://soliddatepicker.netlify.app/docs/playground?framework=solid))
<!-- /solid-only -->
<!-- react-only
# @rnwonder/react-date-picker

A simple and reusable Datepicker component for React 18 and 19 ([Demo](https://soliddatepicker.netlify.app/docs/playground?framework=react)). It is the React version of the Solid date picker from the same repository, with the same props, class names and themes. The documentation site shows every example in both frameworks: pick React in its header.
-->

[Documentation](https://soliddatepicker.netlify.app/docs) · [Playground](https://soliddatepicker.netlify.app/docs/playground) (try it live, then open it on StackBlitz)

<p>
  <img src="https://raw.githubusercontent.com/rnwonder/solid-date-picker/main/docs/screenshots/single.png" alt="Date picker with one selected date" width="288">
  <img src="https://raw.githubusercontent.com/rnwonder/solid-date-picker/main/docs/screenshots/range.png" alt="Date range picker with a selected range" width="288">
  <img src="https://raw.githubusercontent.com/rnwonder/solid-date-picker/main/docs/screenshots/multiple.png" alt="Date picker with multiple selected dates" width="288">
  <img src="https://raw.githubusercontent.com/rnwonder/solid-date-picker/main/docs/screenshots/time.png" alt="Analog time picker" width="301">
</p>

## Installation

<!-- solid-only -->
```bash
npm i @rnwonder/solid-date-picker
```

```bash
yarn add @rnwonder/solid-date-picker
```

```bash
pnpm add @rnwonder/solid-date-picker
```

This package requires Solid 2.0: `solid-js@^2` and `@solidjs/web@^2` must be installed in your project.
Using Solid 1.x? Install version 1.x of this package: `npm i @rnwonder/solid-date-picker@1`.
<!-- /solid-only -->
<!-- react-only
```bash
npm i @rnwonder/react-date-picker
```

```bash
yarn add @rnwonder/react-date-picker
```

```bash
pnpm add @rnwonder/react-date-picker
```

Peer dependencies: `react` and `react-dom` 18 or 19.
-->

## Usage

```tsx
import '@rnwonder/solid-date-picker/dist/style.css'
import DatePicker from "@rnwonder/solid-date-picker";

const App = () => {
  return (
    <DatePicker
      onChange={(data) => {
        if (data.type === "range") {
          console.log(data.startDate, data.endDate);
        }
        if (data.type === "single") {
          console.log(data.selectedDate);
        }
        if (data.type === "multiple") {
          console.log(data.multipleDates);
        }
      }}
    />
  );
};
```

### TypeScript

Themes are imported for their side effect (`import "@rnwonder/solid-date-picker/themes/paper"`). They ship a type declaration, so TypeScript's side-effect import checks pass without any `declare module`.

<!-- solid-only -->
### SolidStart (SSR)

The picker is a browser-only component: render it on the client only. With Solid 2 (`@solidjs/vite-plugin` with `ssr: true`, the setup `create-solid --solid --solidstart` gives you), use `clientOnly` from `@solidjs/web`. The server renders the `fallback`, and the picker replaces it after hydration.

1. Re-export the components you need from small local modules, so the production build's client manifest knows them (importing the package path directly works too, but the production server then logs an "Asset manifest returned no client assets" warning on every request):

```tsx
// src/components/DatePicker.tsx
export { default } from "@rnwonder/solid-date-picker";

// src/components/TimePicker.tsx
export { default } from "@rnwonder/solid-date-picker/timePicker";
```

2. Wrap them with `clientOnly` in your route or component. The stylesheet and type imports are fine on the server:

```tsx
// src/routes/index.tsx
import { createSignal } from "solid-js";
import { clientOnly } from "@solidjs/web";
import type { PickerValue } from "@rnwonder/solid-date-picker";
import "@rnwonder/solid-date-picker/dist/style.css";
// import "@rnwonder/solid-date-picker/themes/paper"; // optional theme

const DatePicker = clientOnly(() => import("../components/DatePicker"));
const TimePicker = clientOnly(() => import("../components/TimePicker"));

export default function Home() {
  const [date, setDate] = createSignal<PickerValue>({ label: "", value: {} });
  return (
    <main>
      <DatePicker
        value={date}
        setValue={setDate}
        placeholder="Pick a date"
        fallback={<input placeholder="Pick a date" readonly />}
      />
      <TimePicker placeholder="Pick a time" fallback={<input placeholder="Pick a time" readonly />} />
    </main>
  );
}
```

`fallback` is what the server renders (and what shows until the picker loads); an input with the same size avoids a layout shift. Props pass through as usual, and `onChange` / `value` keep working.

Client-only apps (`create-solid --solid --vanilla`, or `ssr` off) don't need any of this: import the components directly as in [Usage](#usage).

Still on Solid 1.x / SolidStart 1.x? Use version 1.x of the picker and `clientOnly` from `@solidjs/start`:

```tsx
import { clientOnly } from "@solidjs/start";
const DatePicker = clientOnly(() => import("@rnwonder/solid-date-picker"));
```

<!-- /solid-only -->
<!-- react-only
### Next.js App Router (SSR)

Every entry point ships with `"use client"`, so no dynamic import or client-only wrapper is needed. Import the stylesheet once (for example in `app/layout.tsx`) and render the pickers from a Client Component when you pass state or callbacks:

```tsx
"use client";
import { useState } from "react";
import DatePicker, { PickerValue } from "@rnwonder/react-date-picker";

export default function DateField() {
  const [date, setDate] = useState<PickerValue>({ label: "", value: {} });
  return <DatePicker value={date} setValue={setDate} placeholder="Pick a date" />;
}
```

The server renders the input (its text is filled on the client) and inline components such as `Calendar` with their value; the popover opens on the client.

The props are the same as the Solid package's: DOM elements take `className`, and `value` / `setValue` (and `month`, `year`, `open`, ...) take plain values, so a `useState` pair works directly.

-->
<!-- react-note -->
### React

The same picker is available for React 18 and 19 as `@rnwonder/react-date-picker` (1.x), built from this repository (`react-date-picker/`).

```bash
npm i @rnwonder/react-date-picker
```

```tsx
import { useState } from "react";
import "@rnwonder/react-date-picker/dist/style.css";
import "@rnwonder/react-date-picker/themes/paper"; // optional theme
import DatePicker, { PickerValue } from "@rnwonder/react-date-picker";

const App = () => {
  const [date, setDate] = useState<PickerValue>({ label: "", value: {} });
  return <DatePicker value={date} setValue={setDate} />;
};
```

The props are the same; DOM elements take `className`, and `value` / `setValue` (and `month`, `year`, `open`, ...) take plain values instead of accessors. Every entry point ships with `"use client"`, so it works in the Next.js App Router without a dynamic import. The package ships a React version of the agent cheatsheet at `node_modules/@rnwonder/react-date-picker/CHEATSHEET.md` (built from the [Solid cheatsheet](https://github.com/rnwonder/solid-date-picker/blob/main/solid-date-picker/CHEATSHEET.md)).

<!-- /react-note -->
### Styling With Props, Classes, or Attributes

- You can style the datepicker using class props, color props, default css class names or data attributes.
- Check out the [documentation](https://soliddatepicker.netlify.app/docs/classes-tokens) for more details

### Themes
- We have a growing list of themes you can use. Please check them out [here](https://soliddatepicker.netlify.app/docs/themes)
- New: `@rnwonder/solid-date-picker/themes/solid-ui`, matching the [solid-ui date picker](https://www.solid-ui.com/docs/components/date-picker). Use it with `monthYearSelectorMode="combined"`.
- New in v2: `material-3`, `mantine`, `kobalte` (neutral Kobalte / Radix style), `fluent` (Microsoft Fluent UI 2) and `paper` (quiet and warm). Each styles the date picker and the time picker in light and dark, and every colour is a CSS variable (`import "@rnwonder/solid-date-picker/themes/mantine"`).

### Month and year selector mode
- `monthYearSelectorMode="separate"` (default): the month and year selectors are opened separately.
- `monthYearSelectorMode="combined"`: one header button ("June 2010") switches to a month grid, then a year grid of 20 years (2021 to 2040), laid out like the separate selectors (`monthYearGridColumns={4} monthSelectorFormat="short" yearGridCount={12}` gives the solid-ui layout). Prev/next step by a month, a year or a page of years; picking a year returns to the month grid and picking a month returns to the calendar. Same behaviour as the solid-ui date picker.

```tsx
<DatePicker monthYearSelectorMode="combined" />
```

### Animation
- The popover fades and scales in and out (150ms). Customise it with `animation={{ duration, easing, enterKeyframes, exitKeyframes }}`, or pass `disableOpenAnimation` to turn it off. It is also skipped when the user prefers reduced motion.

### Customisation highlights (v2)
- **Design tokens**: restyle with CSS variables (`--rn-dp-primary`, `--rn-dp-range`, `--rn-dp-surface`, `--rn-dp-text`, `--rn-dp-day-radius`, `--rn-dp-cell-size`, ...).
- **Custom days**: `renderDay` for dots, prices or badges; `fixedWeeks`, `showWeekNumbers`, `weekDayNames`, `numberOfMonths`, `multiMonthHeader`.
- **Header**: `headerLayout` (arrows split, grouped at the start or the end); combined mode options `viewTriggerFormat`, `yearGridCount`, `monthYearGridColumns` (or `monthGridColumns` / `yearGridColumns` for one grid), `minView` / `maxView` (month or year pickers).
- **Popover**: controlled `open` / `setOpen`, `defaultOpen`, `popoverClass`, `popoverOffset`, `matchInputWidth`, `closeOnEscape`, `closeOnOutsideClick`.
- **Input**: `allowManualInput` (type a date, custom `parseInput`), `showCalendarButton`.
- **Presets**: `presets`, plus `selectDate` / `selectRange` / `selectDates` in custom JSX slots.
- **Accessibility and i18n**: keyboard navigation (ArrowDown on the input opens the picker and moves focus into it, then arrows, Home/End, PageUp/PageDown; Tab stays inside the open popover (`trapFocus`); Escape closes and returns focus), combobox and dialog roles, full date labels for screen readers, `translations` for every user-facing string, `colorScheme` (`light`, `dark`, `system`).

### For AI coding agents
- The package ships `CHEATSHEET.md` (`node_modules/@rnwonder/solid-date-picker/CHEATSHEET.md`): every prop, class name, data attribute and CSS variable, plus recipes for common looks.

### Other Datepicker Props
- We have some other props that can be useful when working with the datepicker. Please check them out [here](https://soliddatepicker.netlify.app/docs/datepicker-props)

### Formatting
- Formatting the datepicker input label is done with the `formatInputLabel`, `formatInputLabelRangeStart`, `formatInputLabelRangeEnd`, `localOptions` and `locale` props 
- Check out the [documentation](https://soliddatepicker.netlify.app/docs/input-formatting) for more details

### Utility Functions
- We have some utility functions that can be useful when working with the datepicker. Please check them out [here](https://soliddatepicker.netlify.app/docs/utilities)

### Other Components
- We have some other components that you may find useful. Please check them out [here](https://soliddatepicker.netlify.app/docs/popover)

### Time Picker
- Use it like this

```tsx
import '@rnwonder/solid-date-picker/dist/style.css'
import TimePicker from "@rnwonder/solid-date-picker/timePicker";

const App = () => {
  return <TimePicker />
};
```

- `hourCycle={24}` (24-hour clock), `variant="columns"` (scrollable columns instead of the clock), `clockSize`, `minuteStep` / `secondStep`, `minTime` / `maxTime` / `disabledTimes`.
- Input and popover: `allowManualInput`, `showClockButton`, `clearable`, `formatLabel`, controlled `open` / `setOpen`, `popoverOffset`, `animation`, `closeOnEscape`, ...
- Styling: `--rn-tp-face`, `--rn-tp-hand`, `--rn-tp-hand-text`, `--rn-tp-text` tokens (plus the `--rn-dp-*` surface, border and radius), `colorScheme`, `primaryColor`, class props for every part.
- Keyboard support (arrows, PageUp/PageDown, Home/End, Enter, A/P), `translations`, `locale` digits, `onCommit`.
- `TimeClock` (named export) renders the clock inline without the input and popover.

### Contributing
- Send a message to the author on [X](https://twitter.com/Rnwonder101) if you have any questions or suggestions. Don't forget to follow me on twitter.
- Feel free to open an issue [here](https://github.com/rnwonder/solid-date-picker/issues) if you run into any problem while using this library.
- You can also contribute to this project [here](https://github.com/rnwonder/solid-date-picker/pulls).

<a href="https://www.buymeacoffee.com/rnwonderw" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="40px" width="170px"></a>
