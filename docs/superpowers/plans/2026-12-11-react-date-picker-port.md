# React date picker 1.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `react-date-picker/` to this repo, a React port of `@rnwonder/solid-date-picker` 2.0.3 with the same API, DOM, themes and tests, published as `@rnwonder/react-date-picker` 1.0.0.

**Architecture:** Port the Solid source file by file into the same folder layout. DOM parity is enforced by fixtures: the Solid package renders a set of HTML fixtures, and the React tests render the same props and compare normalised HTML. Themes, the Tailwind config, the design tokens and the scoped reset have one source in `solid-date-picker/`, which the React build reads. Transient grid state (hover, focus) lives in a small external store, read per cell with `useSyncExternalStore`.

**Tech Stack:** React 18/19, TypeScript, Vite (lib mode), Vitest + jsdom, Tailwind 3 (prefix `rn-`), lightningcss, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-11-react-date-picker-port-design.md`

## Global Constraints

- Package: `react-date-picker/` at the repo root, own `package.json` and `pnpm-lock.yaml`, name `@rnwonder/react-date-picker`, version `1.0.0`.
- Peer deps `react` and `react-dom` `>=18.0.0`; dependency `@rnwonder/simple-datejs` `^2.0.1`; `react/jsx-runtime`, `react`, `react-dom` external in the build.
- Entry points identical to Solid 2.0.3: `.`, `./timePicker`, `./rnPortal`, `./monthSelector`, `./dateMath`, `./calendarArea`, `./popover`, `./yearSelector`, `./calendar`, `./utilities`, `./dist/style.css`, `./themes/{ark-ui,shad-cn-ui,solid-ui,material-3,mantine,kobalte,fluent,paper}`.
- Component, prop, type and file names match Solid's. Accessors in the public API become plain values, `Setter<T>` becomes `(value: T) => void`, `ref` is a React ref. `class` on DOM elements becomes `className`; component props keep their Solid names.
- Same DOM as Solid: elements, semantic classes, `data-*` / `aria-*` names and values. Every boolean `data-*` / `aria-*` goes through `boolAttr()`.
- `dist/style.css`: no Preflight, no daisyUI base, scoped reset, never styles anything outside the picker.
- No console warnings or errors in tests (the helpers fail the test), in the dev demo or in Next.js.
- Every rendering entry file starts with `"use client"`, and the build keeps it.
- Never touch `solid-date-picker/src` or the docs repo. Outside `react-date-picker/`, this plan only adds `solid-date-picker/tests/dom-fixtures.test.tsx` (Task 1), the CI job, and the README / CLAUDE.md / CHEATSHEET notes (Task 7). No em dashes in user-facing text. No Claude attribution in commits.
- Commands run from `react-date-picker/`. If `pnpm` fails with a corepack error, prefix with `PATH="$HOME/Library/pnpm:$PATH"`.

## Review Focus

1. **Controlled value echo loops.** A parent passing `value` from `useState` and `setValue={setState}`: the picker normalises (fills `label` and ISO strings) and must report once, not loop. Covered by `value.test.tsx` "normalises a value set from code once".
2. **React 18 StrictMode double effects.** Mount effects run twice in development; outside-click listeners and the transient store must not double-register or leak. Covered by mounting every component under `<StrictMode>` in the test helpers.
3. **Next.js server render.** Rendering on the server must not touch `window` / `document` at module or render time. Covered by Task 7's `renderToString` test of every entry point.
4. **Two pickers on one page.** The transient store and ids must be per picker, not module globals. Covered by `perf.test.tsx` "two calendars keep separate hover state".
5. **Timezones.** Date maths come from `simple-datejs`; the port must not add `new Date()` arithmetic. Covered by running the suite with `TZ=Pacific/Kiritimati` and `TZ=America/Los_Angeles` in CI (Task 7).

---

### Task 1: Scaffold, shared styles, test helpers, utils and types

**Files:**
- Create: `react-date-picker/package.json`, `tsconfig.json`, `tests/tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/index.tsx` (dev entry), `src/App.tsx` (dev demo, empty shell)
- Create: `react-date-picker/scripts/build-styles.mjs`, `scripts/build-themes.mjs`
- Create: `react-date-picker/src/utils/{class,general,index,portal,time,translations}.ts`, `src/interface/general.ts`, `src/hooks/useDaysArray.ts`
- Create: `react-date-picker/tests/helpers.tsx`, `tests/helpers.test.tsx`
- Create: `solid-date-picker/tests/dom-fixtures.test.tsx` (writes fixtures), `react-date-picker/tests/fixtures/` (generated, committed), `react-date-picker/tests/parity.ts`
- Modify: `.github/workflows/ci.yml` (add a `react-date-picker` job: install, `pnpm test`, `pnpm run build`)

**Interfaces:**
- Produces: utils with the same exports as Solid (`cn`, `boolAttr`, `shallowEqual`, `convertFormattedNumberBackToNumber`, `getMonthNames`, `formatMonthYearLabel`, `formatFullDate`, `addMonths`, `getISOWeekNumber`, `to24Hour`, `from24Hour`, `buildTimeLabel`, `defaultParseTime`, `isTimeDisabled`, `TimeConstraints`, `defaultTranslations`, `resolveTranslations`, `defaultTimeTranslations`, `resolveTimeTranslations`, `isEventInside`, `utils`). Solid's `clickOutsideSJ` / `clickOutsideRef` become `useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: (e: Event) => void, enabled: boolean): void` (pointerdown with `isEventInside`, registered on the next macrotask, removed on cleanup).
- Produces: `interface/general.ts` identical to Solid's except render-prop argument types: every `Accessor<T>` field becomes `T`, every `Setter<T>` becomes `(value: T) => void`.
- Produces: `useDaysArray(opts: { month: number; year: number; weekStartDay?: number; locale: Locale; fixedWeeks?: boolean }): MonthDaysObject<string>[][]` (memoised on its inputs).
- Produces test helpers with Solid's names and meaning: `mount(ui: React.ReactElement): HTMLElement` (renders inside `<StrictMode>` with `act`), `settle()`, `waitFor`, `$`, `input`, `calendar`, `openCalendar`, `closed`, `day`, `header`, `selectedDays`, `nextMonth`, `prevMonth`, `press`. Any `console.warn` / `console.error` during a test fails it.
- Produces `expectSameDom(fixtureName: string, container: HTMLElement): void` in `tests/parity.ts`: normalises both sides (sort attributes, drop `id` / `for` / `aria-controls` / `aria-labelledby` values, collapse whitespace, drop comments) and compares.

- [ ] **Step 1: Write the failing tests** in `tests/helpers.test.tsx`:

```tsx
test("a console warning fails the test", ...)   // helper's afterEach check sees ["boom"] when console.warn("boom") ran (assert via the exported warnings buffer, then clear it)
test("mount renders under StrictMode", ...)     // a component that counts mounts in development sees 2 effect runs
test("boolAttr gives string values", () => {
  expect(boolAttr(true)).toBe("true");
  expect(boolAttr(false)).toBe("false");
});
test("useDaysArray matches the Solid grid", ...) // month 0, year 2026, weekStartDay 1: 5 rows, first cell { value: "29", month: "prev" }; fixedWeeks: true gives 6 rows
```

- [ ] **Step 2: Run them to see them fail**

Run: `pnpm install && pnpm test -- tests/helpers.test.tsx`
Expected: FAIL (modules not found).

- [ ] **Step 3: Implement** the scaffold, utils, interface, `useDaysArray` and helpers. `build-styles.mjs` is Solid's script with: Tailwind config loaded from `../solid-date-picker/tailwind.config.js` with `content` replaced by `react-date-picker/src/**/*.{ts,tsx}`, input `../solid-date-picker/src/index.css`, reset `../solid-date-picker/src/styles/scoped-reset.css`. `build-themes.mjs` reads `../solid-date-picker/src/themes`. `vitest.config.ts` keeps Solid's `SIMPLE_DATEJS=local` alias.

- [ ] **Step 4: Add the fixture generator** `solid-date-picker/tests/dom-fixtures.test.tsx`: with `vi.setSystemTime(new Date(2026, 11, 10, 9, 0))`, render each fixture below and, when `WRITE_FIXTURES=1`, write `container.innerHTML` to `../react-date-picker/tests/fixtures/<name>.html`; otherwise only assert the render has no warnings. Fixtures (name: props):
  - `calendar-default`: `<Calendar />`
  - `calendar-range-2m-weeks`: `<Calendar type="range" numberOfMonths={2} showWeekNumbers fixedWeeks />`
  - `calendar-combined`: `<Calendar monthYearSelectorMode="combined" />`
  - `calendar-combined-month-view`: same, after clicking `.date-picker-view-trigger`
  - `calendar-month-selector-open`: `<Calendar />` after clicking `button[aria-label="Select a month"]`
  - `datepicker-closed`: `<DatePickerGroup inputProps={{ id: "p" }} />`
  - `datepicker-open`: same after opening (fixture is `document.body.innerHTML`)
  - `timeclock-analog`: `<TimeClock />`
  - `timeclock-columns`: `<TimeClock variant="columns" />`
  - `month-selector`: `<MonthSelector />`; `year-selector`: `<YearSelector />`

- [ ] **Step 5: Generate fixtures and run the tests**

Run: `(cd ../solid-date-picker && WRITE_FIXTURES=1 npx vitest run tests/dom-fixtures.test.tsx) && pnpm test -- tests/helpers.test.tsx && pnpm run build:styles && pnpm run build:themes`
Expected: fixtures written (11 files); helpers tests PASS; `dist/style.css` and `themes/*.css` (8) exist.

- [ ] **Step 6: Commit**

```bash
git add react-date-picker solid-date-picker/tests/dom-fixtures.test.tsx .github/workflows/ci.yml
git commit -m "Add react-date-picker scaffold, shared style build and test helpers"
```

---

### Task 2: Day grid and transient store

**Files:**
- Create: `src/components/{Button,PrevIcon,NextIcon,WeekDays,DatePickerWeek,DatePickerDay,CalendarDays}/index.tsx`, `src/store/gridStore.ts`
- Test: `tests/grid.test.tsx`

**Interfaces:**
- Consumes: Task 1 utils, `useDaysArray`, interface types.
- Produces: `createGridStore(): GridStore` with `GridStore = { getHover(): HoverRangeValue; setHover(v: HoverRangeValue): void; getFocus(): string | undefined; setFocus(iso: string | undefined): void; subscribe(fn: () => void): () => void }`; `useGridSelector<T>(store: GridStore, select: (s: GridStore) => T): T` (via `useSyncExternalStore`). One store per DatePicker instance, created with `useState(createGridStore)`.
- Produces: `DatePickerDayView` (plain component) and `DatePickerDay = React.memo(DatePickerDayView)` with primitive props only (no inline objects or new functions per render); the view reads hover/focus for its own `isoDate` through `useGridSelector`.
- Produces `tests/renderCounter.tsx`: `dayRenders: Map<string, number>`, `resetDayRenders(): void`, and `mockDayRenders(actual)` for use in `vi.mock("../src/components/DatePickerDay", async (importOriginal) => mockDayRenders(await importOriginal()))`. The mock replaces `DatePickerDay` with `React.memo` of a wrapper that renders `<Profiler id={isoDate} onRender={...}><DatePickerDayView {...props} /></Profiler>`, so every commit of a cell (prop change or store update) increments `dayRenders.get(isoDate)`. No test-only code in `src/`.
- Produces: `CalendarDays` with the same props as Solid's minus accessors (`month: number`, `year: number`, `hoverRangeValue` removed in favour of `store: GridStore`).

- [ ] **Step 1: Write the failing tests** in `tests/grid.test.tsx`:

```tsx
test("hovering the next day re-renders only cells whose hover state changed", ...)
// with mockDayRenders; range mode, start selected on Dec 3; hover Dec 10, resetDayRenders(), hover Dec 11:
// the set of keys in dayRenders is a subset of ["2026-12-10", "2026-12-11"]
test("week rows render the Solid DOM", ...)  // expectSameDom("calendar-default", ...) on the days area subtree
test("weekend and today attributes", ...)     // Dec 10 2026 has data-day-number-current-day="true"; Sat/Sun have data-day-number-is-weekend="true"
```

- [ ] **Step 2: Run to see them fail**

Run: `pnpm test -- tests/grid.test.tsx`
Expected: FAIL (components not found).

- [ ] **Step 3: Implement** the components by porting the Solid files line by line (classes, attributes and handlers unchanged), and `gridStore.ts`. Hover handlers on the grid call `store.setHover`; nothing else re-renders on hover.

- [ ] **Step 4: Run the tests**

Run: `pnpm test -- tests/grid.test.tsx`
Expected: PASS, no warnings.

- [ ] **Step 5: Commit**: `git commit -m "Port the day grid with a per-picker hover and focus store"`

---

### Task 3: Calendar (top area, selectors, combined views)

**Files:**
- Create: `src/components/{DatePickerTop,DatePickerMonthAndYearSelector,Selector,SelectorOptionButton,SelectorTriggerButton,SelectorTwo,SelectorTwoArea,SelectorTwoTop,SelectorTwoYearOptions,MonthYearViewGrid,MonthSelector,YearSelector,CalendarArea,DatePicker}/index.tsx`, `src/components/{CalendarExport,MonthSelectorExport,YearSelectorExport}.tsx`
- Test: port `tests/selector-size.test.tsx`; create `tests/calendar-parity.test.tsx`, `tests/perf.test.tsx` (uses `mockDayRenders` from Task 2)

**Interfaces:**
- Consumes: Task 2 `CalendarDays`, `createGridStore`.
- Produces: `DatePicker` (the calendar body) with Solid's props; `CalendarExport`, `MonthSelectorExport`, `YearSelectorExport` default exports with Solid's props (React value/setter mapping).

- [ ] **Step 1: Write the failing tests**:
  - `selector-size.test.tsx`: Solid's three tests, unchanged except `mount(<Calendar />)`.
  - `calendar-parity.test.tsx`: one test per fixture `calendar-default`, `calendar-range-2m-weeks`, `calendar-combined`, `calendar-combined-month-view`, `calendar-month-selector-open`, `month-selector`, `year-selector`, each `expectSameDom(name, container)` after the same clicks and with `vi.setSystemTime(new Date(2026, 11, 10, 9, 0))`.
  - `perf.test.tsx`:
    - `"arrow key re-renders at most the two cells whose focus changed"` (with `mockDayRenders`; focus Dec 10, `resetDayRenders()`, press ArrowRight: keys of `dayRenders` are a subset of `["2026-12-10", "2026-12-11"]`)
    - `"two calendars keep separate hover state"` (hover in the first calendar leaves every cell of the second without `data-day-number-area-range-between="true"`)

- [ ] **Step 2: Run to see them fail**: `pnpm test -- tests/selector-size.test.tsx tests/calendar-parity.test.tsx tests/perf.test.tsx` → FAIL.

- [ ] **Step 3: Implement** by porting each Solid file. Solid `createEffect(compute, apply)` becomes `useEffect` keyed on the compute's inputs (`useLayoutEffect` where Solid measures or focuses). Derived values are computed during render (`useMemo` only where the computation is heavy, e.g. the month matrix and year pages).

- [ ] **Step 4: Run**: same command → PASS, no warnings.

- [ ] **Step 5: Commit**: `git commit -m "Port the calendar, top area and month/year selectors"`

---

### Task 4: Popover, portal and DatePicker input

**Files:**
- Create: `src/components/{Popover,CustomPortal,DatePickerGroup}/index.tsx`, `src/components/DatePickerGroupExport.tsx`
- Test: port `tests/{value,manual-input,month,min-view,popover,selector}.test.tsx` and the date tests of `tests/keyboard.test.tsx` (time tests come in Task 5)
- Test: `tests/datepicker-parity.test.tsx`

**Interfaces:**
- Consumes: Task 3 `DatePicker`, Task 1 `useClickOutside`.
- Produces: `DatePickerGroup` with Solid's props; `value?: PickerValue`, `setValue?: (v: PickerValue) => void`, `open?: boolean`, `setOpen?: (v: boolean) => void`, `portalRef?: HTMLElement`, `setPortalRef?: (el: HTMLElement | undefined) => void`, `inputLabel?: string`; uncontrolled when `value` / `open` are omitted.

- [ ] **Step 1: Write the failing tests**: port each Solid test file with the same test names and assertions; JSX becomes `mount(<DatePickerGroup ... />)`, and controlled cases use a wrapper component with `useState`. Add to `value.test.tsx`:

```tsx
test("normalises a value set from code once", ...)
// wrapper passes value={{ label: "", value: { selectedDateObject: { year: 2020, month: 0, day: 15 } } }} and setValue spy
// after settle: spy called exactly once with label filled and selected ISO string set; input shows the label
```

  `datepicker-parity.test.tsx`: `expectSameDom("datepicker-closed")` and, after `openCalendar("p")`, `expectSameDom("datepicker-open", document.body)`.

- [ ] **Step 2: Run to see them fail**: `pnpm test` → the new files FAIL.

- [ ] **Step 3: Implement** by porting. Outside click and Escape behave as in Solid (`isEventInside` via `composedPath`, listeners on the next macrotask). The popover portal renders into `document.body` with `createPortal`.

- [ ] **Step 4: Run**: `pnpm test && SIMPLE_DATEJS=local pnpm test` → PASS (local run also passes the `runIf(local)` selector tests).

- [ ] **Step 5: Commit**: `git commit -m "Port the date picker input, popover and portal"`

---

### Task 5: Time picker

**Files:**
- Create: `src/components/{TimeNumber,TimeAnalog,TimeAnalogBottom,TimeAnalogGroupTop,TimeAnalogGroup,TimeColumns,TimeClock,TimeAnalogPicker}/index.tsx`, `src/components/TimePicker.ts`
- Test: port `tests/time-limits.test.tsx`, the time tests of `tests/keyboard.test.tsx`, `tests/spread-props.test.tsx`; create `tests/time-parity.test.tsx`

**Interfaces:**
- Consumes: Task 4 `Popover`, `CustomPortal`; Task 1 time utils.
- Produces: `TimeClock` (`value?: TimeValue`, `setValue?: (v: TimeValue) => void`, `variant?: "analog" | "columns"`), `TimeAnalogPicker` (`TimePicker`) with the same mapping as `DatePickerGroup`; `TimeNumber` and column options as `React.memo`.

- [ ] **Step 1: Write the failing tests**: ported files keep Solid's names. `spread-props.test.tsx` keeps its purpose in React terms: props spread from an object (`<Calendar {...options} />`) render with no warnings. `time-parity.test.tsx`: `expectSameDom("timeclock-analog")`, `expectSameDom("timeclock-columns")`.

- [ ] **Step 2: Run to see them fail**: `pnpm test` → FAIL in the new files.

- [ ] **Step 3: Implement** by porting.

- [ ] **Step 4: Run**: `pnpm test` → every ported test PASS (Solid's count: 66 + 3 local-only, plus the React-only tests), no warnings.

- [ ] **Step 5: Commit**: `git commit -m "Port the time picker"`

---

### Task 6: Entry points, build and package

**Files:**
- Create: `src/{index,timePicker,rnPortal,monthSelector,dateMath,calendarArea,popover,yearSelector,calendar,utilities}.ts`
- Modify: `vite.config.ts` (lib entries as Solid; externals `react`, `react-dom`, `react/jsx-runtime`; keep `"use client"` banners), `package.json` (`exports`, `typesVersions`, `files`, `build` script: lib + styles + themes + README + CHEATSHEET copy)
- Create: `scripts/copy-cheatsheet.mjs`
- Test: `tests/entries.test.tsx`, `tests/ssr.test.tsx`

**Interfaces:**
- Produces the published layout: `dist/*.js` + `.d.ts`, `dist/style.css`, `themes/*.css`, `themes/theme.d.ts`, `CHEATSHEET.md`, `README.md`.

- [ ] **Step 1: Write the failing tests**:
  - `entries.test.tsx`: `"every entry point exports what Solid's does"`: dynamic-import each `src/<entry>.ts`; default and named export names equal a list taken from Solid's entry files (e.g. `timePicker`: default + `TimeClock`).
  - `ssr.test.tsx` (`// @vitest-environment node`): `"every component renders on the server"`: `renderToString` of `DatePicker`, `Calendar`, `TimePicker`, `TimeClock`, `MonthSelector`, `YearSelector` returns a non-empty string without throwing.

- [ ] **Step 2: Run to see them fail**: `pnpm test -- tests/entries.test.tsx tests/ssr.test.tsx` → FAIL.

- [ ] **Step 3: Implement** the entries, build config and `copy-cheatsheet.mjs` (copies `../solid-date-picker/CHEATSHEET.md`, replacing `@rnwonder/solid-date-picker` with `@rnwonder/react-date-picker` and prepending one paragraph: same API as the Solid package; `className` on DOM; controlled `value` / `setValue` with plain values).

- [ ] **Step 4: Verify**

Run: `pnpm test && npx tsc --noEmit -p . && npx tsc --noEmit -p tests && pnpm run build && head -c 20 dist/index.js && npm pack --dry-run`
Expected: tests PASS; tsc clean; `dist/index.js` starts with `"use client"`; pack lists `dist/`, `themes/` (8 css + d.ts), `CHEATSHEET.md`, `README.md`, version `1.0.0`.

- [ ] **Step 5: Commit**: `git commit -m "Add React entry points and the package build"`

---

### Task 7: Docs, CI timezones, dev demo and real-app checks

**Files:**
- Modify: `README.md` (repo root): React section (install, `import DatePicker from "@rnwonder/react-date-picker"`, the two CSS imports, link to the cheatsheet); `CLAUDE.md` (repository layout and the prop checklist mention `react-date-picker/`: a prop change lands in both packages)
- Modify: `.github/workflows/ci.yml` (React job: a matrix over React 18 and 19, installing `react@18 react-dom@18 @types/react@18 @types/react-dom@18` with `pnpm add -D` for the 18 leg, then the suite under `TZ=America/Los_Angeles` and `TZ=Pacific/Kiritimati`)
- Modify: `solid-date-picker/CHEATSHEET.md`: one paragraph near the top: the React package (`@rnwonder/react-date-picker` 1.x) has the same API; differences are `className` on DOM elements and controlled `value` / `setValue` with plain values instead of accessors
- Modify: `react-date-picker/src/App.tsx` (demo mirroring Solid's `src/App.tsx`)
- In `~/Documents/GitHub/solid-date-picker-playground`: add `react-vite-app` (Vite + React 19) and `next-app` (Next.js App Router), each installing the packed tarball, rendering DatePicker (single, range), Calendar, TimePicker (both variants) with the Paper theme; update the playground README.

- [ ] **Step 1: CI matrix**: add it; run locally `TZ=Pacific/Kiritimati pnpm test && TZ=America/Los_Angeles pnpm test` → PASS; then `pnpm add -D react@18 react-dom@18 @types/react@18 @types/react-dom@18 && pnpm test && npx tsc --noEmit -p .` → PASS, then `git checkout package.json pnpm-lock.yaml && pnpm install` to return to 19.
- [ ] **Step 2: Dev demo**: `npx vite --port 3102`, open it, exercise hover across a range, arrow keys, month/year selectors (both modes), time picker (both variants), dark mode; console has no warnings.
- [ ] **Step 3: Real apps**: `pnpm pack --pack-destination ../../solid-date-picker-playground`, install in both apps, run each (`pnpm exec vite --port 3203`, `pnpm exec next dev -p 3204`), check the same interactions; Next.js console and server log have no errors or hydration warnings; Paper and Ark UI themes look like the Solid playground.
- [ ] **Step 4: Commit** (this repo): `git commit -m "Document the React package and run its tests in several timezones"`; commit the playground repo separately.

## After the plan (needs the user's go-ahead, not part of execution)

- User publishes 1.0.0; then tag `react-v1.0.0`.
- Old `rnwonder/react-date-picker` repo: README pointing here, then archive.
- `npm deprecate "@rnwonder/react-date-picker@<1.0.0" "Use 1.x: https://github.com/rnwonder/solid-date-picker"`.
