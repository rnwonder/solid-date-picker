### Kobalte theme

A plain, neutral look in the style of Kobalte / Radix primitives: slate greys, a thin border and a light shadow, sky-blue selection, bold today.

Styles the date picker and the time picker in light and dark mode (`.dark`, `[data-theme="dark"]` or `colorScheme="dark"`). It never styles inputs.

```jsx
import "@rnwonder/solid-date-picker/dist/style.css";
import "@rnwonder/solid-date-picker/themes/kobalte";
import DatePicker from "@rnwonder/solid-date-picker";
import TimePicker from "@rnwonder/solid-date-picker/timePicker";

<DatePicker monthYearSelectorMode="combined" noButtonAnimation />
<TimePicker variant="columns" />
```

### Customising

Every colour is a CSS variable, so you can rebrand the theme without touching its rules:

```css
:root {
  --kb-primary: #0284c7;
  --kb-on-primary: #ffffff;
  --kb-range: #e0f2fe;
}
.dark {
  --kb-primary: #38bdf8;
}
```

Variables: `--kb-surface`, `--kb-text`, `--kb-muted`, `--kb-primary`, `--kb-on-primary`, `--kb-hover`, `--kb-on-hover`, `--kb-range`, `--kb-on-range`, `--kb-border`, `--kb-ring`, `--kb-weekend`, `--kb-today-bg`, `--kb-today-text`, `--kb-today-ring`, `--kb-face`, `--kb-meridiem`, `--kb-on-meridiem`, `--kb-trigger-bg`.
