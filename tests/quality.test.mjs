import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function read(name) {
  return readFileSync(join(root, name), "utf8");
}

test("required project files are present", () => {
  const files = [
    "index.html",
    "README.md",
    "LICENSE",
    "STATUS.md",
    "package.json",
    "idea.md",
    "assets/css/style.css",
    "assets/css/print.css",
    "assets/js/data.js",
    "assets/js/app.js"
  ];
  for (const file of files) {
    assert.ok(existsSync(join(root, file)), `missing ${file}`);
  }
});

test("README documents usage with runnable commands", () => {
  const readme = read("README.md");
  assert.match(readme, /## Usage\b/);
  assert.match(readme, /python3 -m http\.server 8080/);
  assert.match(readme, /npm test/);
  assert.match(readme, /node --test/);
  assert.match(readme, /Asdale Dynamics, LLC/);
});

test("LICENSE carries the exact required copyright line", () => {
  const license = read("LICENSE");
  assert.ok(
    license.includes("Copyright (c) 2026 Asdale Dynamics, LLC"),
    "LICENSE copyright line is missing or changed"
  );
  assert.match(license, /MIT License/);
  assert.match(license, /THE SOFTWARE IS PROVIDED "AS IS"/);
});

test("idea.md records a concrete problem and a build verdict", () => {
  const idea = read("idea.md");
  for (const label of [
    "Problem:",
    "Who:",
    "Today:",
    "Alternatives:",
    "Why this wins:"
  ]) {
    assert.match(idea, new RegExp(`^${label}\\s+\\S`, "m"), `missing ${label}`);
  }
  assert.match(idea, /^VERDICT: BUILD$/m);
});

test("app code has no stubs, innerHTML sinks, or remote imports", () => {
  const app = read("assets/js/app.js");
  const data = read("assets/js/data.js");
  for (const source of [app, data]) {
    assert.doesNotMatch(source, /\bTODO\b|\bFIXME\b|lorem ipsum/i);
    assert.doesNotMatch(source, /from\s+["']https?:/i);
  }
  assert.doesNotMatch(app, /\.innerHTML\s*=/);
  assert.match(app, /from "\.\/data\.js"/);
});

test("package.json exposes the offline test script", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.scripts.test, "node --test");
  assert.equal(pkg.license, "MIT");
});
