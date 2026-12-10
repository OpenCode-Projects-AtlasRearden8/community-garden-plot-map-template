import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, "index.html"), "utf8");

test("document structure is complete and semantic", () => {
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<html\s+lang="en"/i);
  assert.match(html, /<meta\s+charset="utf-8"/i);
  assert.match(html, /<meta\s+name="viewport"/i);
  assert.match(html, /<title>[^<]+<\/title>/i);
  assert.match(html, /<a\s+class="skip-link"\s+href="#main"/i);
  assert.match(html, /<main\s+id="main"/i);
  assert.match(html, /<header\b/i);
  assert.match(html, /<footer\b/i);
  assert.equal((html.match(/<h1\b/gi) || []).length, 1);
  assert.ok((html.match(/<h2\b/gi) || []).length >= 5);
  assert.match(html, /<h1\s+id="garden-name"/i);
});

test("required data-rendering targets exist", () => {
  const ids = [
    "summary",
    "garden-map",
    "map-legend",
    "garden-coordinators",
    "assignments-body",
    "accessible-list",
    "accessible-count",
    "available-list",
    "watering-body",
    "notices-list"
  ];
  for (const id of ids) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
});

test("stylesheets and module script are linked locally", () => {
  assert.match(html, /href="assets\/css\/style\.css"/i);
  assert.match(html, /<script\s+type="module"\s+src="assets\/js\/app\.js"/i);
  assert.doesNotMatch(html, /https?:\/\/(?!localhost)/i);
});

test("tables include captions and column headers", () => {
  const captions = html.match(/<caption>/gi) || [];
  assert.ok(captions.length >= 2, "expected a caption on each of the two tables");
  const tables = html.match(/<table>/gi) || [];
  assert.ok(tables.length >= 2);
  assert.match(html, /<th\s+scope="col">Plot<\/th>/i);
  assert.match(html, /<th\s+scope="col">Day<\/th>/i);
});

test("static HTML contains no placeholder copy", () => {
  assert.doesNotMatch(html, /\bTODO\b|\bFIXME\b|lorem ipsum/i);
});
