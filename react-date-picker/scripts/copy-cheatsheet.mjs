// Builds CHEATSHEET.md for the React package from the Solid package's one:
// - drops <!-- react-note --> ... <!-- /react-note --> (notes for Solid readers
//   about the React package);
// - drops <!-- solid-only --> ... <!-- /solid-only --> (Solid-only guidance);
// - unwraps <!-- react-only ... --> comments (the React replacements, hidden
//   when the Solid file renders), inline or spanning lines;
// - renames the package and prepends a short note on the React differences.
// Fails on an unclosed or stray marker so a typo never ships Solid guidance.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(
  join(root, "..", "solid-date-picker", "CHEATSHEET.md"),
  "utf8",
);

const intro =
  "> React note: this package has the same API as `@rnwonder/solid-date-picker`, so everything below applies. The differences: DOM elements take `className` (not `class`), and `value` / `setValue` are controlled with plain values instead of accessors (a `useState` setter can be passed directly as `setValue`). For best performance and so typed input is not reset, keep props like `value`, `renderDay` and `renderNumber` stable (memoise them or define them outside the component) instead of recreating them inline on every render. With server rendering (e.g. Next.js), inline components such as `Calendar` render their `value` (month and selected days) on the server, while the default input of `DatePicker` and `TimePicker` is filled with the value's text on the client.\n\n";

const fail = (message) => {
  throw new Error(`copy-cheatsheet: ${message}`);
};

let body = source
  .replace(/\n?<!-- react-note -->[\s\S]*?<!-- \/react-note -->\n?/g, "")
  .replace(/<!-- solid-only -->[\s\S]*?<!-- \/solid-only -->\n?/g, (block) => {
    if (block.slice(1).includes("<!-- solid-only -->")) {
      fail(`nested or unclosed solid-only block:\n${block.slice(0, 200)}`);
    }
    return "";
  })
  .replace(/<!-- react-only[ \n]([\s\S]*?)[ \n]-->/g, (block, content) => {
    if (content.includes("<!--")) {
      fail(`unclosed react-only comment:\n${block.slice(0, 200)}`);
    }
    return content;
  });

const leftover = body.match(/<!-- \/?(react-note|solid-only|react-only)/);
if (leftover) {
  const line = body.slice(0, leftover.index).split("\n").length;
  fail(`unmatched "${leftover[0]}" marker (output line ${line})`);
}

body = body.replaceAll(
  "@rnwonder/solid-date-picker",
  "@rnwonder/react-date-picker",
);

writeFileSync(join(root, "CHEATSHEET.md"), intro + body);
