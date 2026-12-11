### Solid UI theme

Matches the [solid-ui date picker](https://www.solid-ui.com/docs/components/date-picker) (built on Ark UI), in light and dark mode (`.dark`, `[data-theme="dark"]` or `[data-kb-theme="dark"]`).

### Recommended usage

`monthYearSelectorMode="combined"` gives the same month/year behavior as solid-ui: the "June 2010" header button switches to a month grid, then a year grid, and prev/next step by a month, a year or a page of years. `monthYearGridColumns={4}`, `monthSelectorFormat="short"` and `yearGridCount={12}` give solid-ui's layout (4 columns of "Jan", 12-year pages that step by 10); without them the grids look like the separate selectors.

```jsx
import "@rnwonder/solid-date-picker/dist/style.css";
import "@rnwonder/solid-date-picker/themes/solid-ui";
import DatePicker from "@rnwonder/solid-date-picker";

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

### Same icons as solid-ui (optional)

```jsx
const PrevIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M15 6l-6 6l6 6" />
  </svg>
);
const NextIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 6l6 6l-6 6" />
  </svg>
);

<DatePicker prevIcon={<PrevIcon />} nextIcon={<NextIcon />} />
```

### Calendar button (optional)

solid-ui shows a calendar button next to the input. Use the built-in one, which the theme styles like solid-ui:

```jsx
<DatePicker showCalendarButton />
```

The theme never styles inputs (neither the default input nor your own `renderInput`), so your input keeps your design system's styles.

### Customising

Every color is a CSS variable (`--sui-background`, `--sui-primary`, `--sui-accent`, `--sui-border`, `--sui-ring`, `--sui-radius`, ...). Override them on `:root` and `.dark` to restyle the theme.
