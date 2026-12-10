# Community Garden Plot Map Template

A small, offline-first template for community gardens and allotments. It turns
one editable JavaScript file into a printable plot map, an assignment table, a
watering rota, and a list of accessible raised beds. There is no build step, no
CDN, no account, and no tracking.

The included sample, **Sparrow Lane Community Garden**, has 24 fictional plots
so you can see a realistic garden before replacing the data with your own.

## What it does

Community garden coordinators often keep a hand-drawn map on the shed wall and
a separate spreadsheet of assignments. The two drift apart, and a photocopy is
out of date as soon as a plot changes hands. This template keeps the map, the
roster, the watering rota, and the accessible-bed list in one data file, so one
edit updates everything. The page can be printed for the noticeboard or left
open on a phone at the gate.

## What is included

- **SVG plot map** with plot numbers, holder names, crops, shared facilities,
  and an `ACC` badge for accessible raised beds.
- **Assignment table** that repeats the map in text for screen readers and
  paper copies.
- **Watering rota** with days, teams, leads, and the plots each team waters.
- **Accessible beds** and **available plots** sections for the noticeboard.
- **Print stylesheet** that produces a clean A4 landscape paper map.
- **Editable data** in `assets/js/data.js`; no database or admin panel.
- **Automated tests** for page structure, local link integrity, data validity,
  print stylesheet presence, and the rendered map and tables.

## Usage

The page uses JavaScript modules, so open it through a local web server rather
than double-clicking the HTML file. From the project folder, run:

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080> in your browser.

If you prefer npm, the same server is available through the package script:

```bash
npm start
```

To print the map, use the **Print this map** button or print the page from your
browser. The print stylesheet removes buttons and interface hints and switches
the map to high-contrast black on white.

Run the automated checks offline with no third-party dependencies:

```bash
npm test
```

or, without npm:

```bash
node --test
```

The tests need Node.js 20 or newer because they use the built-in `node:test`
runner. The page itself has no Node.js requirement at runtime.

### Why a server instead of opening the file directly?

Some browsers block ES module imports on `file://` URLs. A static server such
as `python3 -m http.server` avoids that restriction and needs no configuration.
Both commands above serve only the current folder; stop the server with
`Ctrl+C`.

## Editing the garden data

Open `assets/js/data.js` and edit the exported `garden` object. Save the file,
then reload the page. There is nothing to compile.

The most common edits are:

1. **Garden details** - change `name`, `season`, `location`, `updated`, and
   `intro`.
2. **Plots** - edit each entry in `plots`. Keep the `id` unique. `x`, `y`, `w`,
   and `h` are SVG coordinates inside the `map.width` by `map.height` area.
3. **Status** - use `assigned`, `available`, `resting`, or `communal`.
4. **Accessibility** - set `accessible: true` for a raised bed reserved for a
   member with limited mobility. Set `raised: true` if the bed is physically
   raised.
5. **Watering rota** - edit `wateringRota`. Each entry needs `day`, `time`,
   `group`, `lead`, and a `plots` array of plot IDs.
6. **Notices** - edit `announcements` with short, plain-English member notices.
7. **Paths and facilities** - edit `paths` and `features` to move the main path,
   tool shed, water butts, compost bays, and other shared spaces.

Example plot entry:

```js
{
  id: "C1",
  block: "C",
  x: 45,
  y: 90,
  w: 110,
  h: 95,
  status: "assigned",
  holder: "Sam",
  crop: "Tomatoes",
  accessible: false,
  raised: false,
  watering: "Mon/Thu AM",
  notes: "Keep the path edge clear."
}
```

The map is drawn from these coordinates, so you can re-arrange beds by changing
`x` and `y`. If you add many plots, widen `map.width` and `map.height` and
adjust the coordinates to match. Keep every plot fully inside the map area and
give each plot a unique ID.

### Data field reference

| Field | Used for | Notes |
| --- | --- | --- |
| `name`, `season`, `location`, `updated`, `intro` | Page header and printout | Plain text; `updated` is free-form, for example `2026-04-12`. |
| `coordinators` | "Who to ask" list | Each entry has `role` and `name`. Use roles or team names rather than private contact details. |
| `map.width`, `map.height` | SVG view box | Increase these if you enlarge the garden layout. |
| `paths` | Background paths | Each entry has `x`, `y`, `w`, `h`, and an optional `label`. |
| `features` | Shed, water, compost, and other shared spaces | Each entry has `kind`, `label`, `x`, `y`, `w`, and `h`. |
| `plots` | Map, table, accessible list, available list | Each plot needs a unique `id`, `status`, and coordinates. |
| `wateringRota` | Watering table | Plot IDs must exist in `plots`. |
| `announcements` | Notices list | Short strings; one list item each. |

Labels on the map are shortened so they fit the beds. Full text still appears
in the assignment table.

## Before you print

1. Replace the sample names, crops, and notices with your garden's real
   information.
2. Check that accessible beds, available plots, and the watering rota match the
   current season.
3. Reload the page so the JavaScript redraws the map and tables.
4. Open the print dialog and choose landscape. The stylesheet requests A4; if
   your printer uses US Letter, choose Letter landscape and the layout scales.
5. Enable background graphics only if your printer handles the light status
   colours well. The print stylesheet already switches to black outlines and
   text so the map stays readable either way.
6. Print a test copy before pinning it in the shed.

## Accessibility notes

- Skip link, landmark regions, one `h1`, and a logical heading order.
- The SVG map exposes an accessible name and description, and each focusable
  plot carries its own text description.
- Every map detail is repeated in the assignment table; the map is not the only
  way to get the information.
- Status is never shown by colour alone - the table uses text labels and the
  map uses holder text plus the `ACC` badge.
- High-contrast keyboard focus styles, including a thickened plot outline, and
  a reduced-motion media query.
- Print output uses black text and outlines so it remains readable on a
  monochrome printer.

This template is non-clinical. It records plot logistics only and deliberately
does not collect health information, diagnoses, or medical advice.

## Testing

The test suite uses only Node's built-in `node:test`, `node:assert`, `fs`,
`path`, and `url` modules. It checks:

- the document has the required landmarks, headings, and sections;
- every local `href` and `src` in `index.html` resolves to a real file;
- the print stylesheet exists, is linked with `media="print"`, and contains
  `@page` and `@media print` rules;
- every plot has a unique ID, valid status, and coordinates inside the map;
- accessible beds, watering rota plot references, and table data are present;
- the renderer runs against a small DOM stub and produces the expected number
  of plots, table rows, stat cards, and accessible-bed entries;
- the README has a Usage section and the LICENSE carries the required
  copyright line.

Because the tests use only built-in modules, they pass without installing
anything:

```bash
npm test
```

## Project structure

```text
community-garden-plot-map-template/
├── index.html                  Page structure and static fallback content
├── assets/
│   ├── css/
│   │   ├── style.css           Screen styles
│   │   └── print.css           Print-only styles (@page + @media print)
│   └── js/
│       ├── data.js             Editable garden data (the file to change)
│       └── app.js              Renders the map and tables
├── tests/
│   ├── data.test.mjs           Garden data validation
│   ├── links.test.mjs          Local link and anchor integrity
│   ├── print.test.mjs          Print stylesheet and responsive checks
│   ├── quality.test.mjs        Project files, README, and LICENSE checks
│   ├── render.test.mjs         Executes the renderer against a DOM stub
│   └── structure.test.mjs      Page structure and semantics
├── idea.md                     Problem statement and build decision
├── STATUS.md                   Build and verification notes
├── package.json                Test and start scripts
├── README.md
└── LICENSE
```

## Sharing the page

The folder is a complete static site. You can serve it from a computer on the
garden's local network, copy it to a USB stick with a small server, or upload
the files to any static host. There is no database, login, analytics, or
outbound request. If you publish it, check your garden's privacy needs first;
the sample data is fictional and contains no contact details.

## License

MIT. See [LICENSE](LICENSE).

Built and maintained by **Asdale Dynamics, LLC**.
