# STATUS

## What was built

A static, offline-first community garden plot map template for volunteer
coordinators. The sample garden is **Sparrow Lane Community Garden** with 24
fictional plots, shared facilities, a watering rota, and four accessible raised
beds.

- `index.html` - semantic page with header, summary, map, assignment table,
  accessible-bed list, available-plot list, watering rota, notices, and footer.
- `assets/css/style.css` - responsive screen styles, visible keyboard focus
  (including a thickened plot outline), and reduced-motion handling.
- `assets/css/print.css` - A4 landscape print stylesheet with `@page`,
  `@media print`, black-on-white map output, static table headers, and page
  breaks before the two tables.
- `assets/js/data.js` - the single editable data file (plots, rota, facilities,
  coordinators, notices).
- `assets/js/app.js` - renders the SVG map and tables from the data file using
  DOM methods (no `innerHTML`). The map uses `role="group"` with an accessible
  name and description, and each focusable plot uses `role="img"` with its own
  label.
- `tests/` - 32 offline tests covering page structure, local link integrity,
  print stylesheet presence, data validity, project quality rules, and an
  actual execution of the renderer against a small DOM stub.
- `README.md`, `LICENSE` (MIT, Asdale Dynamics, LLC), `idea.md`, and this file.

## How to run

```bash
cd community-garden-plot-map-template
python3 -m http.server 8080
```

Open <http://localhost:8080>.

Alternative:

```bash
npm start
```

Run the test suite offline:

```bash
npm test
```

or:

```bash
node --test
```

There is no build step, no package installation, and no CDN dependency. The
tests require Node.js 20 or newer; the page itself has no Node.js runtime
requirement.

## Verification results

- `npm test` - 32 tests, 32 passed, 0 failed.
- Renderer test executes `assets/js/app.js` against a DOM stub and confirms 24
  plot groups, 24 assignment rows, 5 watering-rota rows, 6 stat cards, 4
  accessible-bed entries, and 4 available-plot entries.
- `node --check assets/js/app.js` - passed.
- `node --check assets/js/data.js` - passed.
- Local static server smoke test - `index.html`, both stylesheets, and both
  scripts returned HTTP 200.
- All local `href` and `src` references resolve to files on disk, and in-page
  anchors resolve to real IDs.
- Print stylesheet is linked with `media="print"` and contains `@page`,
  `@media print`, A4 landscape sizing, and black-on-white map rules.
- No external scripts, styles, or fonts are loaded.
- LICENSE contains the exact line `Copyright (c) 2026 Asdale Dynamics, LLC`,
  and the README credits Asdale Dynamics, LLC.

## Changes made in this review

- Corrected the README project tree, which previously named a test file that
  did not exist, and listed the actual test modules and dependencies.
- Replaced the incorrect `cd community-garden-plot-map-template` quick-start
  step with commands that work from the project folder.
- Added a data-field reference, printing checklist, local-server explanation,
  sharing notes, and test descriptions to the README.
- Fixed a CSS specificity bug that removed the keyboard focus outline from map
  plots; focus is now visible and thickens the bed outline.
- Changed the SVG container from `role="img"` to `role="group"` so its
  focusable plot children are not hidden as presentational content, and added
  per-plot `role="img"` labels.
- Removed a hard-coded "two blocks" claim from the generated map description.
- Added `tests/render.test.mjs` so the renderer is exercised, not just the
  static HTML.
- Reset sticky table headers in print CSS and kept the no-JavaScript notice
  accurate.

## Known gaps

- The live map and populated tables require JavaScript. Printed copies are
  intended to be produced from a JavaScript-enabled browser, where the full
  dataset is rendered before printing. The static HTML shows only a small
  preview row/card.
- Plot positions are edited through `x`/`y` coordinates in `data.js`; there is
  no drag-and-drop editor, which keeps the template small and offline.
- Changes are not persisted from the browser. Coordinators edit the data file
  and reload, so the source of truth stays in version control.
- The renderer test uses a minimal DOM stub, not a full browser engine. A quick
  visual check in the target browser is still recommended before printing.
- The print stylesheet requests A4 landscape; US Letter works in the print
  dialog but is not the declared default.
- The sample names, plots, and notices are fictional; replace them before use.
- Non-clinical by design: the template stores plot logistics only, not health
  information or medical advice.
