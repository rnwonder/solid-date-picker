// Builds README.md for the React package from the repository's root README
// (markers: see markers.mjs).
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { toReact } from "./markers.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "..", "README.md"), "utf8");

writeFileSync(join(root, "README.md"), toReact(source, "copy-readme"));
