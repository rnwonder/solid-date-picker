import { defineConfig, type Plugin } from "vite";
import { resolve } from "path";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import terser from "@rollup/plugin-terser";

// Rollup drops module-level directives, so every module that renders gets
// "use client" back in the output (the date helpers and utilities do not).
const useClient = (): Plugin => ({
  name: "use-client",
  renderChunk(code, chunk) {
    if (/^(dateMath|utilities)\.js$/.test(chunk.fileName)) return null;
    if (!chunk.fileName.endsWith(".js")) return null;
    if (/(^|\/)(utils|hooks|interface|store)\//.test(chunk.fileName)) return null;
    if (/node_modules|simple-datejs/.test(chunk.fileName)) return null;
    return { code: `"use client";\n${code}`, map: null };
  },
});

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
      plugins: [terser(), useClient()],
    },
  },
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
      exclude: ["src/App.tsx", "src/main.tsx"],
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
