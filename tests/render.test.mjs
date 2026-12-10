import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { garden } from "../assets/js/data.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function makeNode(tagName) {
  return {
    tagName,
    attributes: {},
    children: [],
    textContent: "",
    className: "",
    setAttribute(key, value) {
      this.attributes[key] = String(value);
      if (key === "id") nodes.set(String(value), this);
    },
    getAttribute(key) {
      return Object.hasOwn(this.attributes, key) ? this.attributes[key] : null;
    },
    append(...children) {
      this.children.push(...children.filter(Boolean));
    },
    replaceChildren(...children) {
      this.children = children.filter(Boolean);
    },
    addEventListener() {},
    get firstChild() {
      return this.children[0] || null;
    },
    get lastChild() {
      return this.children[this.children.length - 1] || null;
    }
  };
}

const nodes = new Map();

globalThis.document = {
  title: "",
  createElement: (tagName) => makeNode(tagName),
  createElementNS: (_namespace, tagName) => makeNode(tagName),
  getElementById(id) {
    if (!nodes.has(id)) nodes.set(id, makeNode("div"));
    return nodes.get(id);
  }
};
globalThis.window = { print() {} };

await import(pathToFileURL(join(root, "assets", "js", "app.js")).href);

function descendants(node) {
  const found = [];
  for (const child of node.children || []) {
    found.push(child, ...descendants(child));
  }
  return found;
}

const map = nodes.get("garden-map");
const mapParts = descendants(map);
const plotGroups = mapParts.filter(
  (node) =>
    typeof node.attributes.class === "string" &&
    node.attributes.class.startsWith("plot plot--")
);

test("renderer executes without errors and fills every table", () => {
  assert.equal(nodes.get("assignments-body").children.length, garden.plots.length);
  assert.equal(nodes.get("watering-body").children.length, garden.wateringRota.length);
  assert.equal(nodes.get("notices-list").children.length, garden.announcements.length);
  assert.equal(nodes.get("summary").children.length, 6);
});

test("renderer draws one focusable plot group per plot", () => {
  assert.equal(plotGroups.length, garden.plots.length);
  for (const group of plotGroups) {
    assert.equal(group.attributes.role, "img");
    assert.equal(group.attributes.tabindex, "0");
    assert.ok(group.attributes["aria-label"].length > 0);
    assert.ok(group.children[0].textContent.length > 0);
  }
});

test("rendered map exposes a name and description", () => {
  assert.equal(map.attributes.role, "group");
  assert.equal(map.attributes["aria-labelledby"], "map-title");
  assert.equal(map.attributes["aria-describedby"], "map-desc");
  const title = mapParts.find((node) => node.tagName === "title");
  const desc = mapParts.find((node) => node.tagName === "desc");
  assert.match(title.textContent, /plot map/i);
  assert.match(desc.textContent, new RegExp(`${garden.plots.length} plots`));
});

test("renderer lists accessible and available beds from the data", () => {
  const accessible = garden.plots.filter((plot) => plot.accessible).length;
  const available = garden.plots.filter((plot) => plot.status === "available").length;
  assert.equal(nodes.get("accessible-list").children.length, accessible);
  assert.equal(nodes.get("available-list").children.length, available);
  assert.equal(nodes.get("accessible-count").textContent, String(accessible));
});
