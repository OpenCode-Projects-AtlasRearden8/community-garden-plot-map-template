# Community Garden Plot Map Template

A small, offline-first template for community gardens and allotments. It turns
one editable JavaScript file into a printable plot map, an assignment table, a
watering rota, and a list of accessible raised beds. There is no build step, no
CDN, no account, and no tracking.

The included sample, **Sparrow Lane Community Garden**, has 24 fictional plots
so you can see a realistic garden before replacing the data with your own.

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
  and print stylesheet presence.

## Usage

From this folder, start any static file server and open the page. Python is the
only prerequisite, and it is already installed on most Linux and macOS systems:

```bash
cd community-garden-plot-map-template
python3 -m http.server 8080
```

Then open <http://localhost:8080> in your browser.

If you prefer npm, the same server is available through the package script:

```bash
npm start
```

To print the map, use the **Print this map** button or print the page from your
browser. Choose A4 landscape, enable background graphics, and set margins to
default. The print stylesheet removes buttons and interface hints and switches
the map to high-contrast black on white.

Run the automated checks offline with no third-party dependencies:

```bash
npm test
```

or, without npm:

```bash
node --test
```

## Customize the garden

Open `assets/js/data.js` and edit the exported `garden` object. Reload the page
after saving; there is nothing to compile.

The most common edits are:

1. **Garden details** - change `name`, `season`, `location`, `updated`, and
   `intro`.
2. **Plots** - edit each entry in `plots`. Keep the `id` unique. `x`, `y`, `w`,
   and `h` are SVG coordinates inside the `1000 x 640` map area.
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
adjust the coordinates to match.

## Accessibility notes

- Skip link, landmark regions, one `h1`, and a logical heading order.
- Each plot in the SVG has a focusable group and an accessible description.
- Every map detail is repeated in the assignment table; the map is not the only
  way to get the information.
- Status is never shown by colour alone - the table uses text labels and the
  map uses the `ACC` badge plus descriptions.
- High-contrast focus outlines and a reduced-motion media query.
- Print output uses black text and outlines so it remains readable on a
  monochrome printer.

This template is non-clinical. It records plot logistics only and deliberately
does not collect health information, diagnoses, or medical advice.

## Project structure

```text
community-garden-plot-map-template/
├── index.html              Page structure and static fallback content
├── assets/
│   ├── css/
│   │   ├── style.css       Screen styles
│   │   └── print.css       Print-only styles (@page + @media print)
│   └── js/
│       ├── data.js         Editable garden data (the file to change)
│       └── app.js          Renders the map and tables
├── tests/
│   └── garden.test.mjs     Offline tests using node:test
├── idea.md                 Problem statement and build decision
├── STATUS.md               Build and verification notes
├── package.json            Test and start scripts
├── README.md
└── LICENSE
```

## Testing

The test suite uses only Node's built-in `node:test`, `node:assert`, and `fs`
modules. It checks:

- the document has the required landmarks, headings, and sections;
- every local `href` and `src` in `index.html` resolves to a real file;
- the print stylesheet exists, is linked with `media="print"`, and contains
  `@page` and `@media print` rules;
- every plot has a unique ID, valid status, and coordinates inside the map;
- accessible beds, watering rota plot references, and table data are present;
- the README has a Usage section and the LICENSE carries the required
  copyright line.

## License

MIT. See [LICENSE](LICENSE).

Built and maintained by **Asdale Dynamics, LLC**.
