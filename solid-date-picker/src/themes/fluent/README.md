### Fluent theme

Matches the Fluent UI 2 (Microsoft) calendar and time picker: 28px days, small radius, filled brand circle for today, light brand selection, elevation shadow instead of a border.

Styles the date picker and the time picker in light and dark mode (`.dark`, `[data-theme="dark"]` or `colorScheme="dark"`). It never styles inputs.

```jsx
import "@rnwonder/solid-date-picker/dist/style.css";
import "@rnwonder/solid-date-picker/themes/fluent";
import DatePicker from "@rnwonder/solid-date-picker";
import TimePicker from "@rnwonder/solid-date-picker/timePicker";

<DatePicker monthYearSelectorMode="combined" weekDaysType="single" noButtonAnimation />
<TimePicker variant="columns" />
```

### Customising

Every colour is a CSS variable, so you can rebrand the theme without touching its rules:

```css
:root {
  --fl-primary: #cfe4fa;
  --fl-on-primary: #242424;
  --fl-range: #ebf3fc;
}
.dark {
  --fl-primary: #0e4775;
}
```

Variables: `--fl-surface`, `--fl-text`, `--fl-muted`, `--fl-primary`, `--fl-on-primary`, `--fl-hover`, `--fl-on-hover`, `--fl-range`, `--fl-on-range`, `--fl-border`, `--fl-ring`, `--fl-weekend`, `--fl-today-bg`, `--fl-today-text`, `--fl-today-ring`, `--fl-face`, `--fl-meridiem`, `--fl-on-meridiem`, `--fl-trigger-bg`. Fluent also has `--fl-primary-strong` / `--fl-on-primary-strong` (the brand blue used by the clock hand and the selected column option).
