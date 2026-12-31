// Every capture of screenshots/: the stills (stills.mjs) and the GIFs (animations.mjs), each with its dark twin, all in
// English. The screenshots test reads it to flag a file of screenshots/ that no script produces any more.
const pair = (file, extra) => [
  { file, theme: "light", ...extra },
  { file: `${file}-dark`, theme: "dark", ...extra },
];

export const FULL = 480;
export const MINI = 412;

const IPA = { name: "Citra IPA", gravity_entity: "sensor.tilt_red_gravity", temperature_entity: "sensor.tilt_red_temperature", og: 1.062, fg: 1.012, temp_min: 18, temp_max: 21, start: "2026-12-14", stage: "primary" };
const STOUT = { name: "Oatmeal Stout", gravity_entity: "sensor.stout_gravity", temperature_entity: "sensor.stout_temperature", og: 1.056, fg: 1.014, start: "2026-12-05", stage: "conditioning" };
const SAISON = { name: "Farmhouse Saison", gravity_entity: "sensor.saison_gravity", temperature_entity: "sensor.saison_temperature", og: 1.054, fg: 1.006, temp_min: 20, temp_max: 26, start: "2026-12-17", stage: "primary" };
const BATCHES = [IPA, STOUT];

const card = (file, config, extra = {}) => pair(file, { tag: "beer-card", config: { batches: BATCHES, ...config }, ...extra });
const mini = (file, config, extra = {}) => pair(file, { tag: "beer-mini-card", width: MINI, config: { batches: BATCHES, ...config }, ...extra });

export const SHOTS = [
  ...card("cellar", {}),
  ...card("tanks", { layout: "tanks" }, { clicks: ['[data-fold="tank-detail"]'] }),
  ...card("journal", { layout: "journal" }, { clicks: ['[data-fold="journal-curve"]'] }),
  // A batch too warm, comes first and says why.
  ...card("alert", { batches: [IPA, SAISON] }),
  // Found from the sensors alone: no original gravity, so no alcohol.
  ...card("discovered", { batches: undefined, entities: ["sensor.tilt_red_gravity", "sensor.tilt_red_temperature"] }),
  ...mini("mini", {}),
  ...mini("mini-tanks", { layout: "tanks" }),
  ...mini("mini-journal", { layout: "journal" }),
  ...mini("mini-unavailable", {}, { config: { batches: [IPA] }, hass: { unavailable: true } }),
];

export const GIFS = [
  // CO2 rises in the carboy; the light of each fermenter at work blinks.
  { name: "banner-cellar", tag: "beer-card", width: 480, banner: true, config: { batches: BATCHES } },
  { name: "banner-tanks", tag: "beer-card", width: 480, banner: true, config: { layout: "tanks", batches: [IPA, SAISON] } },
];
