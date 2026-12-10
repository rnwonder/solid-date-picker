### Material 3 theme

Matches the Material Design 3 docked date picker and time picker (baseline purple scheme): tonal surface, 40px circular days, outlined today, secondary-container range.

Styles the date picker and the time picker in light and dark mode (`.dark`, `[data-theme="dark"]` or `colorScheme="dark"`). It never styles inputs.

```jsx
import "@rnwonder/solid-date-picker/dist/style.css";
import "@rnwonder/solid-date-picker/themes/material-3";
import DatePicker from "@rnwonder/solid-date-picker";
import TimePicker from "@rnwonder/solid-date-picker/timePicker";

<DatePicker monthYearSelectorMode="combined" weekDaysType="single" noButtonAnimation />
<TimePicker clockSize={256} />
```

### Customising

Every colour is a CSS variable, so you can rebrand the theme without touching its rules:

```css
:root {
  --m3-primary: #6750a4;
  --m3-on-primary: #ffffff;
  --m3-range: #e8def8;
}
.dark {
  --m3-primary: #d0bcff;
}
```

Variables: `--m3-surface`, `--m3-text`, `--m3-muted`, `--m3-primary`, `--m3-on-primary`, `--m3-hover`, `--m3-on-hover`, `--m3-range`, `--m3-on-range`, `--m3-border`, `--m3-ring`, `--m3-weekend`, `--m3-today-bg`, `--m3-today-text`, `--m3-today-ring`, `--m3-face`, `--m3-meridiem`, `--m3-on-meridiem`, `--m3-trigger-bg`.
