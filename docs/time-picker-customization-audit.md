# Time picker customisation audit

Date: 2026-11-23. Scope: `TimePicker` (`@rnwonder/solid-date-picker/timePicker`, i.e. `TimeAnalogPicker`), `TimeAnalogGroup`, `TimeAnalogGroupTop`, `TimeAnalog`, `TimeNumber`, `TimeAnalogBottom`, and how they use the popover and the default input.

Every `TimeClassName` prop was checked against the code, and the picker was exercised in the browser (demo app, light and dark). The gaps below are things a user **cannot** change today without forking, `!important` overrides or replacing whole areas with JSX slots.

Priority: **P1** blocks common designs, **P2** needs workarounds, **P3** nice to have.

**Status (2026-11-23): all items resolved.** The defaults render the same as before: the computed styles of 2,468 elements (light, `.dark`, open popover, hover; hour, minute, second and 12 o'clock states) were compared before and after, with 0 differences. Every new prop is opt-in and listed in `solid-date-picker/CHEATSHEET.md`. The "Resolved" column says what shipped. Item 6.6 turned out not to be a gap (see the row).

## 1. Bugs found

| # | Bug | Where | Priority | Resolved |
| --- | --- | --- | --- | --- |
| 1.1 | `timePickerTopAreaClass` is declared in `TimeClassName` (and documented) but never applied; the top area has no semantic class or `data-*` hook either | `TimeAnalogGroupTop` | P2 | Applied, plus `.time-picker-top` and `data-type` |
| 1.2 | The clock's `aria-label` is a hard-coded placeholder: always "Select minutes. Selected time is 11:01AM", whatever the view or value | `TimeAnalog` | P2 | Real view and selected time (`translations.clock`) |
| 1.3 | The 12 o'clock button is announced as "00 hours" (its internal value is 0) | `TimeNumber` | P3 | Fixed ("12 hours") |
| 1.4 | AM/PM buttons expose their state only through utility classes: no `aria-pressed`, no `data-selected`, so themes and screen readers can't tell which one is active | `TimeAnalogBottom` | P2 | `aria-pressed`, `data-selected`, `data-meridiem` |
| 1.5 | The view label ("HH" / "MM" / "SS") has no class or data attribute and is not translatable | `TimeAnalogGroupTop` | P3 | `.time-picker-view-label` (`data-view`), `timeViewLabelClass`, translatable |

## 2. Clock face and layout

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Clock size | Fixed `237px` circle; the numbers are placed in JS with a hard-coded `radius = 100` and `15px` offsets, so resizing the wrapper with CSS misplaces every number | `clockSize?: number` (or a `--rn-tp-clock-size` token) and compute the radius from it | P1 | `clockSize` (radius computed from it) |
| 2.2 | 24-hour clock | 12-hour only, AM/PM always shown when hours are allowed | `hourCycle?: 12 \| 24` (24: inner ring 13 to 24/00 like Material, no AM/PM) | P1 | `hourCycle={24}` |
| 2.3 | Minute / second step | Every minute is a button; labels every 5 | `minuteStep?`, `secondStep?` (only those values selectable) | P2 | `minuteStep`, `secondStep` |
| 2.4 | Min / max and disabled times | Not supported | `minTime?`, `maxTime?`, `disabledTimes?: (time) => boolean` (+ `disabled` styling) | P2 | `minTime`, `maxTime`, `disabledTimes` |
| 2.5 | Number labels | Fixed digits (`leadingZeros`), ignores `locale` numbering systems (the date picker supports `ar-EG`, `zh-u-nu-hanidec`) | Use `locale` like the date picker; optional `renderNumber` | P3 | `locale` digits, `renderNumber` |
| 2.6 | Other input styles | Analog clock only; no list/column ("digital") view like Ark UI / MUI desktop time pickers | `variant?: "analog" \| "columns"` | P2 | `variant="columns"` |
| 2.7 | Header layout | Fixed: view label on the left, arrows on the right | Reuse the date picker's `headerLayout` idea, or `hideViewLabel` + class props | P3 | `hideViewLabel`, `timePickerTopAreaClass`, `timeViewLabelClass` |

## 3. Value, input and label

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 3.1 | Label format | Built in code: `"03:30 AM"`, `"5 mins"`, `"12 secs"`; English suffixes, always 12-hour, no separator choice | `formatLabel?: (time, meridiem) => string` (default unchanged) and/or `localeOptions` via `Intl.DateTimeFormat` | P1 | `formatLabel` (default unchanged; suffixes translatable) |
| 3.2 | Typing a time | Input is always `readonly` | `allowManualInput?` + `parseInput?` (same pattern as the date picker) | P2 | `allowManualInput` + `parseInput` |
| 3.3 | Built-in clock button | Needs `renderInput` | `showClockButton?`, `clockButtonClass`, `clockButtonIcon` | P3 | `showClockButton`, `clockButtonClass`, `clockButtonIcon` |
| 3.4 | Clearing | No way to clear a value from the UI | `clearable?` (or document `setValue` reset) | P3 | `clearable`, `clearButtonClass` |
| 3.5 | Combined date + time | Separate components; no date-time picker | A `DateTimePicker` or `withTime` on `DatePicker` (larger feature) | P3 | Documented recipe: `Calendar` / `DatePicker` + the new inline `TimeClock`; no dedicated date-time component |

## 4. Popover

The time picker uses the same `Popover` but forwards none of the options added to the date picker in the previous audit.

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 4.1 | Controlled open state | Only via `renderInput`'s `showTime`; can't close or open from code | `open` / `setOpen`, `defaultOpen` | P1 | `open` / `setOpen`, `defaultOpen` |
| 4.2 | Popover options | Not forwarded | `popoverClass`, `popoverOffset`, `animation`, `disableOpenAnimation`, `matchInputWidth`, `closeOnEscape`, `closeOnOutsideClick` (same names as `DatePicker`) | P2 | All forwarded (same names as `DatePicker`) |
| 4.3 | Inline usage | `TimeAnalogGroup` (the inline clock) is not exported, so there is no time equivalent of `Calendar` | Export it (e.g. `@rnwonder/solid-date-picker/timePicker` exports `TimeClock`) | P2 | `TimeClock` named export |

## 5. Text, i18n and accessibility

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 5.1 | Hard-coded English strings | "HH" / "MM" / "SS", "AM" / "PM", "min(s)" / "sec(s)", "time picker input", "Move backward/forward to switch to the previous/next time view", "{nn} hours/minutes/seconds", the clock label | `translations?: Partial<TimePickerTranslations>` (reuse the date picker pattern) | P2 | `translations` |
| 5.2 | Keyboard support | None: the clock is focusable but arrow keys do nothing; only Tab and Escape work | Arrows (+/- 1 step), PageUp/PageDown (+/- 5), Home/End, Enter to confirm and go to the next view, `A` / `P` for meridiem | P1 (accessibility) | Arrows, PageUp/PageDown, Home/End, Enter/Space, A/P; columns: Up/Down/Home/End |
| 5.3 | `colorScheme` | Dark mode only via `.dark` / `[data-theme="dark"]` on an ancestor | `colorScheme?: "light" \| "dark" \| "system"` like the date picker | P3 | `colorScheme` |

## 6. Colours and styling system

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 6.1 | Design tokens | Hard-coded utilities: `rn-bg-white`, `rn-bg-slate-100` (clock face), `#8f8f8f` (hand, selected number, selected AM/PM), `rn-bg-eerie-black` / `rn-bg-dreamless-sleep` in dark. None use the `--rn-dp-*` tokens, so a date picker rebranded with tokens and a time picker next to it don't match | Use the existing tokens (`--rn-dp-surface`, `--rn-dp-text`, `--rn-dp-primary`, `--rn-dp-primary-text`, `--rn-dp-border`, `--rn-dp-radius`) plus `--rn-tp-face`, `--rn-tp-hand`, `--rn-tp-clock-size` | P1 | `--rn-tp-face`, `--rn-tp-hand`, `--rn-tp-hand-text`, `--rn-tp-text` + `--rn-dp-surface/border/radius` |
| 6.2 | Colour props | None (the date picker has `primaryColor`, `textColor`, `backgroundColor`, ...) | Prefer tokens (6.1); optionally `primaryColor` / `primaryTextColor` / `backgroundColor` for parity | P3 | `primaryColor`, `primaryTextColor`, `backgroundColor` (set the tokens) |
| 6.3 | Selected number styling | The selected circle is a `::before` pseudo-element, and the selected minute dot an `::after` on an inner span; no class prop for the selected state | `timeAnalogNumberSelectedClass` + `data-selected` (already present) documented as the hook | P3 | `timeAnalogNumberSelectedClass`; `data-selected` documented |
| 6.4 | Missing class props | View label, top area (bug 1.1), selected meridiem | `timeViewLabelClass`, `timePickerMeridiemBtnActiveClass` | P3 | `timeViewLabelClass`, `timePickerMeridiemBtnActiveClass` |
| 6.5 | Themes | `solid-ui` has no time picker rules; `ark-ui` and `shad-cn-ui` only touch the meridiem buttons | Add time picker rules to the themes once 6.1 exists (mostly token values) | P3 | Time picker rules in `solid-ui`, `ark-ui`, `shad-cn-ui` |
| 6.6 | Wrapper border | Only a top border (`rn-border-t`), unlike the date picker's full border | Same border as the date picker (with the tokens) | P3 | Not a gap: the date picker also has only a top border; the border colour and radius now use the tokens |

## 7. Events

| # | Gap | Today | Suggested API | Priority | Resolved |
| --- | --- | --- | --- | --- | --- |
| 7.1 | Change granularity | `onChange` fires on every value change, including each step while dragging the hand; there is no "committed" event | `onValueChange` / `onCommit` fired when the last allowed view is picked (or the popover closes) | P3 | `onCommit` |

## Suggested order

1. Bugs 1.1 to 1.4 (small, no API changes besides wiring the existing class prop).
2. 6.1 tokens and 2.1 clock size (unblocks theming; makes the time picker match a tokenised date picker).
3. 4.1 controlled open, 4.2 popover options (reuse what the date picker already has).
4. 5.2 keyboard, 5.1 translations, 3.1 `formatLabel`.
5. 2.2 24-hour clock, 2.3 steps, 2.4 min/max.
6. The remaining P2/P3 items (columns variant, inline export, manual input, date-time picker).

All new behaviour should be opt-in with defaults rendering exactly as today, as in the date picker audit.
