// Turns a Solid package Markdown file into the React package's version:
// - drops <!-- react-note --> ... <!-- /react-note --> (notes for Solid readers
//   about the React package);
// - drops <!-- solid-only --> ... <!-- /solid-only --> (Solid-only guidance);
// - unwraps <!-- react-only ... --> comments (the React replacements, hidden
//   when the Solid file renders), inline or spanning lines;
// - renames the package.
// Fails on an unclosed or stray marker so a typo never ships Solid guidance.
export const toReact = (source, label) => {
  const fail = (message) => {
    throw new Error(`${label}: ${message}`);
  };

  const body = source
    .replace(/\n?<!-- react-note -->[\s\S]*?<!-- \/react-note -->\n?/g, (block) => {
      if (block.split("<!-- react-note -->").length > 2) {
        fail(`nested or unclosed react-note block:\n${block.slice(0, 200)}`);
      }
      return "";
    })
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

  return body.replaceAll(
    "@rnwonder/solid-date-picker",
    "@rnwonder/react-date-picker",
  );
};
