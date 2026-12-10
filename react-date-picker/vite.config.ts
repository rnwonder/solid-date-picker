import { defineConfig } from "vite";
import { resolve } from "path";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import terser from "@rollup/plugin-terser";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        timePicker: resolve(__dirname, "src/timePicker.ts"),
        rnPortal: resolve(__dirname, "src/rnPortal.ts"),
        monthSelector: resolve(__dirname, "src/monthSelector.ts"),
        dateMath: resolve(__dirname, "src/dateMath.ts"),
        calendarArea: resolve(__dirname, "src/calendarArea.ts"),
        popover: resolve(__dirname, "src/popover.ts"),
        yearSelector: resolve(__dirname, "src/yearSelector.ts"),
        calendar: resolve(__dirname, "src/calendar.ts"),
        utilities: resolve(__dirname, "src/utilities.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: [/^react(\/.*)?$/, /^react-dom(\/.*)?$/, "react/jsx-runtime"],
      output: {
        preserveModules: true,
        exports: "named",
      },
      plugins: [terser()],
    },
  },
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
      exclude: ["src/App.tsx", "src/index.tsx"],
    }),
  ],
  server: {
    port: 3102,
  },
  resolve: {
    mainFields: ["module", "main"],
    alias: {
      "@rnwonder/react-date-picker": resolve(__dirname, "src"),
    },
  },
});
