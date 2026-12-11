// Builds dist/style.css: the Tailwind/daisyUI utilities the components use,
// without Tailwind Preflight or daisyUI's global base styles, so importing the
// stylesheet never restyles the host app.
//
//   1. src/styles/scoped-reset.css: the few Preflight resets the picker needs,
//      scoped to its own elements.
//   2. Tailwind (tailwind.config.js, preflight + daisyUI base off) over
//      src/index.css.
//   3. Tailwind's default `--tw-*` variables (used by transform, shadow, ring
//      and filter utilities) are scoped to elements with `rn-` classes instead
//      of `*`, with zero specificity.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";
import loadConfig from "tailwindcss/loadConfig.js";
import { createRequire } from "node:module";
import "./resolve-daisyui.cjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// tailwind.config.js is CommonJS in an ESM package: load it the way Tailwind does.
// Its require("daisyui") resolves from this package (see resolve-daisyui.cjs),
// so the build works without ../solid-date-picker's node_modules.
const solidRoot = join(root, "..", "solid-date-picker");
const baseConfig = loadConfig(join(solidRoot, "tailwind.config.js"));

const config = {
  ...baseConfig,
  plugins: [createRequire(import.meta.url)("daisyui")],
  content: [join(root, "src/**/*.{ts,tsx}")],
  corePlugins: { ...baseConfig.corePlugins, preflight: false },
  daisyui: { ...baseConfig.daisyui, base: false },
};

const LIBRARY_ELEMENTS = ':where([class*="rn-"])';

/** Re-scope Tailwind's global `*, ::before, ::after` / `::backdrop` variable defaults. */
const scopeTailwindDefaults = () => ({
  postcssPlugin: "scope-tailwind-defaults",
  Rule(rule) {
    if (rule.parent?.type !== "root") return;
    const selectors = rule.selectors.map((s) => s.trim());
    const isGlobal = selectors.every((s) =>
      ["*", "::before", "::after", "::backdrop"].includes(s),
    );
    const onlyVariables = rule.nodes.every(
      (node) => node.type === "decl" && node.prop.startsWith("--tw-"),
    );
    if (!isGlobal || !onlyVariables) return;
    if (selectors.includes("::backdrop")) {
      rule.remove();
      return;
    }
    rule.selectors = [
      LIBRARY_ELEMENTS,
      `${LIBRARY_ELEMENTS}::before`,
      `${LIBRARY_ELEMENTS}::after`,
    ];
  },
});
scopeTailwindDefaults.postcss = true;

/**
 * daisyUI still emits its light/dark theme variables (on [data-theme=...] and
 * :root) and keyframes for components the picker doesn't use. Drop them so the
 * stylesheet stays free of global rules and of keyframe names that could clash.
 */
const removeDaisyGlobals = () => ({
  postcssPlugin: "remove-daisy-globals",
  OnceExit(css) {
    css.walkRules((rule) => {
      const selector = rule.selector.replace(/\s+/g, "");
      const inMedia = rule.parent?.type === "atrule";
      if (
        /^\[data-theme=(light|dark)\]$/.test(selector) ||
        (inMedia && selector === ":root")
      ) {
        const parent = rule.parent;
        rule.remove();
        if (parent?.type === "atrule" && !parent.nodes.length) parent.remove();
      }
    });
    const used = new Set();
    css.walkDecls(/^animation(-name)?$/, (decl) => {
      decl.value.split(/[\s,]+/).forEach((token) => used.add(token));
    });
    css.walkAtRules("keyframes", (atRule) => {
      if (!used.has(atRule.params.trim())) atRule.remove();
    });
  },
});
removeDaisyGlobals.postcss = true;

/**
 * Zero the specificity of daisyUI's component rules (.rn-btn, .rn-divider) by
 * wrapping their selectors in :where(). Utilities already won every tie, so
 * the default look is unchanged, but themes can now override the button base
 * with plain selectors.
 */
const lowerDaisySpecificity = () => ({
  postcssPlugin: "lower-daisy-specificity",
  Rule(rule) {
    if (rule.parent?.type === "atrule" && rule.parent.name === "keyframes") return;
    if (!/\.rn-(btn|divider)\b/.test(rule.selector)) return;
    rule.selectors = rule.selectors.map((selector) => {
      const trimmed = selector.trim();
      if (trimmed.startsWith(":where(")) return trimmed;
      // Keep pseudo-elements outside :where() (they aren't allowed inside).
      const match = trimmed.match(/^(.*?)((?:::?(?:before|after))?)$/);
      return `:where(${match[1]})${match[2]}`;
    });
  },
});
lowerDaisySpecificity.postcss = true;

const input = join(solidRoot, "src", "index.css");
const result = await postcss([
  tailwindcss(config),
  autoprefixer,
  scopeTailwindDefaults,
  removeDaisyGlobals,
  lowerDaisySpecificity,
]).process(readFileSync(input, "utf8"), { from: input });

// Fail loudly if anything global slipped through.
const globalRules = [];
postcss.parse(result.css).walkRules((rule) => {
  if (rule.parent?.type === "root" && rule.selectors.some((s) => /^(\*|html|body|:root, \[data-theme\])/.test(s.trim()))) {
    if (rule.selector.trim() !== ":root") globalRules.push(rule.selector);
  }
});
if (globalRules.length) {
  throw new Error(`Global rules in style.css: ${globalRules.join(" | ")}`);
}

const reset = readFileSync(join(solidRoot, "src", "styles", "scoped-reset.css"), "utf8");
mkdirSync(join(root, "dist"), { recursive: true });
const output = `${reset}\n${result.css}`;
writeFileSync(join(root, "dist", "style.css"), output);
console.log(`dist/style.css (${output.length} bytes)`);
