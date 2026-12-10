import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, "index.html"), "utf8");

function attributeValues(name) {
  const pattern = new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, "gi");
  return [...html.matchAll(pattern)].map((match) => match[1]);
}

test("every local href and src resolves to a file", () => {
  const refs = [...attributeValues("href"), ...attributeValues("src")];
  const localRefs = refs.filter(
    (ref) =>
      !ref.startsWith("http://") &&
      !ref.startsWith("https://") &&
      !ref.startsWith("mailto:") &&
      !ref.startsWith("tel:") &&
      !ref.startsWith("data:") &&
      !ref.startsWith("#")
  );

  assert.ok(localRefs.length > 0, "expected local assets to be referenced");
  for (const ref of localRefs) {
    const clean = ref.split("?")[0].split("#")[0];
    assert.ok(
      existsSync(join(root, clean)),
      `local reference does not exist: ${ref}`
    );
  }
});

test("in-page anchor links point at real IDs", () => {
  const ids = new Set(
    [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])
  );
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map(
    (match) => match[1]
  );

  assert.ok(anchors.length > 0, "expected at least the skip link anchor");
  for (const anchor of anchors) {
    assert.ok(ids.has(anchor), `anchor target does not exist: #${anchor}`);
  }
});

test("no remote scripts, fonts, or style CDNs are loaded", () => {
  assert.doesNotMatch(html, /<script[^>]+src="https?:/i);
  assert.doesNotMatch(html, /<link[^>]+href="https?:/i);
  assert.doesNotMatch(html, /@import\s+url\(\s*["']?https?:/i);
});
