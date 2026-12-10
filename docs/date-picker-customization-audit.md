# Date picker customisation audit

Date: 2026-11-22. Scope: `DatePicker` (DatePickerGroup), `Calendar`, the month/year selectors (separate and combined modes), the popover and the default input. The time picker is audited separately later.

Every `RnClassName` and `RnColor` prop was checked against the code; all of them are wired to an element. The gaps below are things a user **cannot** change today without forking, `!important` overrides or replacing whole areas with JSX slots.

Priority: **P1** blocks common designs, **P2** needs workarounds, **P3** nice to have.

**Status (2026-11-23): all items resolved.** The defaults render the same as before (computed styles of 1,089 elements compared in light, `.dark` and `[data-theme="dark"]`, hover and open popover); the only visible changes are the two bug fixes 7.3 and the dark-mode weekend colour. Every new prop is opt-in and listed in `solid-date-picker/CHEATSHEET.md`. The "Resolved" column says what shipped.

## 1. Rendering and layout

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Custom day content (dots, prices, badges, tooltips, events) | Only `customDaysClassName`; the button always renders the number | `renderDay?: (day: { date: DateObjectUnits; state: ApplyDateRange }) => JSX.Element` | P1 | `renderDay({ date, label, state })` |
| 1.2 | Fixed number of weeks | Grid is 5 or 6 rows depending on the month, so the popover height jumps | `fixedWeeks?: boolean` (always 6 rows) | P2 | `fixedWeeks` |
| 1.3 | More than two months | Only `twoMonthsDisplay` | `numberOfMonths?: number` | P3 | `numberOfMonths` |
| 1.4 | Week numbers column | Not supported | `showWeekNumbers?: boolean` + class prop | P3 | `showWeekNumbers` + `weekNumberClass` |
| 1.5 | Custom week day labels | Only `locale` + `weekDaysType` | `weekDayNames?: string[]` (7 labels, respecting `weekStartDay`) | P3 | `weekDayNames` |
| 1.6 | Header layout (e.g. both arrows on the right, title left) | Only `removeNavButtons` + JSX slots / full `calendarTopAreaJSX` | `headerLayout?: "split" \| "arrows-end" \| "arrows-start"` or a `navPosition` prop | P3 | `headerLayout` |
| 1.7 | Two-month display has one shared header | Each month can't have its own title | `twoMonthsHeader?: "shared" \| "per-month"` | P3 | `multiMonthHeader` + `monthHeaderClass` (works for any number of months) |

## 2. Combined month/year mode (`monthYearSelectorMode="combined"`)

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Header label format | Fixed `month: "long", year: "numeric"` | `viewTriggerFormat?: Intl.DateTimeFormatOptions` or a render function | P2 | `viewTriggerFormat` |
| 2.2 | Month grid labels | Fixed short names; `monthSelectorFormat` is ignored | Respect `monthSelectorFormat` in combined mode | P2 | `monthSelectorFormat` is respected |
| 2.3 | Year grid size and columns | Fixed 12 years, 4 columns; `yearSelectorCount` is ignored | `yearGridCount?`, `monthYearGridColumns?` (keep 12 / 4 as defaults) | P3 | `yearGridCount`, `monthYearGridColumns` |
| 2.4 | Which views are available | Always day, month, year | `minView` / `maxView` (e.g. month picker only) | P3 | `minView` / `maxView` |

## 3. Separate month/year selectors (`full-size` / `compact-dropdown`)

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 3.1 | Full-size selector title row (`.selector-picker-top`) | No class props; only `arrowsColor` | `selectorTopAreaClass`, `selectorPrevNextBtnClass` | P2 | `selectorTopAreaClass`, `selectorPrevNextBtnClass` |
| 3.2 | Full-size year page arrows | Icons are not replaceable (`prevIcon`/`nextIcon` only affect the main header) | Reuse `prevIcon`/`nextIcon`, or `selectorPrevIcon` / `selectorNextIcon` | P2 | `selectorPrevIcon` / `selectorNextIcon` |
| 3.3 | Full-size option containers (`.date-month-full-size-selector-options-wrapper`, `.date-year-full-size-selector-options`) | No class props | `monthYearOptionsWrapperClass` | P3 | `monthYearOptionsWrapperClass` |
| 3.4 | Year page aria-labels | Always say "Show previous/next 20 years" even when `yearSelectorCount` is different (bug) | Use the real count, see 6.1 | P2 | Fixed (real count, translatable) |
| 3.5 | Year rows in the full-size grid | Fixed 4 per row | `yearSelectorColumns?` | P3 | `yearSelectorColumns` |

## 4. Popover

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 4.1 | Controlled open state | Can't open/close programmatically (only via `renderInput`'s `showDate`) | `open` / `setOpen` (accessor/setter) and `defaultOpen` | P1 | `open` / `setOpen`, `defaultOpen` |
| 4.2 | Popover container class / style | `DatePicker` doesn't forward `Popover`'s `contentClassName` | `popoverClass?: string` (or forward `contentClassName`) | P2 | `popoverClass` |
| 4.3 | Gap between input and popover | No offset; themes fake it with a transform | `popoverOffset?: number` (px) | P2 | `popoverOffset` |
| 4.4 | Animation | Only on/off (`disableOpenAnimation`); 150ms fade + scale is fixed | `animation?: { duration?, easing?, keyframes? } \| false` | P3 | `animation` (`disableOpenAnimation` still turns it off) |
| 4.5 | Match input width | `Popover` supports `useRefWidth`, `DatePicker` doesn't forward it | `matchInputWidth?: boolean` | P3 | `matchInputWidth` |
| 4.6 | Close behaviour | Escape and outside click always close; outside click listens on `document.body` only | `closeOnEscape?`, `closeOnOutsideClick?`; listen on `document` | P3 | `closeOnEscape`, `closeOnOutsideClick`; listener on `document` |

## 5. Input

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 5.1 | Typing a date | Default input is always `readonly`; no parsing | `allowManualInput?: boolean` + `parseInput?: (text) => DateObjectUnits \| undefined` | P1 | `allowManualInput` + `parseInput` |
| 5.2 | Built-in calendar icon button | Needs `renderInput` (the solid-ui theme README shows how) | `showCalendarButton?: boolean` + `calendarButtonClass` | P3 | `showCalendarButton`, `calendarButtonClass`, `calendarButtonIcon` |

## 6. Text, i18n and accessibility

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 6.1 | Hard-coded English strings | aria-labels: "Move backward to switch to the previous month", "Move forward to switch to the next month.", "Choose {date}", "calendar", "date picker input", "Show previous/next 20 years.", "Switch to month/year view"; the "Invalid weekStartDay prop!" message | `translations?: Partial<DatePickerTranslations>` (functions for dynamic strings) | P2 | `translations` |
| 6.2 | Keyboard navigation | No arrow-key / PageUp / Home / End navigation in the grid (only Escape) | Built-in roving focus (Ark UI parity) | P1 (accessibility) | Arrows, Home/End, PageUp/PageDown (+Shift), roving tabindex |

## 7. Colours and styling system

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 7.1 | Design tokens | Most colours, sizes and radii are Tailwind utilities, so theming means overriding many classes (themes need a specificity prefix) | Expose CSS variables for every token (`--rn-dp-primary`, `--rn-dp-accent`, `--rn-dp-radius`, `--rn-dp-cell-size`, ...) and use them in the default styles | P1 | `--rn-dp-*` tokens used by the default styles |
| 7.2 | Missing colour props | No props for hover, today, disabled, border, focus ring, header text, range-hover preview | Either more colour props or 7.1 (preferred) | P2 | Covered by the tokens (hover, today border, border, range, text, ...) |
| 7.3 | `secondaryColor` is global | It writes `--date-picker-before-bg/color` on `<html>`, so two pickers on one page with different values conflict (bug) | Set the variables on the picker root instead | P2 | Fixed (variables set on the picker root) |
| 7.4 | Missing class props for states | No `disabledDayBtnClass`, `rangeHoverBtnClass`, `todayWrapperClass` (only data attributes) | Add class props for the remaining states | P3 | `disabledDayBtnClass`, `rangeHoverBtnClass`, `todayWrapperClass` |
| 7.5 | Default button base styles | The daisyUI `.rn-btn` base (3rem height, borders, press animation) has to be undone by every theme | Ship a lighter button base | P3 | daisyUI button base lowered to zero specificity, so plain selectors override it |
| 7.6 | Dark mode selector | Fixed to `.dark` / `[data-theme="dark"]`; no automatic `prefers-color-scheme` | `colorScheme?: "light" \| "dark" \| "system"` or document a CSS variable switch | P3 | `colorScheme` |

## 8. Presets and slots

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 8.1 | Presets ("Last 7 days", "This month") | Possible with `calendarLeftAreaJSX`, but the slot props have no way to set a value or range directly | Add `selectDate(date)` / `selectRange(start, end)` to `PickerRenderJSXProps`, or a `presets?: { label; value }[]` prop | P2 | `presets` + `selectDate` / `selectRange` / `selectDates` |

## Suggested order

1. 4.1 controlled open state, 1.1 `renderDay`, 7.1 design tokens (unblocks most custom looks).
2. 5.1 manual input, 6.2 keyboard navigation (parity with Ark UI / solid-ui).
3. 7.3 and 3.4 bug fixes, 6.1 translations, 8.1 presets.
4. The remaining P2/P3 items.
