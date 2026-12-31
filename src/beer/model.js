// Data model, auto-discovery, and brewing calculations for ha-beer-card.

const BREW_STAGES = ["brewing", "primary", "dry_hop", "conditioning", "ready"];
const GRAVITY_UNITS = new Set(["sg", "plato", "brix"]);
const LAYOUTS = new Set(["cellar", "tanks", "journal"]);

// Converts specific gravity (e.g. 1.052) to Degrees Plato or Brix.
export function formatGravity(sg, unit = "sg") {
  if (sg == null || !Number.isFinite(sg)) return "—";
  if (unit === "plato") {
    const plato = -616.868 + 1111.14 * sg - 630.272 * sg * sg + 135.997 * sg * sg * sg;
    return `${plato.toFixed(1)} °P`;
  }
  if (unit === "brix") {
    const brix = (((182.4601 * sg - 775.6821) * sg + 1262.7794) * sg - 669.5622);
    return `${brix.toFixed(1)} °Bx`;
  }
  return sg.toFixed(3);
}

// Standard ABV estimation: (OG - SG) * 131.25, clamped at 0.
export function calcAbv(og, sg) {
  if (!Number.isFinite(og) || !Number.isFinite(sg) || og <= 1) return null;
  return Math.max(0, Math.round((og - sg) * 131.25 * 10) / 10);
}

// Apparent attenuation percentage: (OG - SG) / (OG - 1) * 100.
export function calcAttenuation(og, sg) {
  if (!Number.isFinite(og) || !Number.isFinite(sg) || og <= 1) return null;
  return Math.max(0, Math.min(100, Math.round(((og - sg) / (og - 1)) * 100)));
}

// Progress percentage towards target final gravity (FG).
export function calcProgress(og, sg, fg) {
  if (!Number.isFinite(og) || !Number.isFinite(sg) || !Number.isFinite(fg) || og <= fg) return null;
  return Math.max(0, Math.min(100, Math.round(((og - sg) / (og - fg)) * 100)));
}

const num = (v) => {
  if (v == null || v === "unavailable" || v === "unknown") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// Normalizes Plato/Brix readings to Specific Gravity when unit indicates it.
function toSg(val, unit = "") {
  if (!Number.isFinite(val)) return null;
  const u = String(unit).toLowerCase();
  if (u.includes("plato") || u.includes("°p") || u.includes("brix") || u.includes("°bx")) {
    return 1 + val / (258.6 - (val / 258.2) * 227.1);
  }
  if (val > 1.5 && val < 40) {
    // Likely Plato/Brix without unit
    return 1 + val / (258.6 - (val / 258.2) * 227.1);
  }
  return val;
}

function isHiddenOrDiag(hass, entityId) {
  const reg = hass?.entities?.[entityId];
  if (!reg) return false;
  if (reg.hidden_by) return true;
  return reg.entity_category === "config" || reg.entity_category === "diagnostic";
}

// Auto-discovers hydrometers & fermentation sensors (Tilt, iSpindel, RAPT Pill, Brewfather, Plaato, generic).
export function discoverBatches(hass, config = {}) {
  const explicitBatches = Array.isArray(config.batches) ? config.batches : [];
  if (explicitBatches.length) {
    return explicitBatches.map((b, idx) => normalizeBatch(b, hass, idx));
  }

  const states = hass?.states || {};
  const explicitIds = Array.isArray(config.entities) ? config.entities : null;
  const candidateIds = explicitIds || Object.keys(states).filter((id) => {
    if (!id.startsWith("sensor.")) return false;
    if (isHiddenOrDiag(hass, id)) return false;
    const st = states[id];
    const attrs = st?.attributes || {};
    const text = `${id} ${attrs.friendly_name || ""} ${attrs.device_class || ""}`.toLowerCase();
    return /\b(tilt|ispindel|rapt|brewfather|plaato|hydrometer|ferment|gravity|beer|brew|wort)\b/.test(text);
  });

  // Group sensors by prefix/device_id when auto-discovered.
  const groups = new Map();
  for (const id of candidateIds) {
    const st = states[id];
    if (!st) continue;
    const attrs = st.attributes || {};
    const reg = hass?.entities?.[id];
    const key = reg?.device_id || id.replace(/^sensor\./, "").replace(/_(gravity|specific_gravity|sg|temperature|temp|abv|battery|rssi|angle|plato)$/, "");
    let g = groups.get(key);
    if (!g) {
      g = {
        id: key,
        name: (attrs.friendly_name || key).replace(/\s+(gravity|specific gravity|temperature|temp|abv|battery|rssi)$/i, "").trim(),
        stage: attrs.stage || "primary",
        og: num(attrs.og ?? attrs.original_gravity),
        fg: num(attrs.fg ?? attrs.target_gravity ?? attrs.final_gravity),
        tempMin: num(attrs.temp_min ?? config.temp_min) ?? 18,
        tempMax: num(attrs.temp_max ?? config.temp_max) ?? 22,
        day: num(attrs.day ?? attrs.fermentation_days),
        gravity: null,
        temperature: null,
        battery: null,
        rssi: null,
        lastChanged: st.last_changed || null,
        gravityEntity: null,
        tempEntity: null,
      };
      groups.set(key, g);
    }
    const lower = `${id} ${attrs.friendly_name || ""} ${attrs.device_class || ""} ${attrs.unit_of_measurement || ""}`.toLowerCase();
    const val = num(st.state);
    if (lower.includes("temp") || attrs.device_class === "temperature") {
      g.temperature = val;
      g.tempEntity = id;
    } else if (lower.includes("battery") || attrs.device_class === "battery") {
      g.battery = val;
    } else if (lower.includes("rssi") || attrs.device_class === "signal_strength") {
      g.rssi = val;
    } else if (lower.includes("gravity") || lower.includes("plato") || lower.includes("brix") || /\bsg\b/.test(lower) || (val != null && val >= 0.98 && val <= 1.15)) {
      g.gravity = toSg(val, attrs.unit_of_measurement);
      g.gravityEntity = id;
    }
    if (st.last_changed && (!g.lastChanged || st.last_changed > g.lastChanged)) {
      g.lastChanged = st.last_changed;
    }
  }

  return [...groups.values()].map((g, idx) => normalizeBatch(g, hass, idx));
}

function normalizeBatch(raw, hass, idx) {
  const states = hass?.states || {};
  const gState = raw.gravity_entity ? states[raw.gravity_entity] : null;
  const tState = raw.temperature_entity ? states[raw.temperature_entity] : null;

  const gravity = raw.gravity ?? (gState ? toSg(num(gState.state), gState.attributes?.unit_of_measurement) : null);
  const temperature = raw.temperature ?? (tState ? num(tState.state) : null);
  const og = num(raw.og) ?? 1.055;
  const fg = num(raw.fg) ?? 1.012;
  const tempMin = num(raw.temp_min ?? raw.tempMin) ?? 18;
  const tempMax = num(raw.temp_max ?? raw.tempMax) ?? 22;
  const stage = BREW_STAGES.includes(raw.stage) ? raw.stage : gravity != null && gravity <= fg + 0.002 ? "conditioning" : "primary";

  const abv = num(raw.abv) ?? calcAbv(og, gravity);
  const targetAbv = calcAbv(og, fg);
  const attenuation = calcAttenuation(og, gravity);
  const progress = stage === "ready" ? 100 : (calcProgress(og, gravity, fg) ?? 0);

  const alertTemp = temperature != null && stage !== "conditioning" && stage !== "ready" && (temperature < tempMin - 1 || temperature > tempMax + 1);
  const alertBatt = raw.battery != null && raw.battery < 15;
  const tone = alertTemp || alertBatt ? "alert" : stage === "ready" ? "ready" : stage === "conditioning" ? "cold" : gravity != null ? "fermenting" : "idle";

  const gravityHistory = Array.isArray(raw.gravity_history) && raw.gravity_history.length ? raw.gravity_history : buildCurve(og, gravity ?? og);
  const tempHistory = Array.isArray(raw.temp_history) && raw.temp_history.length ? raw.temp_history : buildTempCurve(temperature ?? 19.5);

  return {
    id: raw.id || `batch-${idx}`,
    name: raw.name || `Batch #${idx + 1}`,
    style: raw.style || "",
    stage,
    tone,
    og,
    fg,
    gravity,
    temperature,
    tempMin,
    tempMax,
    abv,
    targetAbv,
    attenuation,
    progress,
    day: num(raw.day) ?? (stage === "ready" ? 21 : 6),
    bottles: num(raw.bottles),
    battery: num(raw.battery),
    rssi: num(raw.rssi),
    lastChanged: raw.lastChanged || gState?.last_changed || tState?.last_changed || null,
    gravityEntity: raw.gravity_entity || raw.gravityEntity || null,
    tempEntity: raw.temperature_entity || raw.tempEntity || null,
    gravityHistory,
    tempHistory,
    alertTemp,
    alertBatt,
  };
}

function buildCurve(og, current) {
  const pts = [];
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const eased = 1 - (1 - t) ** 1.8;
    pts.push(Math.round((og - (og - current) * eased) * 1000) / 1000);
  }
  return pts;
}

function buildTempCurve(current) {
  const base = Math.round(current * 10) / 10;
  return [base - 0.3, base - 0.1, base + 0.2, base - 0.2, base + 0.1, base, base].map((v) => Math.round(v * 10) / 10);
}

export function cardSummary(batches) {
  if (!batches.length) {
    return { tone: "idle", statusKey: "status_idle", activeCount: 0, primary: null };
  }
  const alert = batches.find((b) => b.tone === "alert");
  const fermenting = batches.find((b) => b.tone === "fermenting");
  const cold = batches.find((b) => b.tone === "cold");
  const primary = alert || fermenting || cold || batches[0];
  const activeCount = batches.filter((b) => b.stage !== "ready").length;
  const tone = alert ? "alert" : fermenting ? "fermenting" : cold ? "cold" : "ready";
  const statusKey = alert ? "status_alert" : fermenting ? "status_fermenting" : cold ? "status_conditioning" : "status_ready";
  return { tone, statusKey, activeCount, primary };
}

export function normalizeConfig(config = {}) {
  return {
    layout: LAYOUTS.has(config.layout) ? config.layout : "cellar",
    unit_gravity: GRAVITY_UNITS.has(config.unit_gravity) ? config.unit_gravity : "sg",
    illustration: config.illustration !== false,
    illustration_theme: config.illustration_theme === "day" || config.illustration_theme === "night" ? config.illustration_theme : "auto",
    animations: config.animations !== false,
    show_abv: config.show_abv !== false,
    show_curve: config.show_curve !== false,
    show_batches: config.show_batches !== false,
    zoom: config.zoom !== false,
    title: config.title || "",
    entities: config.entities,
    batches: config.batches,
  };
}
