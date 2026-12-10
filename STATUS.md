# STATUS

## What was built

A static, offline-first community garden plot map template for volunteer
coordinators. The sample garden is **Sparrow Lane Community Garden** with 24
fictional plots, shared facilities, a watering rota, and four accessible raised
beds.

- `index.html` - semantic page with header, summary, map, assignment table,
  accessible-bed list, available-plot list, watering rota, notices, and footer.
- `assets/css/style.css` - responsive screen styles, high-contrast focus states,
  and reduced-motion handling.
- `assets/css/print.css` - A4 landscape print stylesheet with `@page`,
  `@media print`, black-on-white map output, and page breaks before tables.
- `assets/js/data.js` - the single editable data file (plots, rota, facilities,
  coordinators, notices).
- `assets/js/app.js` - renders the SVG map and tables from the data file using
  DOM methods (no `innerHTML`).
- `tests/` - 28 offline tests covering page structure, local link integrity,
  print stylesheet presence, data validity, and project quality rules.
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

There is no build step, no package installation, and no CDN dependency.

## Verification results

- `npm test` - 28 tests, 28 passed, 0 failed.
- `node --check assets/js/app.js` - passed.
- `node --check assets/js/data.js` - passed.
- Local static server smoke test - `index.html`, both stylesheets, and both
  scripts returned HTTP 200.
- All local `href` and `src` references resolve to files on disk.
- Print stylesheet is linked with `media="print"` and contains `@page`,
  `@media print`, and the expected A4 landscape rules.
- No external scripts, styles, or fonts are loaded.
- LICENSE contains the exact line `Copyright (c) 2026 Asdale Dynamics, LLC`.

## Known gaps

- The live map requires JavaScript. Printed copies still contain the static
  fallback rows, and enabling JavaScript renders the full dataset.
- Plot positions are edited through `x`/`y` coordinates in `data.js`; there is
  no drag-and-drop editor, which keeps the template small and offline.
- Changes are not persisted from the browser. Coordinators edit the data file
  and reload, so the source of truth stays in version control.
- Automated tests validate structure, data, links, and stylesheets. They do not
  run a full browser rendering engine, so a quick visual check in the target
  browser is still recommended before printing.
- The sample names, plots, and notices are fictional; replace them before use.
- Non-clinical by design: the template stores plot logistics only, not health
  information or medical advice.
