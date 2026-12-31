import { BEER_ICONS, beerScene, svgPath, zoomButton } from "./scene.js";
import { BEER_CSS } from "./styles.js";
import { cardSummary, discoverBatches, formatGravity, normalizeConfig } from "./model.js";
import { STRINGS } from "./i18n/strings.js";

const STAGE_ORDER = ["brewing", "primary", "dry_hop", "conditioning", "ready"];

export const beerWords = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let uidSeq = 0;

export class BeerCard extends HTMLElement {
  static getStubConfig() {
    return {
      layout: "cellar",
      batches: [
        {
          name: "IPA Citra",
          style: "IPA",
          og: 1.062,
          fg: 1.012,
          gravity: 1.018,
          temperature: 19.4,
          day: 6,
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
      if ((this.open || this._openFolds.size) && !ev.composedPath().includes(this)) {
        this.open = false;
        this._openFolds.clear();
        this._render();
      }
    };
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._content = null;
    if (this._config.zoom === false) this.open = false;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  connectedCallback() {
    document.addEventListener("click", this._onOutside);
    this._timer = setInterval(() => this._render(), 60_000);
    this._render();
  }

  disconnectedCallback() {
    document.removeEventListener("click", this._onOutside);
    clearInterval(this._timer);
    this._timer = null;
  }

  _fill(className, html) {
    const content = `${className}\n${html}`;
    if (content === this._content) return false;
    this._content = content;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      this.shadowRoot.innerHTML = `<style>${BEER_CSS}</style><ha-card class="${className}">${html}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => this._onClick(ev));
      return true;
    }
    card.className = className;
    card.innerHTML = html;
    return true;
  }

  _onClick(ev) {
    const zoom = ev.target.closest(".zoom");
    if (zoom) {
      ev.stopPropagation();
      this.open = !this.open;
      this._render();
      if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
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

  _lang() {
    return this._hass?.language || "en";
  }

  _t(key, vars) {
    const w = beerWords(this._hass);
    let str = w[key] ?? STRINGS.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }

  _plural(count, oneKey, otherKey) {
    const rule = new Intl.PluralRules(this._lang()).select(count);
    const tpl = this._t(rule === "one" ? oneKey : otherKey, { count });
    return tpl;
  }

  _curveSvg(batch) {
    const gh = batch.gravityHistory;
    const th = batch.tempHistory;
    const gMin = Math.min(...gh, batch.fg) - 0.002;
    const gMax = Math.max(...gh, batch.og) + 0.002;
    const tMin = Math.min(...th, batch.tempMin) - 1;
    const tMax = Math.max(...th, batch.tempMax) + 1;
    const pts = (arr, lo, hi) =>
      arr
        .map((v, i) => {
          const x = 6 + (i / Math.max(1, arr.length - 1)) * 448;
          const y = 70 - ((v - lo) / Math.max(0.001, hi - lo)) * 58;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");
    const gPts = pts(gh, gMin, gMax);
    const tPts = pts(th, tMin, tMax);
    const gLast = gPts.split(" ").pop().split(",");
    const tLast = tPts.split(" ").pop().split(",");
    return `<svg class="curve-svg" viewBox="0 0 460 84" aria-hidden="true">
      <rect x="0" y="24" width="460" height="22" fill="var(--ok)" fill-opacity="0.09"/>
      <polyline points="${gPts}" fill="none" stroke="var(--amber)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${gLast[0]}" cy="${gLast[1]}" r="3.2" fill="var(--amber)"/>
      <polyline points="${tPts}" fill="none" stroke="var(--cyan)" stroke-width="1.8" stroke-dasharray="4 2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${tLast[0]}" cy="${tLast[1]}" r="2.8" fill="var(--cyan)"/>
    </svg>`;
  }

  _sparkSvg(arr, color) {
    const lo = Math.min(...arr) - 0.001;
    const hi = Math.max(...arr) + 0.001;
    const pts = arr
      .map((v, i) => {
        const x = 2 + (i / Math.max(1, arr.length - 1)) * 176;
        const y = 24 - ((v - lo) / Math.max(0.001, hi - lo)) * 20;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    return `<svg class="spark-svg" viewBox="0 0 180 28" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  _cellarBody(batches, primary, cfg) {
    if (!primary) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const u = cfg.unit_gravity;
    const kpis = `<div class="kpis">
      ${cfg.show_abv ? `<div class="tile"><div class="kpi-label">${esc(this._t("abv_est"))}</div><div class="kpi-val accent">${primary.abv != null ? `${primary.abv.toFixed(1)} %` : "—"}</div><div class="kpi-sub">${esc(this._t("target"))} ${primary.targetAbv != null ? `${primary.targetAbv.toFixed(1)} %` : "—"}</div></div>` : ""}
      <div class="tile"><div class="kpi-label">${esc(this._t("gravity"))}</div><div class="kpi-val">${esc(formatGravity(primary.gravity, u))}</div><div class="kpi-sub">${esc(this._t("og"))} ${esc(formatGravity(primary.og, u))}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("temperature"))}</div><div class="kpi-val">${primary.temperature != null ? `${primary.temperature.toFixed(1)} °C` : "—"}</div><div class="kpi-sub">${primary.tempMin}–${primary.tempMax} °C</div></div>
    </div>`;
    const curve = cfg.show_curve
      ? `<div class="tile">
          <div class="curve-head"><strong>${esc(this._t("curve_7d"))}</strong><span class="curve-leg"><span><i style="background:var(--amber)"></i>${esc(this._t("gravity"))}</span><span><i style="background:var(--cyan)"></i>${esc(this._t("temperature"))}</span></span></div>
          ${this._curveSvg(primary)}
        </div>`
      : "";
    const list = cfg.show_batches
      ? `<div class="list">${batches
          .map((b) => {
            const pct = b.progress ?? 0;
            const stageTxt = this._t(`stage_${b.stage}`);
            return `<div class="tile tone-${b.tone}">
              <div class="tile-row">
                <div class="tile-icon">${svgPath(BEER_ICONS.flask)}</div>
                <div class="tile-main">
                  <div class="tile-top"><span class="tile-name">${esc(b.name)}</span><span class="sbadge">${esc(stageTxt)} · ${pct} %</span></div>
                  <div class="tile-sub">${esc(formatGravity(b.og, u))} → ${esc(formatGravity(b.gravity, u))}${b.temperature != null ? ` · ${b.temperature.toFixed(1)} °C` : ""}</div>
                  <div class="prog"><span style="width:${pct}%"></span></div>
                </div>
              </div>
            </div>`;
          })
          .join("")}</div>`
      : "";
    return `${kpis}${curve}${list}`;
  }

  _tanksBody(batches, primary, cfg) {
    if (!batches.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const u = cfg.unit_gravity;
    const selected = batches.find((b) => b.id === this._selectedId) || primary;
    const grid = `<div class="grid">${batches
      .map((b) => {
        const sel = selected && b.id === selected.id;
        return `<button type="button" class="tile tile-btn tone-${b.tone}${sel ? " selected" : ""}" data-batch="${esc(b.id)}">
          <div class="tile-top"><span class="tile-name">${esc(b.name)}</span><span class="sbadge">${esc(this._plural(b.day, "day_one", "day_other"))}</span></div>
          <div class="tile-sub">${esc(this._t(`stage_${b.stage}`))}</div>
          <div class="kv"><strong>${esc(formatGravity(b.gravity, u))}</strong><span>${b.temperature != null ? `${b.temperature.toFixed(1)} °C` : "—"}</span></div>
          ${this._sparkSvg(b.gravityHistory, "var(--c)")}
          ${cfg.show_abv ? `<div class="kpi-sub">${esc(this._t("abv_est"))} <strong>${b.abv != null ? `${b.abv.toFixed(1)} %` : "—"}</strong></div>` : ""}
        </button>`;
      })
      .join("")}</div>`;
    const open = this._openFolds.has("tank-detail");
    const detail = selected
      ? `<button type="button" class="fold-btn" data-fold="tank-detail" aria-expanded="${open}"><span>${esc(selected.name)}</span>${svgPath(BEER_ICONS.chevron)}</button>
         ${
           open
             ? `<div class="tile">
                 <div class="kv"><span>${esc(this._t("og"))} → ${esc(this._t("gravity"))} → ${esc(this._t("target"))}</span><strong>${esc(formatGravity(selected.og, u))} → ${esc(formatGravity(selected.gravity, u))} → ${esc(formatGravity(selected.fg, u))}</strong></div>
                 <div class="kv"><span>${esc(this._t("attenuation"))}</span><strong>${selected.attenuation != null ? `${selected.attenuation} %` : "—"}</strong></div>
                 ${selected.battery != null ? `<div class="kv"><span>${esc(this._t("battery"))}</span><strong>${Math.round(selected.battery)} %</strong></div>` : ""}
               </div>`
             : ""
         }`
      : "";
    return `${grid}${detail}`;
  }

  _journalBody(batches, primary, cfg) {
    if (!primary) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const u = cfg.unit_gravity;
    const curIdx = Math.max(0, STAGE_ORDER.indexOf(primary.stage));
    const fillPct = Math.round((curIdx / (STAGE_ORDER.length - 1)) * 80);
    const timeline = `<div class="tile">
      <div class="curve-head"><strong>${esc(this._t("stage_progress"))}</strong><span style="color:var(--amber)">${curIdx + 1} / ${STAGE_ORDER.length}</span></div>
      <div class="tl-row">
        <div class="tl-track"></div><div class="tl-fill" style="width:${fillPct}%"></div>
        ${STAGE_ORDER.map((s, i) => {
          const cls = i < curIdx ? "done" : i === curIdx ? "cur" : "";
          return `<div class="tl-step ${cls}"><div class="tl-dot">${i < curIdx ? "✓" : i === curIdx ? "•" : ""}</div><span class="tl-lbl">${esc(this._t(`stage_${s}`))}</span></div>`;
        }).join("")}
      </div>
    </div>`;
    const kpis = `<div class="kpis two">
      <div class="tile"><div class="kpi-label">${esc(this._t("gravity"))}</div><div class="kpi-val">${esc(formatGravity(primary.gravity, u))}</div><div class="kpi-sub">${esc(this._t("attenuation"))} ${primary.attenuation != null ? `${primary.attenuation} %` : "—"}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("abv_est"))}</div><div class="kpi-val accent">${primary.abv != null ? `${primary.abv.toFixed(1)} %` : "—"}</div><div class="kpi-sub">${primary.temperature != null ? `${primary.temperature.toFixed(1)} °C` : "—"}</div></div>
    </div>`;
    const curveOpen = this._openFolds.has("journal-curve");
    const curveFold = cfg.show_curve
      ? `<button type="button" class="fold-btn" data-fold="journal-curve" aria-expanded="${curveOpen}"><span>${esc(this._t("curve_7d"))}</span>${svgPath(BEER_ICONS.chevron)}</button>
         ${curveOpen ? `<div class="tile">${this._curveSvg(primary)}</div>` : ""}`
      : "";
    const past = batches.filter((b) => b.id !== primary.id);
    const pastOpen = this._openFolds.has("journal-past");
    const pastFold =
      cfg.show_batches && past.length
        ? `<button type="button" class="fold-btn" data-fold="journal-past" aria-expanded="${pastOpen}"><span>${esc(this._t("other_batches"))} (${past.length})</span>${svgPath(BEER_ICONS.chevron)}</button>
           ${
             pastOpen
               ? `<div class="list">${past
                   .map(
                     (b) => `<div class="tile tone-${b.tone}"><div class="tile-top"><span class="tile-name">${esc(b.name)}</span><span class="sbadge">${esc(this._t(`stage_${b.stage}`))}</span></div><div class="tile-sub">${b.abv != null ? `${b.abv.toFixed(1)} %` : "—"} · ${esc(formatGravity(b.gravity, u))}</div></div>`,
                   )
                   .join("")}</div>`
               : ""
           }`
        : "";
    return `${timeline}${kpis}${curveFold}${pastFold}`;
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const batches = discoverBatches(hass, cfg);
    const summary = cardSummary(batches);
    const primary = summary.primary;

    const title = cfg.title || (cfg.layout === "journal" && primary ? primary.name : this._t("card_title"));
    const sub = primary
      ? `${this._plural(primary.day, "day_one", "day_other")}${primary.abv != null ? ` · ${primary.abv.toFixed(1)} % ABV` : ""}`
      : this._t("empty");
    const pillTxt = this._t(summary.statusKey);

    const header = `<header class="banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${summary.tone}">
      ${cfg.illustration ? `${beerScene({ layout: cfg.layout, night, tone: summary.tone, animate: cfg.animations, uid: this._uid })}<div class="scrim"></div>` : ""}
      <div class="head">
        <div class="badge">${svgPath(BEER_ICONS.mug)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}
    </header>`;

    let body = "";
    if (!this.mini || this.open) {
      const inner =
        cfg.layout === "tanks"
          ? this._tanksBody(batches, primary, cfg)
          : cfg.layout === "journal"
            ? this._journalBody(batches, primary, cfg)
            : this._cellarBody(batches, primary, cfg);
      body = `<div class="body">${inner}</div>`;
    }

    const cls = `${dark ? "dark" : ""} tone-${summary.tone}`.trim();
    this._fill(cls, `${header}${body}`);
  }
}
