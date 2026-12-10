import { defineConfig } from "vitest/config";
import { resolve } from "path";
import solidPlugin from "@solidjs/vite-plugin";

// SIMPLE_DATEJS=local runs the tests against ../simple-datejs/lib instead of
// the published package, to check unreleased date helper changes.
const dateLib = resolve(import.meta.dirname, "../simple-datejs/lib");
const useLocalDateLib = process.env.SIMPLE_DATEJS === "local";

export default defineConfig({
  plugins: [solidPlugin()],
  resolve: {
    // Solid's client build (the default "node" entry is the server renderer).
    conditions: ["development", "browser"],
    alias: useLocalDateLib
      ? [
          {
            find: /^@rnwonder\/simple-datejs\/(dateMath|utils|datePicker)$/,
            replacement: `${dateLib}/$1.ts`,
          },
          {
            find: /^@rnwonder\/simple-datejs$/,
            replacement: `${dateLib}/main.ts`,
          },
        ]
      : [],
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    server: {
      deps: {
        // Transform Solid so it resolves with the conditions above.
        inline: [/solid-js/, /@solidjs\//],
      },
    },
  },
});
