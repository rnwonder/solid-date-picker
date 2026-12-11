# React date picker 1.0: port of the Solid 2 picker

## Intent

`@rnwonder/react-date-picker` (0.2.0, separate repo) is roughly at Solid 1.x
level and has drifted from it. React users should get the same picker as
Solid users: the same features, look, keyboard behaviour and responsiveness,
documented once. The React package moves into this repo next to the Solid
one, and the old `rnwonder/react-date-picker` repo is retired.

## Goals

- `react-date-picker/` in this repo publishes `@rnwonder/react-date-picker`
  **1.0.0** with the **same public API as `@rnwonder/solid-date-picker` 2.0.3**:
  the same components, entry points (`.`, `./timePicker`, `./calendar`,
  `./monthSelector`, `./yearSelector`, `./calendarArea`, `./popover`,
  `./rnPortal`, `./dateMath`, `./utilities`, `./dist/style.css`,
  `./themes/<name>`), prop names, types, defaults and events.
- **Same DOM**: same elements, semantic classes, `data-*` / `aria-*`
  attributes and values (`"true"` / `"false"` strings). This is what lets
  every theme, `dist/style.css` and CHEATSHEET apply unchanged.
- All eight themes work, light and dark (`.dark`, `[data-theme="dark"]`,
  `colorScheme`).
- `dist/style.css` follows the same rules as Solid's: no Preflight, scoped
  reset, never styles anything outside the picker.
- **Responsiveness on par with Solid**: user interactions update only the
  parts of the picker whose output changes (see Performance).
- Works in plain React (Vite) and in Next.js App Router (client components,
  no errors during server rendering).
- The Solid test suite is ported and passes against the React package.

## Non-goals

- No shared framework-free core: the Solid package is not restructured.
- No new features beyond Solid 2.0.3. Anything found missing in Solid during
  the port is noted, not added to React only.
- No React docs site in this project (the docs site stays Solid-focused; a
  React section is a follow-up).
- No backwards compatibility with react-date-picker 0.x props.

## Anti-goals (failure even if it "works")

- Themes or CHEATSHEET needing React-specific variants.
- Hovering across days or moving with the arrow keys re-rendering the whole
  month grid.
- Console warnings in development (React key warnings, act warnings in
  tests, hydration warnings in Next.js).

## Constraints

- Peer deps: `react` and `react-dom` `>=18.0.0`; tested on 18 and 19.
- Depends on the published `@rnwonder/simple-datejs` (`^2.0.1`), like Solid.
- Every author-facing rule in the repo CLAUDE.md applies (no em dashes, no
  Claude attribution, themes never style inputs).
- Package manager pnpm, own `package.json` and lockfile per package (as
  `simple-datejs/` and `solid-date-picker/` are today), plus a CI job.

## Approaches considered

1. **Port the Solid 2 source to React, file by file.** Chosen. Identical DOM
   means themes, styles and the cheatsheet carry over; parity afterwards is a
   per-file diff. Biggest one-time effort (~8.4k lines).
2. Upgrade the existing React 0.x code feature by feature. Rejected: its
   structure has drifted from Solid, so every feature is a translation and
   performance is hard to retrofit.
3. Extract a framework-free core used by both. Rejected: restructures the
   just-stabilised Solid 2 package for a different goal.

Location: inside this repo (chosen) rather than the old repo, so both
packages share themes, the style build, tests and `simple-datejs`.

## Decided parts of the how

- **Layout**: `react-date-picker/` at the repo root, mirroring
  `solid-date-picker/` (`src/components/<Name>/index.tsx`, `src/interface`,
  `src/utils`, `tests/`, `scripts/`). Component and file names match Solid's
  so a component can be compared side by side.
- **Single source for shared assets** (no copies to keep in sync):
  - themes: built from `solid-date-picker/src/themes/*` into
    `react-date-picker/themes/` by the React build;
  - `scoped-reset.css` and the Tailwind config (prefix `rn-`, colours,
    custom `dark` variant) are reused from `solid-date-picker/`; the React
    style build scans React's own sources;
  - the theme `README.md`s and CHEATSHEET stay in `solid-date-picker/`;
    the React package ships a copy of CHEATSHEET made at build time, with
    the import lines switched to the React package name.
- **Solid to React mapping** (applies throughout):
  - `createSignal` / `createMemo` to `useState` / `useMemo`; derived values
    computed during render, never copied into state with an effect;
  - `createEffect(compute, apply)` to `useEffect` / `useLayoutEffect` (layout
    effect where Solid measures or moves focus before paint);
  - `onSettled` to a mount effect; outside-click and portal logic keep the
    `composedPath` check and "register on the next macrotask" rule;
  - Solid's accessor / setter props keep their **names** and become React's
    controlled pattern. The full list in 2.0.3: `value` / `setValue`,
    `open` / `setOpen`, `portalRef` / `setPortalRef` (DatePicker and
    TimePicker), `value` / `setValue` (TimeClock), `inputLabel`, `month`,
    `year`, `ref`. Each `Accessor<T>` becomes a plain `T`; each `Setter<T>`
    becomes `(value: T) => void` (so a `useState` setter can be passed
    directly); `ref` becomes a React ref. Omitting the value makes the
    component uncontrolled, as in Solid;
  - "setting the value from your code" behaves as in Solid: when a new
    controlled `value` arrives, the picker fills in `label` and the ISO
    strings and reports the completed value once through `setValue` (not on
    every render), and an open calendar jumps to the new date;
  - `class` becomes `className` on DOM elements only; component props keep
    Solid's names (they are already `...Class` strings, not `class`);
  - `boolAttr()` stays for every boolean `data-*` / `aria-*`.
- **Performance**:
  - day cells (`DatePickerDay`), time numbers and selector options are
    `React.memo` components receiving primitive props;
  - transient state that changes on pointer or keyboard movement (hovered
    day for range preview, focused day) lives in a small store read with
    `useSyncExternalStore` per cell (each cell subscribes to "am I hovered /
    in the hover range / focused"), so moving re-renders only cells whose
    answer changes;
  - callbacks passed to cells are stable (`useCallback`, or one handler on
    the grid using `data-*` to find the day);
  - the date matrix for a month is memoised on `(month, year, weekStartDay,
    fixedWeeks, ...)`.
  - **Measured check**: a React Profiler test that hovering from one day to
    the next re-renders at most the cells whose hover state changed, and an
    arrow key re-renders at most the two cells whose focus changed.
- **Tests**: Vitest + jsdom, the Solid tests ported one to one with React
  helpers (`mount` via `react-dom/client` inside `act`, same `$`, `day`,
  `press` helpers). The helpers fail a test on any console warning or error,
  as Solid's fail on Solid warnings. `SIMPLE_DATEJS=local` works the same.
- **Next.js**: every entry point that renders starts with `"use client"`
  (preserved in the build). Verified in a Next.js App Router app in the
  playground repo, alongside a Vite app.
- **Release**: 1.0.0 published by the user. After that, the old repo gets a
  README pointing here and is archived, and 0.x on npm is deprecated with a
  message pointing to 1.0. Each of those is done only with the user's
  go-ahead.
- **Docs in this repo**: root README gets a React section (install, the two
  import lines, link to the cheatsheet); CHEATSHEET notes once that the React
  package has the same API, with React spellings (`className` on DOM,
  controlled `value` / `setValue`).

## Calls I made (check these)

- React floor 18 (not 16.8), tested on 18 and 19.
- Package folder `react-date-picker/` with its own lockfile and CI job, not
  a pnpm workspace (matches how the repo works today).
- Themes, Tailwind config and scoped reset have one source in
  `solid-date-picker/`; the React build reads them.
- No React docs site in this project.
- Old repo archiving and npm deprecation of 0.x happen after 1.0 ships, each
  with your go-ahead.

## Left to the builder

- Order of porting (suggested: utils and interface, then Calendar and day
  grid, then DatePickerGroup and Popover, then selectors, then time picker,
  then exports and build).
- Exact store shape for transient state, as long as the Profiler check holds.
- How the build reuses the Solid package's Tailwind config and theme sources
  (import paths, a shared config file, or reading them in the build scripts).
- Bundle details (Vite lib mode like Solid, `react/jsx-runtime` external).

## Open questions

None at this stage.
