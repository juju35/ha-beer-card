import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { bundle } from "../scripts/bundle.mjs";

export const source = bundle("src/index.js");
export const distCode = readFileSync(new URL("../dist/beer-card.js", import.meta.url), "utf8");

const file = new URL(`../report/assembled-${process.pid}.mjs`, import.meta.url);
mkdirSync(new URL(".", file), { recursive: true });
writeFileSync(
  file,
  `
const HTMLElement = class {};
const customElements = { define() {} };
const window = {};
const document = { addEventListener() {}, removeEventListener() {} };
${source}
export {
  calcAbv,
  calcAttenuation,
  calcProgress,
  gravityIn,
  toSg,
  dayOf,
  historyPoints,
  batchEntities,
  discoverBatches,
  findBatches,
  cardSummary,
  normalizeConfig,
  beerScene,
  BEER_CSS,
  STRINGS,
  BeerCard,
  BeerMiniCard,
  BeerCardEditor,
};
`,
);
export const mod = await import(file.href);
