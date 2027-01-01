import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const {
  batchEntities,
  findBatches, calcAbv, calcAttenuation, calcProgress, gravityIn, toSg, dayOf, discoverBatches, cardSummary, historyPoints, normalizeConfig } = mod;

const NOW = new Date(2026, 11, 19, 18).getTime();
const st = (state, friendly_name, attributes = {}) => ({ state: String(state), attributes: { ...(friendly_name ? { friendly_name } : {}), ...attributes } });
const temp = (state, name, unit = "°C") => st(state, name, { device_class: "temperature", unit_of_measurement: unit });
const batches = (states, config = {}, more = {}) => discoverBatches({ states, ...more }, normalizeConfig(config), NOW);

test("ABV, attenuation and progress", () => {
  assert.equal(calcAbv(1.062, 1.012), 6.6);
  assert.equal(calcAbv(1.05, 1.05), 0);
  assert.equal(calcAbv(null, 1.01), null);
  assert.equal(calcAttenuation(1.06, 1.015), 75);
  assert.equal(calcProgress(1.06, 1.036, 1.012), 50);
});

test("a reading becomes a specific gravity by its unit or its range", () => {
  assert.equal(toSg("1.018"), 1.018);
  assert.equal(toSg(1018), 1.018);
  assert.ok(Math.abs(toSg(12.5, "°P") - 1.0505) < 1e-3);
  assert.ok(Math.abs(toSg(15) - 1.0611) < 1e-3);
  assert.ok(Math.abs(gravityIn(toSg(12, "°P"), "plato") - 12) < 0.1);
  for (const [v, unit] of [["unavailable"], [""], [null], [80, "W"], [9.81, "m/s²"], [-2, "points/d"], [0], [500], ["0.5", "SG"]]) assert.equal(toSg(v, unit), null, `${v} ${unit}`);
});

test("the day follows the start date, on the local calendar", () => {
  assert.equal(dayOf("2026-12-14", NOW), 6);
  assert.equal(dayOf("2026-12-19", NOW), 1);
  assert.equal(dayOf("2026-12-14 21:30:00", NOW), 6);
  assert.equal(dayOf(new Date(2026, 11, 14), NOW), 6);
  for (const v of ["2027-01-02", "unavailable", "", null]) assert.equal(dayOf(v, NOW), null, String(v));
});

test("finds a hydrometer by its device, without inventing what it does not give", () => {
  const states = {
    "sensor.a": st(1.018, "Tilt Red Gravity", { unit_of_measurement: "SG" }),
    "sensor.b": temp(68, "Tilt Red Temperature", "°F"),
    "sensor.c": st(12, "Tilt Red Battery", { device_class: "battery", unit_of_measurement: "%" }),
    "sensor.hidden_gravity": st(1.01, "Hidden Gravity"),
  };
  const device_id = "tilt";
  const entities = { "sensor.a": { device_id }, "sensor.b": { device_id }, "sensor.c": { device_id, entity_category: "diagnostic" }, "sensor.hidden_gravity": { hidden: true } };
  const [b, ...rest] = batches(states, {}, { entities, devices: { tilt: { name: "Tilt Red" } } });
  assert.equal(rest.length, 0);
  assert.deepEqual([b.name, b.gravity, b.temperature, b.tempUnit, b.battery], ["Tilt Red", 1.018, 68, "°F", 12]);
  assert.deepEqual([b.og, b.fg, b.abv, b.progress, b.day, b.stage, b.tempMin], [null, null, null, null, null, null, null]);
  assert.equal(b.alertBatt, true);
  assert.equal(b.alertTemp, false, "no target, no alert");
});

test("finds sensors without a friendly name, and the original gravity a device measures", () => {
  const [b] = batches({ "sensor.ispindel_gravity": st(12.5, "", { unit_of_measurement: "°P" }), "sensor.ispindel_temperature": temp(20) });
  assert.equal(b.temperature, 20);
  assert.ok(b.gravity > 1.04);
  const [p] = batches({ "sensor.plaato_specific_gravity": st(1.02, "Plaato Specific Gravity"), "sensor.plaato_original_gravity": st(1.06, "Plaato Original Gravity") });
  assert.deepEqual([p.og, p.gravity, p.abv], [1.06, 1.02, 5.3]);
});

test("leaves alone what is not a hydrometer", () => {
  assert.deepEqual(
    batches({
      "sensor.beer_fridge_power": st(80, "Beer fridge power", { unit_of_measurement: "W", device_class: "power" }),
      "sensor.beer_fridge_temperature": temp(4, "Beer fridge temperature"),
      "sensor.blind_tilt": st(45, "Blind tilt", { unit_of_measurement: "%" }),
      "sensor.phone_gravity": st(9.81, "Phone gravity", { unit_of_measurement: "m/s²" }),
      "sensor.rapt_gravity_velocity": st(-2, "RAPT Gravity velocity", { unit_of_measurement: "points/d" }),
    }),
    [],
  );
});

test("`entities` names the sensors, as ids or as objects", () => {
  const states = { "sensor.x": st(1.02), "sensor.y_gravity": st(1.03) };
  for (const entities of [["sensor.x"], [{ entity: "sensor.x" }]]) {
    const found = batches(states, { entities });
    assert.deepEqual(found.map((b) => b.gravity), [1.02]);
  }
});

test("a silent sensor is unavailable, never ready", () => {
  const found = batches({ "sensor.tilt_gravity": st("unavailable", "Tilt Gravity") });
  assert.equal(found[0].tone, "idle");
  assert.equal(cardSummary(found).statusKey, "status_unavailable");
  assert.equal(cardSummary(batches({}, { batches: [{ gravity_entity: "sensor.none", stage: "primary" }] })).statusKey, "status_unavailable");
});

test("batches of the options: strings, Plato, empty entries, entities for each value", () => {
  const states = { "input_select.stage": st("Dry hop"), "input_datetime.start": st("2026-12-14"), "input_number.og": st(1.06) };
  const [a, b, c, ...rest] = batches(states, {
    batches: [null, { name: "A", gravity: "1.02", temperature: "19" }, { og: 15, fg: 3, gravity: 8 }, { gravity: 1.02, og: "input_number.og", stage: "input_select.stage", start: "input_datetime.start" }],
  });
  assert.equal(rest.length, 0);
  assert.deepEqual([a.gravity, a.temperature], [1.02, 19]);
  assert.ok(b.abv > 3 && b.abv < 5, `${b.abv}`);
  assert.deepEqual([c.og, c.stage, c.day], [1.06, "dry_hop", 6]);
});

test("the temperature is compared with the targets of the batch, or of the card", () => {
  const alert = (batch, config = {}) => batches({}, { ...config, batches: [{ gravity: 1.02, temperature: 25, ...batch }] })[0].alertTemp;
  assert.equal(alert({ temp_max: 22 }), true);
  assert.equal(alert({}, { temp_max: 22 }), true);
  assert.equal(alert({ temp_max: 26 }, { temp_max: 22 }), false);
  assert.equal(alert({ temp_max: 22, stage: "conditioning" }), false);
});

test("the summary follows what needs a look first", () => {
  assert.equal(cardSummary([]).statusKey, "status_idle");
  const s = cardSummary([{ tone: "ready" }, { tone: "fermenting" }, { tone: "alert" }]);
  assert.deepEqual([s.tone, s.statusKey], ["alert", "status_alert"]);
  assert.equal(cardSummary([{ tone: "fermenting", stage: "brewing" }]).statusKey, "stage_brewing");
});

test("history: real readings only, held to now, thinned out", () => {
  const at = NOW;
  const week = 7 * 86_400_000;
  const number = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
  assert.equal(historyPoints(undefined, "n", number), null);
  assert.equal(historyPoints({ at, rows: null }, "n", number), null);
  assert.deepEqual(historyPoints({ at, rows: [[at - 1000, "1.02"]] }, "n", number), []);
  const pts = historyPoints({ at, rows: [[at - week, "1.06"], [at - week / 2, "unavailable"], [at - week / 4, "1.02"]] }, "n", number);
  assert.deepEqual(pts, [[0, 1.06], [0.75, 1.02], [1, 1.02]]);
  const many = Array.from({ length: 5000 }, (_, i) => [at - week + (i * week) / 5000, String(20 + (i % 3))]);
  assert.ok(historyPoints({ at, rows: many }, "n", number).length <= 85);
});

test("normalizeConfig validates the options", () => {
  const cfg = normalizeConfig({ layout: "invalid", unit_gravity: "brix", zoom: false, temp_min: 18 });
  assert.deepEqual([cfg.layout, cfg.unit_gravity, cfg.zoom, cfg.temp_min], ["cellar", "brix", false, 18]);
});

test("a sensor named after its beer is followed", () => {
  const hass = { entities: {}, states: { "sensor.ipa_sg": { state: "1.050", attributes: { friendly_name: "IPA SG" } } } };
  assert.deepEqual(findBatches(hass).flatMap(batchEntities), ["sensor.ipa_sg"]);
});
