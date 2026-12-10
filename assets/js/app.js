import { garden } from "./data.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const STATUS_LABELS = {
  assigned: "Assigned",
  available: "Available",
  resting: "Resting",
  communal: "Communal"
};

const STATUS_ORDER = ["assigned", "available", "resting", "communal"];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    node.append(child);
  }
  return node;
}

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue;
    node.setAttribute(key, value);
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    node.append(child);
  }
  return node;
}

function shortText(value, max) {
  const text = String(value || "").trim();
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + "\u2026";
}

function statusCount(status) {
  return garden.plots.filter((plot) => plot.status === status).length;
}

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function renderHeader() {
  document.title = `${garden.name} - Plot Map ${garden.season}`;
  setText("garden-name", garden.name);
  setText("garden-intro", garden.intro);
  setText("garden-season", garden.season);
  setText("garden-location", garden.location);
  setText("garden-updated", garden.updated);
  setText("footer-updated", garden.updated);

  const holder = document.getElementById("garden-coordinators");
  if (holder) {
    holder.replaceChildren(
      ...garden.coordinators.map((person) =>
        el("li", {
          text: `${person.role}: ${person.name}`
        })
      )
    );
  }
}

function renderSummary() {
  const list = document.getElementById("summary");
  if (!list) return;

  const accessible = garden.plots.filter((plot) => plot.accessible).length;
  const cards = [
    { label: "Total plots", value: garden.plots.length, tone: "total" },
    { label: "Assigned", value: statusCount("assigned"), tone: "assigned" },
    { label: "Available", value: statusCount("available"), tone: "available" },
    { label: "Resting", value: statusCount("resting"), tone: "resting" },
    { label: "Communal", value: statusCount("communal"), tone: "communal" },
    { label: "Accessible beds", value: accessible, tone: "accessible" }
  ];

  list.replaceChildren(
    ...cards.map((card) =>
      el("li", { class: `stat stat--${card.tone}` }, [
        el("span", { class: "stat__value", text: String(card.value) }),
        el("span", { class: "stat__label", text: card.label })
      ])
    )
  );
}

function renderMap() {
  const svg = document.getElementById("garden-map");
  if (!svg) return;

  const width = garden.map.width;
  const height = garden.map.height;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-labelledby", "map-title");
  svg.setAttribute("aria-describedby", "map-desc");

  const title = svgEl("title", { id: "map-title" });
  title.textContent = `${garden.name} plot map`;
  const desc = svgEl("desc", { id: "map-desc" });
  desc.textContent =
    `Map of ${garden.plots.length} plots around shared paths and facilities. ` +
    `Each plot is labelled with its plot number, holder, and crop. ` +
    `${garden.plots.filter((plot) => plot.accessible).length} plots are accessible raised beds, ` +
    `marked with an ACC badge. The assignments table below lists the same information in text.`;

  const children = [title, desc];

  for (const path of garden.paths || []) {
    children.push(
      svgEl("rect", {
        class: "map-path",
        x: path.x,
        y: path.y,
        width: path.w,
        height: path.h,
        rx: 8
      })
    );
  }

  const plotLayer = svgEl("g", { class: "map-plots" });
  for (const plot of garden.plots) {
    const status = STATUS_LABELS[plot.status] ? plot.status : "available";
    const group = svgEl("g", {
      class: `plot plot--${status}${plot.accessible ? " plot--accessible" : ""}`,
      role: "img",
      tabindex: "0",
      "aria-label": describePlot(plot)
    });
    const plotTitle = svgEl("title");
    plotTitle.textContent = describePlot(plot);
    group.append(plotTitle);

    group.append(
      svgEl("rect", {
        class: "plot__fill",
        x: plot.x,
        y: plot.y,
        width: plot.w,
        height: plot.h,
        rx: 10
      })
    );

    const label = svgEl("text", {
      class: "plot__id",
      x: plot.x + plot.w / 2,
      y: plot.y + 30,
      "text-anchor": "middle"
    });
    label.textContent = plot.id;

    const who = svgEl("text", {
      class: "plot__holder",
      x: plot.x + plot.w / 2,
      y: plot.y + 52,
      "text-anchor": "middle"
    });
    who.textContent = shortText(holderLine(plot), 20);

    const crop = svgEl("text", {
      class: "plot__crop",
      x: plot.x + plot.w / 2,
      y: plot.y + 70,
      "text-anchor": "middle"
    });
    crop.textContent = shortText(plot.crop, 24);

    group.append(label, who, crop);

    if (plot.accessible) {
      const badge = svgEl("g", { class: "plot__badge" });
      badge.append(
        svgEl("rect", {
          x: plot.x + plot.w - 40,
          y: plot.y + 6,
          width: 34,
          height: 15,
          rx: 7.5
        })
      );
      const badgeText = svgEl("text", {
        x: plot.x + plot.w - 23,
        y: plot.y + 17,
        "text-anchor": "middle"
      });
      badgeText.textContent = "ACC";
      badge.append(badgeText);
      group.append(badge);
    }

    plotLayer.append(group);
  }
  children.push(plotLayer);

  const featureLayer = svgEl("g", { class: "map-features" });
  for (const feature of garden.features || []) {
    const group = svgEl("g", { class: `feature feature--${feature.kind}` });
    group.append(
      svgEl("rect", {
        class: "feature__box",
        x: feature.x,
        y: feature.y,
        width: feature.w,
        height: feature.h,
        rx: 8
      })
    );
    const text = svgEl("text", {
      class: "feature__label",
      x: feature.x + feature.w / 2,
      y: feature.y + feature.h / 2 + 4,
      "text-anchor": "middle"
    });
    text.textContent = shortText(feature.label, 18);
    group.append(text);
    featureLayer.append(group);
  }
  children.push(featureLayer);

  const north = svgEl("g", { class: "map-north", "aria-hidden": "true" });
  north.append(
    svgEl("path", { d: "M958 30 L970 58 L958 52 L946 58 Z" }),
    svgEl("text", { x: 958, y: 24, "text-anchor": "middle" })
  );
  north.lastChild.textContent = "N";
  children.push(north);

  svg.replaceChildren(...children);
}

function holderLine(plot) {
  if (plot.holder) return plot.holder;
  if (plot.status === "available") return "Available";
  if (plot.status === "resting") return "Resting";
  if (plot.status === "communal") return "Shared";
  return "";
}

function describePlot(plot) {
  const parts = [`Plot ${plot.id}`, STATUS_LABELS[plot.status] || "Available"];
  if (plot.holder) parts.push(`holder ${plot.holder}`);
  if (plot.crop) parts.push(`crop ${plot.crop}`);
  if (plot.accessible) parts.push("accessible raised bed");
  if (plot.notes) parts.push(plot.notes);
  return parts.join(". ") + ".";
}

function renderLegend() {
  const legend = document.getElementById("map-legend");
  if (!legend) return;

  const items = STATUS_ORDER.map((status) =>
    el("li", { class: `legend__item legend__item--${status}` }, [
      el("span", { class: "legend__swatch", "aria-hidden": "true" }),
      el("span", { text: STATUS_LABELS[status] })
    ])
  );

  items.push(
    el("li", { class: "legend__item legend__item--accessible" }, [
      el("span", { class: "legend__badge", "aria-hidden": "true", text: "ACC" }),
      el("span", { text: "Accessible raised bed" })
    ])
  );

  items.push(
    el("li", { class: "legend__item legend__item--feature" }, [
      el("span", { class: "legend__swatch legend__swatch--feature", "aria-hidden": "true" }),
      el("span", { text: "Shared facility" })
    ])
  );

  legend.replaceChildren(...items);
}

function renderAssignments() {
  const tbody = document.getElementById("assignments-body");
  if (!tbody) return;

  const rows = [...garden.plots]
    .sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }))
    .map((plot) =>
      el("tr", {}, [
        el("th", { scope: "row", text: plot.id }),
        el("td", {}, [
          el("span", {
            class: `pill pill--${plot.status}`,
            text: STATUS_LABELS[plot.status] || "Available"
          })
        ]),
        el("td", { text: plot.holder || "\u2014" }),
        el("td", { text: plot.crop || "\u2014" }),
        el("td", { text: plot.watering || "\u2014" }),
        el("td", { text: plot.accessible ? "Accessible raised bed" : "\u2014" }),
        el("td", { text: plot.notes || "\u2014" })
      ])
    );

  tbody.replaceChildren(...rows);
}

function renderAccessible() {
  const list = document.getElementById("accessible-list");
  const count = document.getElementById("accessible-count");
  if (!list) return;

  const beds = garden.plots.filter((plot) => plot.accessible);
  if (count) count.textContent = String(beds.length);

  if (beds.length === 0) {
    list.replaceChildren(el("li", { text: "No accessible beds are recorded yet." }));
    return;
  }

  list.replaceChildren(
    ...beds.map((plot) =>
      el("li", {}, [
        el("strong", { text: `${plot.id} - ${plot.holder || "unassigned"}` }),
        el("span", {
          class: "bed-detail",
          text: `${plot.crop || "No crop recorded"} | watering: ${plot.watering || "n/a"}`
        }),
        el("span", { class: "bed-note", text: plot.notes || "" })
      ])
    )
  );
}

function renderAvailable() {
  const list = document.getElementById("available-list");
  if (!list) return;

  const available = garden.plots.filter((plot) => plot.status === "available");
  if (available.length === 0) {
    list.replaceChildren(el("li", { text: "No plots are currently available." }));
    return;
  }

  list.replaceChildren(
    ...available.map((plot) =>
      el("li", {}, [
        el("strong", { text: plot.id }),
        el("span", { text: plot.notes || "Available plot." })
      ])
    )
  );
}

function renderWatering() {
  const tbody = document.getElementById("watering-body");
  if (!tbody) return;

  tbody.replaceChildren(
    ...garden.wateringRota.map((entry) =>
      el("tr", {}, [
        el("th", { scope: "row", text: entry.day }),
        el("td", { text: entry.time }),
        el("td", { text: entry.group }),
        el("td", { text: entry.lead }),
        el("td", { text: entry.plots.join(", ") })
      ])
    )
  );
}

function renderNotices() {
  const list = document.getElementById("notices-list");
  if (!list) return;
  list.replaceChildren(
    ...garden.announcements.map((note) => el("li", { text: note }))
  );
}

function wirePrintButton() {
  const button = document.getElementById("print-button");
  if (!button) return;
  button.addEventListener("click", () => window.print());
}

renderHeader();
renderSummary();
renderMap();
renderLegend();
renderAssignments();
renderAccessible();
renderAvailable();
renderWatering();
renderNotices();
wirePrintButton();
