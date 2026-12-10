import test from "node:test";
import assert from "node:assert/strict";
import { garden } from "../assets/js/data.js";

const STATUSES = new Set(["assigned", "available", "resting", "communal"]);

test("garden metadata is filled in", () => {
  for (const key of ["name", "season", "location", "updated", "intro"]) {
    assert.equal(typeof garden[key], "string", `${key} should be a string`);
    assert.ok(garden[key].trim().length > 0, `${key} should not be empty`);
  }
  assert.ok(Array.isArray(garden.coordinators) && garden.coordinators.length > 0);
  assert.ok(Array.isArray(garden.announcements) && garden.announcements.length >= 3);
});

test("map dimensions are usable", () => {
  assert.ok(garden.map.width >= 600);
  assert.ok(garden.map.height >= 400);
});

test("the sample garden has a realistic number of plots", () => {
  assert.ok(Array.isArray(garden.plots));
  assert.ok(garden.plots.length >= 20, "sample should show at least 20 plots");
});

test("plot IDs and statuses are valid and unique", () => {
  const ids = new Set();
  for (const plot of garden.plots) {
    assert.match(plot.id, /^[A-Z]\d{1,2}$/, `bad plot id: ${plot.id}`);
    assert.ok(!ids.has(plot.id), `duplicate plot id: ${plot.id}`);
    ids.add(plot.id);
    assert.ok(STATUSES.has(plot.status), `bad status on ${plot.id}`);
  }
});

test("every plot fits inside the map area", () => {
  for (const plot of garden.plots) {
    assert.ok(plot.w > 0 && plot.h > 0, `${plot.id} needs a positive size`);
    assert.ok(plot.x >= 0 && plot.y >= 0, `${plot.id} starts outside the map`);
    assert.ok(
      plot.x + plot.w <= garden.map.width,
      `${plot.id} overflows the map width`
    );
    assert.ok(
      plot.y + plot.h <= garden.map.height,
      `${plot.id} overflows the map height`
    );
  }
});

test("assigned and available plots carry the right holder data", () => {
  for (const plot of garden.plots) {
    if (plot.status === "assigned") {
      assert.ok(plot.holder.trim().length > 0, `${plot.id} needs a holder`);
    }
    if (plot.status === "available") {
      assert.equal(plot.holder, "", `${plot.id} should have no holder`);
    }
  }
});

test("accessible beds are raised and described", () => {
  const accessible = garden.plots.filter((plot) => plot.accessible);
  assert.ok(accessible.length >= 2, "sample needs accessible beds");
  for (const plot of accessible) {
    assert.equal(plot.raised, true, `${plot.id} is accessible but not raised`);
    assert.ok(plot.notes.trim().length > 0, `${plot.id} needs an access note`);
  }
});

test("watering rota references only real plots", () => {
  const ids = new Set(garden.plots.map((plot) => plot.id));
  assert.ok(Array.isArray(garden.wateringRota) && garden.wateringRota.length >= 3);
  for (const entry of garden.wateringRota) {
    for (const key of ["day", "time", "group", "lead"]) {
      assert.ok(entry[key].trim().length > 0, `rota ${key} is empty`);
    }
    assert.ok(Array.isArray(entry.plots) && entry.plots.length > 0);
    for (const id of entry.plots) {
      assert.ok(ids.has(id), `rota references unknown plot ${id}`);
    }
  }
});

test("shared facilities and paths stay inside the map", () => {
  for (const item of [...garden.paths, ...garden.features]) {
    assert.ok(item.x >= 0 && item.y >= 0);
    assert.ok(item.x + item.w <= garden.map.width);
    assert.ok(item.y + item.h <= garden.map.height);
  }
});

test("garden data is plain serializable data", () => {
  const roundTrip = JSON.parse(JSON.stringify(garden));
  assert.deepEqual(roundTrip, garden);
});
