import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const { calcAbv, calcAttenuation, calcProgress, formatGravity, discoverBatches, cardSummary, normalizeConfig } = mod;

test("ABV, attenuation, and progress calculations", () => {
  assert.equal(calcAbv(1.062, 1.012), 6.6);
  assert.equal(calcAbv(1.05, 1.05), 0);
  assert.equal(calcAbv(null, 1.01), null);
  assert.equal(calcAttenuation(1.06, 1.015), 75);
  assert.equal(calcProgress(1.06, 1.036, 1.012), 50);
});

test("gravity formatting across SG, Plato, and Brix", () => {
  assert.equal(formatGravity(1.018, "sg"), "1.018");
  assert.match(formatGravity(1.048, "plato"), /°P$/);
  assert.match(formatGravity(1.048, "brix"), /°Bx$/);
  assert.equal(formatGravity(null, "sg"), "—");
});

test("auto-discovers hydrometers and skips hidden/diagnostic entities", () => {
  const hass = {
    entities: {
      "sensor.tilt_red_gravity": { device_id: "tilt1" },
      "sensor.tilt_red_temperature": { device_id: "tilt1" },
      "sensor.tilt_red_battery": { device_id: "tilt1", entity_category: "diagnostic" },
      "sensor.hidden_gravity": { hidden_by: "user" },
    },
    states: {
      "sensor.tilt_red_gravity": { state: "1.018", attributes: { friendly_name: "Tilt Red Gravity" } },
      "sensor.tilt_red_temperature": { state: "19.5", attributes: { friendly_name: "Tilt Red Temperature", device_class: "temperature" } },
      "sensor.tilt_red_battery": { state: "80", attributes: { device_class: "battery" } },
      "sensor.hidden_gravity": { state: "1.010", attributes: { friendly_name: "Hidden Gravity" } },
    },
  };
  const batches = discoverBatches(hass, {});
  assert.equal(batches.length, 1);
  assert.equal(batches[0].gravity, 1.018);
  assert.equal(batches[0].temperature, 19.5);
  assert.equal(batches[0].tone, "fermenting");
});

test("cardSummary picks worst tone and normalizeConfig validates options", () => {
  assert.equal(cardSummary([]).tone, "idle");
  const alertSummary = cardSummary([
    { stage: "primary", tone: "fermenting" },
    { stage: "primary", tone: "alert" },
  ]);
  assert.equal(alertSummary.tone, "alert");
  assert.equal(alertSummary.statusKey, "status_alert");

  const cfg = normalizeConfig({ layout: "invalid", unit_gravity: "brix", zoom: false });
  assert.equal(cfg.layout, "cellar");
  assert.equal(cfg.unit_gravity, "brix");
  assert.equal(cfg.zoom, false);
});
