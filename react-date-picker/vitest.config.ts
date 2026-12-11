import { defineConfig } from "vitest/config";
import { resolve } from "path";
import react from "@vitejs/plugin-react";

// SIMPLE_DATEJS=local runs the tests against ../simple-datejs/lib instead of
// the published package, to check unreleased date helper changes.
const dateLib = resolve(import.meta.dirname, "../simple-datejs/lib");
const useLocalDateLib = process.env.SIMPLE_DATEJS === "local";

export default defineConfig({
  plugins: [react()],
  resolve: {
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
  },
});
