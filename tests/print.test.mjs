import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, "index.html"), "utf8");
const printPath = join(root, "assets", "css", "print.css");

test("print stylesheet exists and is linked for print media", () => {
  assert.ok(existsSync(printPath), "assets/css/print.css is missing");
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  const printLink = linkTags.find(
    (tag) =>
      /href="assets\/css\/print\.css"/i.test(tag) && /media="print"/i.test(tag)
  );
  assert.ok(printLink, "print.css must be linked with media=\"print\"");
});

test("print stylesheet declares a page size and print media block", () => {
  const css = readFileSync(printPath, "utf8");
  assert.match(css, /@page\b/);
  assert.match(css, /@media\s+print\b/);
  assert.match(css, /size:\s*A4\s+landscape/i);
});

test("print stylesheet hides interactive chrome and preserves map detail", () => {
  const css = readFileSync(printPath, "utf8");
  assert.match(css, /\.no-print/);
  assert.match(css, /display:\s*none\s*!important/i);
  assert.match(css, /print-color-adjust:\s*exact/i);
  assert.match(css, /break-before:\s*page/i);
  assert.match(css, /\.map-figure/);
  assert.match(css, /\.plot__fill/);
  assert.match(css, /\.map-figure svg\s*\{[^}]*max-height/i);
});

test("screen stylesheet includes responsive and focus-visible rules", () => {
  const css = readFileSync(join(root, "assets", "css", "style.css"), "utf8");
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(max-width:\s*860px\)/);
  assert.match(css, /prefers-reduced-motion/);
});
