// Three batches as Home Assistant gives them: an IPA fermenting with a Tilt, a stout resting, a saison that got too warm.
export const NOW = Date.parse("2026-12-19T18:00:00Z");

const DAY = 86_400_000;

// A gravity falling from `og` to `now` since `days` days, and a steady temperature, one reading an hour.
const fall = (og, now, days, from = 7) => (t) => {
  const age = days - from + from * t;
  if (age < 0) return null;
  const k = (x) => 1 / (1 + Math.exp(-1.5 * (x - 2.2)));
  return og - ((og - now) * (k(age) - k(0))) / (k(days) - k(0));
};
const steady = (now, swing) => (t) => now + swing * Math.sin(t * 23) * (1 - t) + swing * 0.5 * Math.sin(t * 61) * (1 - t);

const SENSORS = {
  "sensor.tilt_red_gravity": { name: "Tilt Red Gravity", unit: "SG", value: 1.018, digits: 3, curve: fall(1.062, 1.018, 6) },
  "sensor.tilt_red_temperature": { name: "Tilt Red Temperature", unit: "°C", device_class: "temperature", value: 19.4, digits: 1, curve: steady(19.4, 0.8) },
  "sensor.stout_gravity": { name: "Stout Gravity", unit: "SG", value: 1.014, digits: 3, curve: fall(1.056, 1.014, 15) },
  "sensor.stout_temperature": { name: "Stout Temperature", unit: "°C", device_class: "temperature", value: 12.2, digits: 1, curve: steady(12.2, 0.4) },
  "sensor.saison_gravity": { name: "Saison Gravity", unit: "SG", value: 1.031, digits: 3, curve: fall(1.054, 1.031, 3) },
  "sensor.saison_temperature": { name: "Saison Temperature", unit: "°C", device_class: "temperature", value: 27.6, digits: 1, curve: (t) => 23 + 4.6 * t * t },
};

export const mockHass = ({ dark = false, unavailable = false } = {}) => {
  const states = {};
  for (const [id, s] of Object.entries(SENSORS)) {
    states[id] = {
      entity_id: id,
      state: unavailable ? "unavailable" : String(s.value),
      attributes: { friendly_name: s.name, unit_of_measurement: s.unit, ...(s.device_class ? { device_class: s.device_class } : {}) },
      last_changed: new Date(NOW).toISOString(),
    };
  }
  return {
    language: "en",
    locale: { language: "en", number_format: "language" },
    themes: { darkMode: dark },
    config: { unit_system: { temperature: "°C" } },
    states,
    entities: {},
    devices: {},
    callWS: async ({ entity_ids }) =>
      Object.fromEntries(
        entity_ids.map((id) => {
          const rows = [];
          for (let h = 0; h <= 168; h++) {
            const v = SENSORS[id]?.curve(h / 168);
            if (v != null) rows.push({ s: v.toFixed(SENSORS[id].digits), lu: (NOW - 7 * DAY + h * 3_600_000) / 1000 });
          }
          return [id, rows];
        }),
      ),
  };
};
