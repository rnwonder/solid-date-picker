### Mantine theme

Matches the Mantine (v7) DatePicker and TimeInput defaults: compact 36px days, 4px radius, blue primary, light-blue range, red weekends, dimmed outside days.

Styles the date picker and the time picker in light and dark mode (`.dark`, `[data-theme="dark"]` or `colorScheme="dark"`). It never styles inputs.

```jsx
import "@rnwonder/solid-date-picker/dist/style.css";
import "@rnwonder/solid-date-picker/themes/mantine";
import DatePicker from "@rnwonder/solid-date-picker";
import TimePicker from "@rnwonder/solid-date-picker/timePicker";

<DatePicker monthYearSelectorMode="combined" shouldHighlightWeekends noButtonAnimation />
<TimePicker variant="columns" />
```

### Customising

Every colour is a CSS variable, so you can rebrand the theme without touching its rules:

```css
:root {
  --mt-primary: #228be6;
  --mt-on-primary: #ffffff;
  --mt-range: #e7f5ff;
}
.dark {
  --mt-primary: #1971c2;
}
```

Variables: `--mt-surface`, `--mt-text`, `--mt-muted`, `--mt-primary`, `--mt-on-primary`, `--mt-hover`, `--mt-on-hover`, `--mt-range`, `--mt-on-range`, `--mt-border`, `--mt-ring`, `--mt-weekend`, `--mt-today-bg`, `--mt-today-text`, `--mt-today-ring`, `--mt-face`, `--mt-meridiem`, `--mt-on-meridiem`, `--mt-trigger-bg`.
