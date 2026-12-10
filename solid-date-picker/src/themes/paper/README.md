### Paper theme

A quiet, warm theme: off-white paper surface, charcoal text, a muted green accent, rounded-square days and a small dot under today. Pairs well with serif or humanist fonts.

Styles the date picker and the time picker in light and dark mode (`.dark`, `[data-theme="dark"]` or `colorScheme="dark"`). It never styles inputs.

```jsx
import "@rnwonder/solid-date-picker/dist/style.css";
import "@rnwonder/solid-date-picker/themes/paper";
import DatePicker from "@rnwonder/solid-date-picker";
import TimePicker from "@rnwonder/solid-date-picker/timePicker";

<DatePicker monthYearSelectorMode="combined" noButtonAnimation />
<TimePicker />
```

### Customising

Every colour is a CSS variable, so you can rebrand the theme without touching its rules:

```css
:root {
  --pp-primary: #2f5d50;
  --pp-on-primary: #ffffff;
  --pp-range: #e5ece9;
}
.dark {
  --pp-primary: #8fbcaa;
}
```

Variables: `--pp-surface`, `--pp-text`, `--pp-muted`, `--pp-primary`, `--pp-on-primary`, `--pp-hover`, `--pp-on-hover`, `--pp-range`, `--pp-on-range`, `--pp-border`, `--pp-ring`, `--pp-weekend`, `--pp-today-bg`, `--pp-today-text`, `--pp-today-ring`, `--pp-face`, `--pp-meridiem`, `--pp-on-meridiem`, `--pp-trigger-bg`.
