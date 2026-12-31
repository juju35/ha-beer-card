import { pickerDefine } from "../card-picker.js";
import { BeerCard } from "./card.js";
import { BeerCardEditor } from "./editor.js";
import { BeerMiniCard } from "./mini.js";

const BEER_CARD_VERSION = "__VERSION__";

pickerDefine("beer-card-editor", BeerCardEditor);
for (const [type, Card] of [
  ["beer-card", BeerCard],
  ["beer-mini-card", BeerMiniCard],
]) {
  pickerDefine(type, Card);
  (window.customCards ??= []).push({
    type,
    version: BEER_CARD_VERSION,
    name: type === "beer-card" ? "Home Brewery" : "Home Brewery Mini",
    preview: true,
    description: "Follow brewing batches, gravity, temperature curves and estimated alcohol content",
    documentationURL: "https://github.com/juju35/ha-beer-card",
  });
}

console.info(`%c HA-BEER-CARD %c v${BEER_CARD_VERSION} `, "background:#d97706;color:#fff;font-weight:700", "");
