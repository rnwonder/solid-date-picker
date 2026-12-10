// Minifies every theme in src/themes/<name>/<name>.css into themes/<name>.css
// (the files published under "@rnwonder/react-date-picker/themes/<name>").
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "..", "solid-date-picker", "src", "themes");
const outDir = join(root, "themes");
mkdirSync(outDir, { recursive: true });

for (const name of readdirSync(srcDir)) {
  const file = join(srcDir, name, `${name}.css`);
  if (!existsSync(file)) continue;
  const { code } = transform({
    filename: file,
    code: readFileSync(file),
    minify: true,
  });
  writeFileSync(join(outDir, `${name}.css`), code);
  console.log(`themes/${name}.css (${code.length} bytes)`);
}

// Types for the side-effect theme imports (`import ".../themes/<name>"`), so
// TypeScript's side-effect import checking finds a declaration.
writeFileSync(
  join(outDir, "theme.d.ts"),
  "// Theme stylesheet: import it for its side effect only.\nexport {};\n",
);
console.log("themes/theme.d.ts");
