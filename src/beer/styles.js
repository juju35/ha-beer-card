export const BEER_CSS = `
:host {
  display: block;
  --accent: #d97706;
  --ink: var(--primary-text-color, #1c222b);
  --muted: var(--secondary-text-color, #5a6577);
  --ok: var(--success-color, #1b8a4b);
  --amber: var(--warning-color, #c26d05);
  --cyan: var(--info-color, #0b8ba0);
  --red: var(--error-color, #c9332b);
  --idle: var(--disabled-text-color, #6b7280);
  font: 14px system-ui, -apple-system, sans-serif;
  color: var(--ink);
}
ha-card {
  display: block;
  overflow: hidden;
  position: relative;
  container: beercard / inline-size;
}
:host::before { content: ""; display: grid; grid-template-columns: minmax(0, 400px); height: 0; }
.dark {
  --ok: #3fbf74;
  --amber: #f0a030;
  --cyan: #38c2d6;
  --red: #f26b63;
  --idle: #8b949e;
}
.tone-fermenting { --c: var(--amber); }
.tone-cold { --c: var(--cyan); }
.tone-ready { --c: var(--ok); }
.tone-alert { --c: var(--red); }
.tone-idle { --c: var(--idle); }
.icon { width: 18px; height: 18px; fill: currentColor; flex: none; }

/* ── Illustrated 90 px header ── */
.banner {
  position: relative;
  height: 90px;
  overflow: hidden;
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 10px;
}
.banner .scene {
  position: absolute;
  inset: 0 0 auto auto;
  width: max(100%, 520px);
  height: 90px;
  display: block;
  pointer-events: none;
}
/* On a narrow card, what stands at the left of the scene would pass under the title; then what matters moves to the right. */
@container beercard (max-width: 480px) {
  .scene .wide { display: none; }
}
@container beercard (max-width: 420px) {
  .scene .far { display: none; }
  .scene .near { transform: translateX(24px); }
}
/* It stops above the ground bar, which keeps one plain colour. */
.banner .scrim {
  position: absolute;
  inset: 0 0 8px;
  background: linear-gradient(90deg, rgba(255,255,255,.95) 0%, rgba(255,255,255,.8) 38%, rgba(255,255,255,0) 62%);
  pointer-events: none;
}
.banner.night .scrim {
  background: linear-gradient(90deg, rgba(28,33,40,.95) 0%, rgba(28,33,40,.8) 38%, rgba(28,33,40,0) 62%);
}
.banner.plain {
  height: auto;
  padding: 12px;
  background: transparent;
}
.banner.plain .scrim { display: none; }
.head {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  max-width: 72%;
  padding-bottom: 6px;
}
.banner.plain .head { max-width: 100%; padding-bottom: 0; flex: 1; }
.badge {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  flex: none;
  display: grid;
  place-items: center;
  color: var(--c, var(--accent));
  background: color-mix(in srgb, var(--c, var(--accent)) 16%, transparent);
}
.badge .icon { width: 22px; height: 22px; }
.titles { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.trow { display: flex; align-items: center; gap: 7px; min-width: 0; }
.name {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.sub {
  font-size: 12px;
  line-height: 1.3;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
  white-space: nowrap;
  flex: none;
  background: color-mix(in srgb, var(--c, var(--accent)) 18%, rgba(255,255,255,.78));
  color: color-mix(in srgb, var(--c, var(--accent)) 72%, #0d2a45);
}
.night .pill {
  background: color-mix(in srgb, var(--c, var(--accent)) 28%, rgba(8,18,38,.55));
  color: color-mix(in srgb, var(--c, var(--accent)) 45%, #ffffff);
}
.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--c, var(--accent)); flex: none; }

/* ── Mini card zoom button ── */
.zoom {
  all: unset;
  position: absolute;
  z-index: 2;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  cursor: pointer;
  color: #33506b;
  background: rgba(255,255,255,.55);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}
.night .zoom {
  color: #ffffff;
  background: rgba(255,255,255,.12);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.2);
}
.zoom:hover { background: rgba(255,255,255,.75); }
.night .zoom:hover { background: rgba(255,255,255,.22); }
.zoom .icon { width: 16px; height: 16px; }
.zoom:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }

/* ── Body & calm tiles (10 px radius, no filled buttons) ── */
.body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; }
.kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.kpis.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.tile {
  background: color-mix(in srgb, var(--ink) 4%, transparent);
  border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent);
  border-radius: 10px;
  padding: 9px 10px;
  min-width: 0;
}
.tile.selected { border-color: color-mix(in srgb, var(--accent) 50%, transparent); }
.tile-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tile-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  flex: none;
  display: grid;
  place-items: center;
  color: var(--c, var(--accent));
  background: color-mix(in srgb, var(--c, var(--accent)) 15%, transparent);
}
.tile-icon .icon { width: 16px; height: 16px; }
.tile-main { flex: 1; min-width: 0; }
.tile-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.tile-name { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile-sub { font-size: 12px; color: var(--muted); margin-top: 2px; }
.sbadge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
  flex: none;
  color: color-mix(in srgb, var(--c, var(--accent)) 65%, var(--ink));
  background: color-mix(in srgb, var(--c, var(--accent)) 14%, transparent);
}
.kpi-label { font-size: 12px; color: var(--muted); }
.kpi-val { font-size: 15px; font-weight: 700; margin-top: 1px; font-variant-numeric: tabular-nums; }
.kpi-val.accent { color: var(--accent); }
.kpi-sub { font-size: 12px; color: var(--muted); margin-top: 1px; }
.prog { height: 5px; border-radius: 999px; background: color-mix(in srgb, var(--ink) 10%, transparent); margin-top: 6px; overflow: hidden; }
.prog > span { display: block; height: 100%; border-radius: 999px; background: var(--c, var(--accent)); }
.curve-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; margin-bottom: 6px; }
.curve-leg { display: flex; align-items: center; gap: 10px; color: var(--muted); font-size: 12px; }
.curve-leg i { display: inline-block; width: 9px; height: 2.5px; border-radius: 2px; vertical-align: middle; margin-right: 4px; }
.curve-svg, .spark-svg { width: 100%; height: auto; display: block; }
.spark-svg { height: 28px; margin: 4px 0; }
.curve { position: relative; }
.curve-none { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; font-size: 12px; color: var(--muted); }

/* ── Timeline (journal layout) ── */
.tl-row { position: relative; display: flex; align-items: flex-start; justify-content: space-between; padding-top: 4px; }
.tl-track { position: absolute; left: 10%; right: 10%; top: 13px; height: 2px; background: color-mix(in srgb, var(--ink) 12%, transparent); }
.tl-fill { position: absolute; left: 10%; top: 13px; height: 2px; background: var(--ok); }
.tl-step { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; width: 20%; text-align: center; }
.tl-dot { width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; font-size: 11px; font-weight: 700;
          background: var(--card-background-color, #fff); border: 1.5px solid color-mix(in srgb, var(--ink) 22%, transparent); color: var(--muted); }
.tl-step.done .tl-dot { border-color: var(--ok); color: var(--ok); }
.tl-step.cur .tl-dot { border-color: var(--amber); border-width: 2px; color: var(--amber); }
.tl-count { color: color-mix(in srgb, var(--amber) 65%, var(--ink)); }
.tl-lbl { font-size: 11px; color: var(--muted); line-height: 1.2; }
.tl-step.cur .tl-lbl { color: color-mix(in srgb, var(--amber) 65%, var(--ink)); font-weight: 600; }

/* ── Outline buttons only (no filled buttons anywhere) ── */
button {
  color: inherit;
  background: transparent;
  border: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
  border-radius: 10px;
  padding: 6px 10px;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
button:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }
.fold-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 10px;
  padding: 7px 10px;
  font-weight: 600;
}
.fold-btn .icon { width: 16px; height: 16px; transition: transform .15s; }
.fold-btn[aria-expanded="false"] .icon { transform: rotate(-90deg); }
.tile-btn { width: 100%; text-align: left; display: block; padding: 9px 10px; }
.empty { padding: 14px; text-align: center; color: var(--muted); font-size: 13px; }
.list { display: flex; flex-direction: column; gap: 7px; }
.kv { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--muted); padding: 2px 0; }
.kv strong { color: var(--ink); }

@container beercard (max-width: 340px) {
  .head { max-width: 100%; }
  .banner .scene { display: none; }
  .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .grid { grid-template-columns: 1fr; }
}
`;
