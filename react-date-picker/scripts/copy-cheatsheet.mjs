// Builds CHEATSHEET.md for the React package from the Solid package's one:
// renames the package, drops <!-- react-note --> blocks (Solid-only notes) and
// prepends a short note on the React differences.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(
  join(root, "..", "solid-date-picker", "CHEATSHEET.md"),
  "utf8",
);

const intro =
  "> React note: this package has the same API as `@rnwonder/solid-date-picker`, so everything below applies. The differences: DOM elements take `className` (not `class`), and `value` / `setValue` are controlled with plain values instead of accessors (a `useState` setter can be passed directly as `setValue`). For best performance and so typed input is not reset, keep props like `value`, `renderDay` and `renderNumber` stable (memoise them or define them outside the component) instead of recreating them inline on every render.\n\n";

const body = source
  .replace(/<!-- react-note -->[\s\S]*?<!-- \/react-note -->\n?/g, "")
  .replaceAll("@rnwonder/solid-date-picker", "@rnwonder/react-date-picker");

writeFileSync(join(root, "CHEATSHEET.md"), intro + body);
