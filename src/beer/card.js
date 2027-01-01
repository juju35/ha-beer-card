import { keepInPlace } from "./keep-in-place.js";
import { BEER_ICONS, beerScene, svgPath, zoomButton } from "./scene.js";
import { BEER_CSS } from "./styles.js";
import { batchEntities, BREW_STAGES, cardSummary, discoverBatches, findBatches, gravityIn, normalizeConfig, statusKey, toSg } from "./model.js";
import { ensureHistory, historyOf, historyPoints, unwatchHistory, watchHistory } from "./history.js";
import { STRINGS } from "./i18n/strings.js";

export const beerWords = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

// A temperature in whole °C, for the drawing of the header.
const celsius = (value, unit) => (value == null ? null : Math.round(/F/i.test(unit) ? (value - 32) / 1.8 : value));

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let uidSeq = 0;
const REDUCED = window.matchMedia?.("(prefers-reduced-motion: reduce)");

// The number format of the user's profile, or the one of the language.
const NUMBER_LOCALES = { comma_decimal: "en-US", decimal_comma: "de", space_comma: "fr", none: "en-US" };
const numberLocale = (hass) => {
  const f = hass?.locale?.number_format;
  if (f === "system") return undefined;
  return NUMBER_LOCALES[f] || hass?.language || "en";
};

const share = (v, lo, hi) => (v - lo) / Math.max(1e-6, hi - lo);

export class BeerCard extends HTMLElement {
  // What the sensors already give, or an example to fill in.
  static getStubConfig(hass) {
    if (discoverBatches(hass).length) return { layout: "cellar" };
    const start = new Date(Date.now() - 5 * 86_400_000);
    const two = (n) => String(n).padStart(2, "0");
    return {
      layout: "cellar",
      batches: [
        {
          name: "IPA Citra",
          og: 1.062,
          fg: 1.012,
          gravity: 1.018,
          temperature: 19.4,
          start: `${start.getFullYear()}-${two(start.getMonth() + 1)}-${two(start.getDate())}`,
          stage: "primary",
        },
      ],
    };
  }

  static getConfigElement() {
    return document.createElement("beer-card-editor");
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._uid = `bc${++uidSeq}`;
    this._content = null;
    this._selectedId = null;
    this._openFolds = new Set();
    this.open = false;
    this._onOutside = (ev) => {
      const path = ev.composedPath();
      if (!(this.open || this._openFolds.size) || path.includes(this)) return;
      keepInPlace(this, path[0], () => {
        this.open = false;
        this._openFolds.clear();
        this._render();
      });
    };
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._content = null;
    this._hassSig = null;
    this._found = null;
    if (this._config.zoom === false) this.open = false;
    this._render();
  }

  // The batches found are kept: the sensors are searched again when the registry changes, or after 5 s.
  _sources() {
    const hass = this._hass;
    if (!hass) return findBatches(null, this._config);
    const now = Date.now();
    if (!this._found || this._foundReg !== hass?.entities || now - this._foundAt >= 5000) {
      this._foundReg = hass?.entities;
      this._foundAt = now;
      this._found = findBatches(hass, this._config);
    }
    return this._found;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const ids = this._sources().flatMap(batchEntities);
    const sig = [hass?.language, Boolean(hass?.themes?.darkMode), ...ids.map((id) => hass?.states?.[id])];
    if (this._hassSig && sig.length === this._hassSig.length && sig.every((v, i) => v === this._hassSig[i])) return;
    this._hassSig = sig;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  connectedCallback() {
    // Captured: the buttons of the other cards keep their clicks to themselves.
    document.addEventListener("click", this._onOutside, true);
    // The day of a batch, and its history asked again, while the card is on screen.
    this._timer = setInterval(() => this._visible && this._render(), 60_000);
    watchHistory(this);
    if (typeof IntersectionObserver === "function") {
      this._io = new IntersectionObserver((entries) => {
        const seen = entries.at(-1).isIntersecting;
        if (seen === this._visible) return;
        this._visible = seen;
        if (seen) this._render();
      });
      this._io.observe(this);
    } else this._visible = true;
    this._render();
  }

  // Back on the page, the card is folded again.
  disconnectedCallback() {
    document.removeEventListener("click", this._onOutside, true);
    clearInterval(this._timer);
    this._timer = null;
    unwatchHistory(this);
    this._io?.disconnect();
    this._io = null;
    this._visible = false;
    this.open = false;
    this._openFolds.clear();
  }

  // Four parts, each written again only when it changes: a new figure in the body leaves the scene, and its animations,
  // alone. `look` is the class of the header, `art` its scene, `head` its title and buttons, `body` what is below.
  _fill(className, parts) {
    const before = this._content ?? {};
    const after = { className, ...parts };
    if (Object.keys(after).every((k) => after[k] === before[k])) return false;
    this._content = after;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      const part = (name) => `<div class="part" data-part="${name}"></div>`;
      this.shadowRoot.innerHTML = `<style>.part { display: contents; }${BEER_CSS}</style><ha-card><header>${part("art")}${part("head")}</header>${part("body")}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => this._onClick(ev));
    }
    // A button written again: the one that had the focus gets it back, or the one now in its place.
    const FOCUSABLE = "button, [tabindex]";
    const focused = this.shadowRoot.activeElement;
    const at = focused ? [...card.querySelectorAll(FOCUSABLE)].indexOf(focused) : -1;
    const key = (el) => `${el.getAttribute("class")}|${JSON.stringify(el.dataset)}`;
    if (className !== before.className) card.className = className;
    if (after.look !== before.look) card.querySelector("header").className = after.look;
    for (const name of ["art", "head", "body"]) {
      if (after[name] !== before[name]) card.querySelector(`[data-part="${name}"]`).innerHTML = after[name];
    }
    if (at >= 0 && !focused.isConnected) {
      const all = [...card.querySelectorAll(FOCUSABLE)];
      const same = all.find((el) => key(el) === key(focused));
      (same || all[Math.min(at, all.length - 1)])?.focus({ preventScroll: true });
    }
    return true;
  }

  _onClick(ev) {
    const zoom = ev.target.closest(".zoom");
    if (zoom) {
      ev.stopPropagation();
      this.open = !this.open;
      this._render();
      return;
    }
    const fold = ev.target.closest("[data-fold]");
    if (fold) {
      const key = fold.dataset.fold;
      if (this._openFolds.has(key)) this._openFolds.delete(key);
      else this._openFolds.add(key);
      this._render();
      return;
    }
    const pick = ev.target.closest("[data-batch]");
    if (pick) {
      this._selectedId = pick.dataset.batch;
      this._render();
    }
  }

  _t(key, vars) {
    const w = beerWords(this._hass);
    let str = w[key] ?? STRINGS.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }

  _num(v, digits) {
    // No « -0 »
    const n = Number(v.toFixed(digits)) + 0;
    return n.toLocaleString(numberLocale(this._hass), { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false });
  }

  _gravity(sg) {
    const unit = this._config.unit_gravity;
    const v = gravityIn(sg, unit);
    if (v == null) return "—";
    return unit === "sg" ? this._num(v, 3) : `${this._num(v, 1)} ${unit === "plato" ? "°P" : "°Bx"}`;
  }

  _temp(v, unit) {
    return v == null ? "—" : `${this._num(v, 1)} ${unit}`;
  }

  _percent(v, digits = 1) {
    return v == null ? "—" : `${this._num(v, digits)} %`;
  }

  // The temperature wanted, as far as it is known.
  _range(b) {
    const n = (v) => this._num(v, Number.isInteger(v) ? 0 : 1);
    if (b.tempMin != null && b.tempMax != null) return `${n(b.tempMin)}–${n(b.tempMax)} ${b.tempUnit}`;
    if (b.tempMin != null) return `≥ ${n(b.tempMin)} ${b.tempUnit}`;
    return b.tempMax != null ? `≤ ${n(b.tempMax)} ${b.tempUnit}` : "";
  }

  _stage(b) {
    return this._t(b.stage ? `stage_${b.stage}` : statusKey(b));
  }

  _day(b) {
    return b.day == null ? "" : this._t("day", { count: b.day });
  }

  // The readings of the last 7 days: null while they load, empty when there are none.
  _history(b) {
    const ids = [b.gravityEntity, b.tempEntity].filter(Boolean);
    if (this._visible && this._hass) ensureHistory(this._hass, ids);
    const points = (id, key, convert) => (id ? historyPoints(historyOf(id), key, convert) : []);
    const number = (v) => (v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
    return {
      gravity: points(b.gravityEntity, `sg|${b.gravityUnit}`, (v) => toSg(v, b.gravityUnit)),
      temperature: points(b.tempEntity, "number", number),
    };
  }

  _curveSvg(b) {
    const { gravity, temperature } = this._history(b);
    const g = gravity || [];
    const t = temperature || [];
    const loading = !gravity || !temperature;
    const line = (pts, lo, hi) => pts.map(([x, v]) => `${(6 + x * 448).toFixed(1)},${(72 - share(v, lo, hi) * 60).toFixed(1)}`);
    const draw = (coords, color, width, dash) => {
      if (!coords.length) return "";
      const [x, y] = coords.at(-1).split(",");
      return `<polyline points="${coords.join(" ")}" fill="none" stroke="var(${color})" stroke-width="${width}"${dash} stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="3" fill="var(${color})"/>`;
    };
    const span = (values, margin) => [Math.min(...values) - margin, Math.max(...values) + margin];
    const [gLo, gHi] = span([...g.map((p) => p[1]), ...(b.fg != null && g.length ? [b.fg] : [])], 0.002);
    const [tLo, tHi] = span([...t.map((p) => p[1]), ...[b.tempMin, b.tempMax].filter((v) => v != null)], 1);
    let band = "";
    if (t.length && (b.tempMin != null || b.tempMax != null)) {
      const y = (v) => 72 - share(v, tLo, tHi) * 60;
      const top = b.tempMax == null ? 6 : y(b.tempMax);
      const bottom = b.tempMin == null ? 78 : y(b.tempMin);
      band = `<rect x="0" y="${top.toFixed(1)}" width="460" height="${Math.max(1, bottom - top).toFixed(1)}" fill="var(--ok)" fill-opacity="0.09"/>`;
    }
    const none = !loading && !g.length && !t.length;
    return `<div class="curve">
      <svg class="curve-svg" viewBox="0 0 460 84" aria-hidden="true">${band}${draw(line(g, gLo, gHi), "--amber", 2.2, "")}${draw(line(t, tLo, tHi), "--cyan", 1.8, ' stroke-dasharray="4 2"')}</svg>
      ${none ? `<div class="curve-none">${esc(this._t("no_history"))}</div>` : ""}
    </div>`;
  }

  _curveHead() {
    return `<span class="curve-leg"><span><i style="background:var(--amber)"></i>${esc(this._t("gravity"))}</span><span><i style="background:var(--cyan)"></i>${esc(this._t("temperature"))}</span></span>`;
  }

  _sparkSvg(b) {
    const pts = this._history(b).gravity || [];
    const values = pts.map((p) => p[1]);
    const lo = Math.min(...values) - 0.001;
    const hi = Math.max(...values) + 0.001;
    const coords = pts.map(([x, v]) => `${(2 + x * 176).toFixed(1)},${(24 - share(v, lo, hi) * 20).toFixed(1)}`).join(" ");
    return `<svg class="spark-svg" viewBox="0 0 180 28" preserveAspectRatio="none" aria-hidden="true">${coords ? `<polyline points="${coords}" fill="none" stroke="var(--c)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</svg>`;
  }

  _kpi(label, value, sub, accent = "") {
    return `<div class="tile"><div class="kpi-label">${esc(label)}</div><div class="kpi-val${accent}">${esc(value)}</div><div class="kpi-sub">${esc(sub) || "&nbsp;"}</div></div>`;
  }

  _abvKpi(b, sub) {
    return this._config.show_abv ? this._kpi(this._t("abv_est"), this._percent(b.abv), sub, " accent") : "";
  }

  _batchTile(b) {
    const pct = b.progress;
    const badge = [this._stage(b), pct == null ? "" : this._percent(pct, 0)].filter(Boolean).join(" · ");
    const gravity = b.og == null ? this._gravity(b.gravity) : `${this._gravity(b.og)} → ${this._gravity(b.gravity)}`;
    const sub = [gravity, b.temperature == null ? "" : this._temp(b.temperature, b.tempUnit), this._day(b)].filter(Boolean).join(" · ");
    return `<div class="tile tone-${b.tone}">
      <div class="tile-row">
        <div class="tile-icon">${svgPath(BEER_ICONS.flask)}</div>
        <div class="tile-main">
          <div class="tile-top"><span class="tile-name">${esc(b.name)}</span><span class="sbadge">${esc(badge)}</span></div>
          <div class="tile-sub">${esc(sub)}</div>
          ${pct == null ? "" : `<div class="prog"><span style="width:${pct}%"></span></div>`}
        </div>
      </div>
    </div>`;
  }

  _fold(key, label, content) {
    const open = this._openFolds.has(key);
    return `<button type="button" class="fold-btn" data-fold="${key}" aria-expanded="${open}"><span>${esc(label)}</span>${svgPath(BEER_ICONS.chevron)}</button>${open ? content() : ""}`;
  }

  _cellarBody(batches, primary, cfg) {
    const target = primary.targetAbv == null ? "" : `${this._t("target")} ${this._percent(primary.targetAbv)}`;
    const og = primary.og == null ? "" : `${this._t("og")} ${this._gravity(primary.og)}`;
    const kpis = `<div class="kpis${cfg.show_abv ? "" : " two"}">
      ${this._abvKpi(primary, target)}
      ${this._kpi(this._t("gravity"), this._gravity(primary.gravity), og)}
      ${this._kpi(this._t("temperature"), this._temp(primary.temperature, primary.tempUnit), this._range(primary))}
    </div>`;
    const curve = cfg.show_curve ? `<div class="tile"><div class="curve-head"><strong>${esc(this._t("curve_7d"))}</strong>${this._curveHead()}</div>${this._curveSvg(primary)}</div>` : "";
    const list = cfg.show_batches ? `<div class="list">${batches.map((b) => this._batchTile(b)).join("")}</div>` : "";
    return `${kpis}${curve}${list}`;
  }

  _tanksBody(batches, primary, cfg) {
    const selected = batches.find((b) => b.id === this._selectedId) || primary;
    const tank = (b) => `<button type="button" class="tile tile-btn tone-${b.tone}${b.id === selected.id ? " selected" : ""}" data-batch="${esc(b.id)}" aria-pressed="${b.id === selected.id}">
          <div class="tile-top"><span class="tile-name">${esc(b.name)}</span><span class="sbadge">${esc(this._day(b) || this._stage(b))}</span></div>
          <div class="tile-sub">${esc(this._stage(b))}</div>
          <div class="kv"><strong>${esc(this._gravity(b.gravity))}</strong><span>${esc(this._temp(b.temperature, b.tempUnit))}</span></div>
          ${cfg.show_curve ? this._sparkSvg(b) : ""}
          ${cfg.show_abv ? `<div class="kpi-sub">${esc(this._t("abv_est"))} <strong>${esc(this._percent(b.abv))}</strong></div>` : ""}
        </button>`;
    const shown = cfg.show_batches ? batches : [selected];
    const row = (label, value) => `<div class="kv"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
    const range = this._range(selected);
    const detail = () => `<div class="tile">
        ${row(`${this._t("og")} → ${this._t("gravity")} → ${this._t("target")}`, [selected.og, selected.gravity, selected.fg].map((v) => this._gravity(v)).join(" → "))}
        ${row(this._t("attenuation"), this._percent(selected.attenuation, 0))}
        ${range ? row(this._t("temperature"), `${this._temp(selected.temperature, selected.tempUnit)} (${range})`) : ""}
        ${selected.battery != null ? row(this._t("battery"), this._percent(selected.battery, 0)) : ""}
      </div>`;
    return `<div class="grid">${shown.map(tank).join("")}</div>${this._fold("tank-detail", selected.name, detail)}`;
  }

  _journalBody(batches, primary, cfg) {
    const current = BREW_STAGES.indexOf(primary.stage);
    const step = (s, i) => {
      const cls = i < current ? "done" : i === current ? "cur" : "";
      return `<div class="tl-step ${cls}"><div class="tl-dot">${i < current ? "✓" : i === current ? "•" : ""}</div><span class="tl-lbl">${esc(this._t(`stage_${s}`))}</span></div>`;
    };
    // Without its stage, a batch has no timeline.
    const timeline =
      current < 0
        ? ""
        : `<div class="tile">
      <div class="curve-head"><strong>${esc(this._t("stage_progress"))}</strong><span class="tl-count">${current + 1} / ${BREW_STAGES.length}</span></div>
      <div class="tl-row">
        <div class="tl-track"></div><div class="tl-fill" style="width:${(current / (BREW_STAGES.length - 1)) * 80}%"></div>
        ${BREW_STAGES.map(step).join("")}
      </div>
    </div>`;
    const attenuation = primary.attenuation == null ? "" : `${this._t("attenuation")} ${this._percent(primary.attenuation, 0)}`;
    const kpis = `<div class="kpis two">
      ${this._kpi(this._t("gravity"), this._gravity(primary.gravity), attenuation)}
      ${cfg.show_abv ? this._abvKpi(primary, primary.temperature == null ? "" : this._temp(primary.temperature, primary.tempUnit)) : this._kpi(this._t("temperature"), this._temp(primary.temperature, primary.tempUnit), this._range(primary))}
    </div>`;
    const curve = cfg.show_curve ? this._fold("journal-curve", this._t("curve_7d"), () => `<div class="tile"><div class="curve-head">${this._curveHead()}</div>${this._curveSvg(primary)}</div>`) : "";
    const others = batches.filter((b) => b.id !== primary.id);
    const list =
      cfg.show_batches && others.length
        ? this._fold("journal-past", `${this._t("other_batches")} (${others.length})`, () => `<div class="list">${others.map((b) => this._batchTile(b)).join("")}</div>`)
        : "";
    return `${timeline}${kpis}${curve}${list}`;
  }

  // Under the title: what is wrong, or else the day and the alcohol.
  _subtitle(b, title) {
    if (!b) return this._t("empty");
    const parts = b.tone === "alert" && b.name !== title ? [b.name] : [];
    if (b.alertTemp) parts.push(this._temp(b.temperature, b.tempUnit));
    if (b.alertBatt) parts.push(`${this._t("battery")} ${this._percent(b.battery, 0)}`);
    if (b.tone === "alert") return parts.join(" · ");
    if (b.day != null) parts.push(this._day(b));
    if (this._config.show_abv && b.abv != null) parts.push(`${this._t("abv_est")} ${this._percent(b.abv)}`);
    if (!parts.length) parts.push(b.gravity == null ? b.name : `${this._t("gravity")} ${this._gravity(b.gravity)}`);
    return parts.join(" · ");
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const batches = discoverBatches(hass, cfg, Date.now(), this._sources());
    const summary = cardSummary(batches);
    const primary = summary.primary;

    const title = cfg.title || (cfg.layout === "journal" && primary ? primary.name : this._t("card_title"));
    const sub = this._subtitle(primary, title);
    const pillTxt = this._t(summary.statusKey);

    const look = `banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${summary.tone}`;
    const art = cfg.illustration ? `${beerScene({ night, uid: this._uid, kettles: batches.slice(0, 2).map((b) => ({ temperature: celsius(b.temperature, b.tempUnit), lamp: b.tone })), animate: cfg.animations && !REDUCED?.matches })}<div class="scrim"></div>` : "";
    const head = `<div class="head">
        <div class="badge">${svgPath(BEER_ICONS.mug)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}`;

    let body = "";
    if (!this.mini || this.open) {
      const draw = { cellar: "_cellarBody", tanks: "_tanksBody", journal: "_journalBody" }[cfg.layout];
      const inner = primary ? this[draw](batches, primary, cfg) : `<div class="empty">${esc(this._t("empty"))}</div>`;
      body = `<div class="body">${inner}</div>`;
    }

    const cls = `${dark ? "dark" : ""} tone-${summary.tone}`.trim();
    this._fill(cls, { look, art, head, body });
  }
}
