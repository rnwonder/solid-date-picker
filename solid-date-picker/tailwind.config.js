/** @type {import('tailwindcss').Config} */
module.exports = {
  corePlugins: {
    // preflight: false,
    // container: false,
  },
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  // Dark mode via a `.dark` or `[data-theme="dark"]` ancestor, or the picker's
  // `colorScheme` prop (data-rn-color-scheme on its root). colorScheme="light"
  // opts out inside a dark page. The :where() keeps specificity at (0,2,0).
  // (["class", selector] would only generate the custom selector in Tailwind 3.4;
  // [class~="dark"] instead of .dark so the rn- prefix isn't applied to it.)
  darkMode: [
    "variant",
    [
      '&:is([class~="dark"] *):where(:not([data-rn-color-scheme="light"], [data-rn-color-scheme="light"] *))',
      '&:is([data-theme="dark"] *):where(:not([data-rn-color-scheme="light"], [data-rn-color-scheme="light"] *))',
      '&:is([data-rn-color-scheme="dark"], [data-rn-color-scheme="dark"] *)',
    ],
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens (CSS variables defined in src/index.css). Defaults equal
        // the original colours; override the variables to restyle the picker.
        "tp-face": "var(--rn-tp-face)",
        "tp-hand": "var(--rn-tp-hand)",
        "tp-hand-text": "var(--rn-tp-hand-text)",
        "dp-surface": "var(--rn-dp-surface)",
        "dp-surface-raised": "var(--rn-dp-surface-raised)",
        "dp-text": "var(--rn-dp-text)",
        "dp-text-muted": "var(--rn-dp-text-muted)",
        "dp-primary": "var(--rn-dp-primary)",
        "dp-primary-text": "var(--rn-dp-primary-text)",
        "dp-range": "var(--rn-dp-range)",
        "dp-hover": "var(--rn-dp-hover, var(--date-picker-hover-color))",
        "dp-border": "var(--rn-dp-border)",
        "dp-today-border": "var(--rn-dp-today-border)",
        "dp-weekend": "var(--rn-dp-weekend)",
        primary: "#18181B",
        "primary-focus": "#e0e0e0",
        "eerie-black": "#1b1b1b",
        "dreamless-sleep": "#111111",
        "black-tie": "#474747",
        "dark-time": "#8f8f8f",
      },
      transformOrigin: {
        "center-bottom": "center bottom ",
      },
      height: {
        time: "20px",
        "time-2": "36px",
      },
      width: {
        time: "20px",
        "time-2": "36px",
      },
      lineHeight: {
        time: "20px",
      },
    },
    screens: {
      smallMobile: {
        max: "320px",
      },
      mobile: {
        max: "640px",
      },
      breakTwoCalendar: {
        max: "566px",
      },
      aboveBreakTwoCalendar: {
        min: "567px",
      },
      tablet: "640px",
      laptop: "1024px",
      desktop: "1280px",
    },
  },
  daisyui: {
    themes: false,
  },
  prefix: "rn-",

  plugins: [require("daisyui")],
};
