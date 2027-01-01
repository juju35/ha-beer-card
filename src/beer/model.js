// Data model, auto-discovery and brewing calculations for ha-beer-card. What nobody gives stays null: an original
// gravity, a day, a target or a curve is never made up.

export const BREW_STAGES = ["brewing", "primary", "dry_hop", "conditioning", "bottled"];
const GRAVITY_UNITS = new Set(["sg", "plato", "brix"]);
const LAYOUTS = new Set(["cellar", "tanks", "journal"]);
const DAY_MS = 86_400_000;

const finite = (v) => typeof v === "number" && Number.isFinite(v);

// Specific gravity → the number shown in the chosen unit.
export function gravityIn(sg, unit = "sg") {
  if (!finite(sg)) return null;
  if (unit === "plato") return -616.868 + 1111.14 * sg - 630.272 * sg * sg + 135.997 * sg * sg * sg;
  if (unit === "brix") return ((182.4601 * sg - 775.6821) * sg + 1262.7794) * sg - 669.5622;
  return sg;
}

// Standard ABV estimation: (OG - SG) * 131.25, clamped at 0.
export function calcAbv(og, sg) {
  if (!finite(og) || !finite(sg) || og <= 1) return null;
  return Math.max(0, Math.round((og - sg) * 1312.5) / 10);
}

// Apparent attenuation percentage: (OG - SG) / (OG - 1) * 100.
export function calcAttenuation(og, sg) {
  if (!finite(og) || !finite(sg) || og <= 1) return null;
  return Math.max(0, Math.min(100, Math.round(((og - sg) / (og - 1)) * 100)));
}

// Progress percentage towards the final gravity (FG).
export function calcProgress(og, sg, fg) {
  if (!finite(og) || !finite(sg) || !finite(fg) || og <= fg) return null;
  return Math.max(0, Math.min(100, Math.round(((og - sg) / (og - fg)) * 100)));
}

const num = (v) => {
  if (v == null || typeof v === "boolean" || String(v).trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const PLATO = /^(°?\s?p|°?\s?plato|°?\s?bx|°?\s?brix)$/i;
const SG = /^(sg|g\/cm³|g\/ml|kg\/l)?$/i;

// A reading → specific gravity. The ranges do not overlap: 0.98–1.2 is a gravity, 980–1200 the same in points, and
// 1.5–40 degrees Plato or Brix. Anything else, or another unit (m/s², W, points per day…), is not a gravity.
export function toSg(value, unit) {
  const v = num(value);
  const u = String(unit ?? "").trim();
  if (v == null) return null;
  const fromPlato = (p) => 1 + p / (258.6 - (p / 258.2) * 227.1);
  if (PLATO.test(u)) return v >= -5 && v <= 40 ? fromPlato(v) : null;
  if (!SG.test(u)) return null;
  if (v >= 0.98 && v <= 1.2) return v;
  if (v >= 980 && v <= 1200) return v / 1000;
  return v >= 1.5 && v <= 40 ? fromPlato(v) : null;
}

const isGravityUnit = (unit) => PLATO.test(String(unit ?? "").trim()) || SG.test(String(unit ?? "").trim());

const ENTITY = /^[a-z_]+\.[a-z0-9_]+$/;
const stateOf = (hass, id) => hass?.states?.[id] ?? null;

// An option holds the value itself or the entity that gives it.
const read = (hass, v) => (typeof v === "string" && ENTITY.test(v) ? stateOf(hass, v)?.state : v);
const readSg = (hass, v) => {
  const st = typeof v === "string" && ENTITY.test(v) ? stateOf(hass, v) : null;
  return st ? toSg(st.state, st.attributes?.unit_of_measurement) : toSg(v);
};

// Days since the start, the first one being day 1, on the calendar of the browser. A date alone is local, not UTC.
export function dayOf(start, now = Date.now()) {
  if (start == null || start === "") return null;
  const text = String(start);
  const d = start instanceof Date ? start : new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00` : text.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return null;
  const midnight = (t) => new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  const day = Math.round((midnight(new Date(now)) - midnight(d)) / DAY_MS) + 1;
  return day >= 1 ? day : null;
}

const stageOf = (v) => {
  const s = String(v ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  return BREW_STAGES.includes(s) ? s : null;
};

// ── Auto-discovery ──

const words = (id, st) => `${id.replace(/^sensor\./, "")} ${st?.attributes?.friendly_name || ""}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ");

// What a sensor measures, from its device class, its unit and the words of its name.
function roleOf(id, st) {
  const attrs = st?.attributes || {};
  const text = words(id, st);
  const has = (re) => re.test(text);
  if (attrs.device_class === "temperature") return has(/\b(target|upcoming|setpoint)\b/) ? null : "temperature";
  if (attrs.device_class === "battery") return "battery";
  if (attrs.device_class) return null;
  if (!has(/\b(gravity|sg|og|fg|plato|brix)\b/)) return null;
  if (!isGravityUnit(attrs.unit_of_measurement) || has(/\b(velocity|rate|trend|change)\b/)) return null;
  if (has(/\b(original|initial|starting|start|og)\b/)) return "og";
  if (has(/\b(final|target|fg)\b/)) return "fg";
  return "gravity";
}

const SUFFIX = /_(original_gravity|final_gravity|target_gravity|specific_gravity|gravity|sg|og|fg|plato|brix|temperature|temp|battery)$/;
const NAME_SUFFIX = /[\s:–-]+((original|final|target|specific)\s+)?(gravity|sg|og|fg|plato|brix|temperature|temp|battery)$/i;

// A batch is a gravity sensor, with the other sensors of its device (or, without a device, of the same name).
function discover(hass, explicit) {
  const states = hass?.states || {};
  const ids = explicit ? explicit.map((e) => (typeof e === "string" ? e : e?.entity)).filter((id) => states[id]) : Object.keys(states).filter((id) => id.startsWith("sensor."));
  const groups = new Map();
  for (const id of ids) {
    const reg = hass?.entities?.[id];
    const st = states[id];
    let role = roleOf(id, st);
    if (!explicit) {
      if (reg?.hidden || reg?.hidden_by) continue;
      // The battery is a diagnostic entity: it is the only one read.
      if (reg?.entity_category && role !== "battery") continue;
    } else if (!role && !st.attributes?.device_class && isGravityUnit(st.attributes?.unit_of_measurement)) role = "gravity";
    if (!role) continue;
    const key = reg?.device_id || id.replace(/^sensor\./, "").replace(SUFFIX, "");
    if (!groups.has(key)) groups.set(key, {});
    groups.get(key)[role] ??= id;
  }
  return [...groups]
    .filter(([, g]) => g.gravity)
    .map(([key, g]) => {
      const device = hass?.devices?.[hass?.entities?.[g.gravity]?.device_id];
      const friendly = String(states[g.gravity].attributes?.friendly_name || "").replace(NAME_SUFFIX, "").trim();
      return {
        id: key,
        name: device?.name_by_user || friendly || device?.name || key,
        gravity_entity: g.gravity,
        temperature_entity: g.temperature,
        battery_entity: g.battery,
        og: g.og,
        fg: g.fg,
      };
    });
}

// The batches of the options, or the ones found from the sensors.
const writtenBatches = (config) => (Array.isArray(config.batches) ? config.batches.filter((b) => b && typeof b === "object") : []);

// The batches as written, or the sensors that make each of them: what does not change from one reading to the next.
export function findBatches(hass, config = {}) {
  const written = writtenBatches(config);
  if (written.length) return written;
  return discover(hass, Array.isArray(config.entities) && config.entities.length ? config.entities : null);
}

// Every entity a batch reads.
export const batchEntities = (b) =>
  [b.gravity_entity, b.temperature_entity, b.battery_entity, b.og, b.fg, b.start, b.stage].filter((v) => typeof v === "string" && ENTITY.test(v));

export function discoverBatches(hass, config = {}, now = Date.now(), found = findBatches(hass, config)) {
  return found.map((b, idx) => normalizeBatch(b, hass, idx, config, now));
}

function normalizeBatch(raw, hass, idx, config, now) {
  const gState = raw.gravity_entity ? stateOf(hass, raw.gravity_entity) : null;
  const tState = raw.temperature_entity ? stateOf(hass, raw.temperature_entity) : null;

  const gravity = raw.gravity_entity ? toSg(gState?.state, gState?.attributes?.unit_of_measurement) : toSg(raw.gravity);
  const temperature = num(raw.temperature_entity ? tState?.state : raw.temperature);
  const tempUnit = tState?.attributes?.unit_of_measurement || hass?.config?.unit_system?.temperature || "°C";
  const battery = raw.battery_entity ? num(stateOf(hass, raw.battery_entity)?.state) : null;
  const og = readSg(hass, raw.og);
  const fg = readSg(hass, raw.fg);
  const tempMin = num(raw.temp_min ?? config.temp_min);
  const tempMax = num(raw.temp_max ?? config.temp_max);
  const stage = stageOf(read(hass, raw.stage));

  const resting = stage === "conditioning" || stage === "bottled";
  const alertTemp = temperature != null && !resting && ((tempMin != null && temperature < tempMin) || (tempMax != null && temperature > tempMax));
  const alertBatt = battery != null && battery < 15 && stage !== "bottled";

  // Without a reading, a batch is only what its stage says; a sensor that does not answer is never « ready ».
  const silent = gravity == null && Boolean(raw.gravity_entity || !stage);
  let tone = "fermenting";
  if (alertTemp || alertBatt) tone = "alert";
  else if (stage === "bottled") tone = "ready";
  else if (stage === "conditioning") tone = "cold";
  else if (silent) tone = "idle";

  return {
    id: String(raw.id ?? `batch-${idx}`),
    name: String(raw.name || gState?.attributes?.friendly_name || `#${idx + 1}`),
    stage,
    tone,
    og,
    fg,
    gravity,
    temperature,
    tempUnit,
    tempMin,
    tempMax,
    battery,
    abv: calcAbv(og, gravity),
    targetAbv: calcAbv(og, fg),
    attenuation: calcAttenuation(og, gravity),
    progress: stage === "bottled" ? 100 : calcProgress(og, gravity, fg),
    day: dayOf(read(hass, raw.start), now),
    gravityEntity: raw.gravity_entity || null,
    gravityUnit: gState?.attributes?.unit_of_measurement ?? "",
    tempEntity: raw.temperature_entity || null,
    alertTemp,
    alertBatt,
  };
}

const STATUS = { alert: "status_alert", fermenting: "status_fermenting", cold: "status_conditioning", idle: "status_unavailable", ready: "status_ready" };

// The status of a batch in words.
export const statusKey = (b) => (b.tone === "fermenting" && b.stage === "brewing" ? "stage_brewing" : STATUS[b.tone]);

// The batch the header follows: what needs a look first, then what is under way.
export function cardSummary(batches) {
  for (const tone of ["alert", "fermenting", "cold", "idle", "ready"]) {
    const primary = batches.find((b) => b.tone === tone);
    if (primary) return { tone, statusKey: statusKey(primary), primary };
  }
  return { tone: "idle", statusKey: "status_idle", primary: null };
}

export function normalizeConfig(config) {
  const c = config || {};
  return {
    layout: LAYOUTS.has(c.layout) ? c.layout : "cellar",
    unit_gravity: GRAVITY_UNITS.has(c.unit_gravity) ? c.unit_gravity : "sg",
    illustration: c.illustration !== false,
    illustration_theme: c.illustration_theme === "day" || c.illustration_theme === "night" ? c.illustration_theme : "auto",
    animations: c.animations !== false,
    show_abv: c.show_abv !== false,
    show_curve: c.show_curve !== false,
    show_batches: c.show_batches !== false,
    zoom: c.zoom !== false,
    title: c.title || "",
    temp_min: c.temp_min,
    temp_max: c.temp_max,
    entities: c.entities,
    batches: c.batches,
  };
}
