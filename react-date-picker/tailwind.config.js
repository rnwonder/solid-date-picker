// Dev demo only: the shipped stylesheet is built by scripts/build-styles.mjs
// from the Solid package's config with this package's sources as content.
require("./scripts/resolve-daisyui.cjs");
const base = require("../solid-date-picker/tailwind.config.js");

module.exports = {
  ...base,
  content: ["./src/**/*.{ts,tsx}"],
  plugins: [require("daisyui")],
};
