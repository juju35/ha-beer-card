import { beerWords } from "./card.js";

export class BeerCardEditor extends HTMLElement {
  set hass(h) {
    this._hass = h;
    if (this.form) this.form.hass = h;
    if (this._lastLang !== h?.language) this.render();
  }

  setConfig(c) {
    this._config = c;
    this.render();
  }

  render() {
    if (!this._hass || !this._config) return;
    this._lastLang = this._hass.language;
    const t = beerWords(this._hass);
    if (!this.form) {
      this.form = document.createElement("ha-form");
      this.append(this.form);
      this.form.addEventListener("value-changed", (e) =>
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: { ...this._config, ...e.detail.value } },
            bubbles: true,
            composed: true,
          }),
        ),
      );
    }
    this.form.hass = this._hass;
    this.form.data = {
      layout: "cellar",
      unit_gravity: "sg",
      illustration: true,
      illustration_theme: "auto",
      animations: true,
      show_abv: true,
      show_curve: true,
      show_batches: true,
      ...(this.mini ? { zoom: true } : {}),
      ...this._config,
    };
    this.form.computeLabel = (field) => t[`ed_${field.name}`] || t[field.name] || field.name;
    const select = (name, values, prefix = "") => ({
      name,
      selector: { select: { options: values.map((value) => ({ value, label: t[prefix + value] || value })) } },
    });
    this.form.schema = [
      { name: "title", selector: { text: {} } },
      select("layout", ["cellar", "tanks", "journal"], "layout_"),
      select("unit_gravity", ["sg", "plato", "brix"], "unit_"),
      { name: "illustration", selector: { boolean: {} } },
      select("illustration_theme", ["auto", "day", "night"], "theme_"),
      { name: "animations", selector: { boolean: {} } },
      { name: "show_abv", selector: { boolean: {} } },
      { name: "show_curve", selector: { boolean: {} } },
      { name: "show_batches", selector: { boolean: {} } },
      ...(this.mini ? [{ name: "zoom", selector: { boolean: {} } }] : []),
    ];
  }
}
