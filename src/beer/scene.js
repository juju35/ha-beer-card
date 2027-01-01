// The illustrated header (90 px, by day and by night) and the icons.
import { clip, disc, line, oval, paving, place, rect, round, sceneSvg, shadow, shape, srand, times } from "./scene-kit.js";

export const BEER_ICONS = {
  mug: "M9.5 3C7.56 3 5.85 4.24 5.23 6.08C3.36 6.44 2 8.09 2 10C2 12.21 3.79 14 6 14V22H17V20H20C20.55 20 21 19.55 21 19V11C21 10.45 20.55 10 20 10H18V8C18 5.79 16.21 4 14 4H12.32C11.5 3.35 10.53 3 9.5 3M9.5 5C10.29 5 11.03 5.37 11.5 6H14C15.11 6 16 6.9 16 8H12C10 8 9.32 9.13 8.5 10.63C7.68 12.13 6 12 6 12C4.89 12 4 11.11 4 10C4 8.9 4.89 8 6 8H7V7.5C7 6.12 8.12 5 9.5 5M17 12H19V18H17Z",
  flask: "M5,19A1,1 0 0,0 6,20H18A1,1 0 0,0 19,19C19,18.79 18.93,18.59 18.82,18.43L13,8.35V4H11V8.35L5.18,18.43C5.07,18.59 5,18.79 5,19M6,22A3,3 0 0,1 3,19C3,18.4 3.18,17.84 3.5,17.37L9,7.81V6A1,1 0 0,1 8,5V4A2,2 0 0,1 10,2H14A2,2 0 0,1 16,4V5A1,1 0 0,1 15,6V7.81L20.5,17.37C20.82,17.84 21,18.4 21,19A3,3 0 0,1 18,22H6Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
  chevron: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? BEER_ICONS.collapse : BEER_ICONS.expand)}</button>`;
}

// The copper brewhouse. `kettles`: the first two batches, with the temperature (°C) their dial shows, the colour of
// their lamp, and the steam while they ferment.
const drawBeer = ({ night, kettles, animate }) => {
  const bricks = (x, y, w, h, l) => { let d = ""; for (let r = 0; r * 4 < h; r++) { d += `M${x} ${y + r * 4}H${x + w}`; for (let i = r % 2 ? 4 : 0; i < w; i += 8) d += `M${x + i} ${y + r * 4}v4`; } return line(d, l, 0.45); };
  srand(201);
  const hop = (x, y, s = 1) => place(x, y, times(4, (r) => times(3 - (r > 2 ? 1 : 0), (i) => shape(`M${(i - (r > 2 ? 0.5 : 1)) * 3.4 - 2.2} ${r * 2.6}q2.2-3 4.4 0q-.4 3-2.2 4q-1.8-1-2.2-4`, (i +
    r) % 2 ? "#8dbb52" : "#a5cf68"))) + line("M0-1V-5", "#5a8a3e", 0.8), s);
  const copper = ["#c8733c", "#f0b27f", "#96502a"];
  const pane = (x, y, w, h, view, frame = "#f4efe4", edge = "#c9bfa8") => rect(x - 3, y - 3, w + 6, h + 6, frame, 1) +
    rect(x, y, w, h, "#bfe3f2") + clip(`@w${x}`, `M${x} ${y}h${w}v${h}h${-w}Z`, view) + rect(x + w / 2 - 1, y, 2, h, frame) +
    rect(x, y + h * 0.45, w, 1.6, frame) + rect(x - 5, y + h + 2, w + 10, 3, frame, 0.6) + line(`M${x - 5} ${y + h + 5}h${w + 10}M${x} ${y}v${h}`, edge, 0.6);
  const turned = (x, base, pts, c, hi, sh, extra = "") => {
  const side = (s) => pts.map(([r, h]) => [x + s * r, base - h]);
  const smooth = (q) => q.slice(1).map((p, i) => { const a = q[i], m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; return i ? `Q${round(a[0])} ${round(a[1])} ${round(m[0])} ${round(m[1])}` : `L${round(m[0])} ${round(m[1])}`; }).join("") +
    `L${round(q.at(-1)[0])} ${round(q.at(-1)[1])}`;
  const l = side(-1), r = side(1).reverse();
  const inner = (k0, k1) => { const a = pts.map(([q, h]) => [x + q * k0, base - h]), b = pts.map(([q, h]) => [x +
    q * k1, base - h]).reverse(); return `M${round(a[0][0])} ${round(a[0][1])}${smooth(a)}L${round(b[0][0])} ${round(b[0][1])}${smooth(b)}Z`; };
  return shape(`M${round(l[0][0])} ${round(l[0][1])}${smooth(l)}L${round(r[0][0])} ${round(r[0][1])}${smooth(r)}Z`, c, extra) +
    shape(inner(0.42, 1), sh) + shape(inner(-0.72, -0.44), hi);
};
  const LAMP = { fermenting: "#f0a030", alert: "#ef4444", cold: "#38c2d6", ready: "#3fbf74" };
  const spots = [[376, 1], [456, 0.94]];
  const kettle = (x, s) => place(x, 82, shadow(0, 0, 32, 0.3) + rect(-29, -8, 58, 8, "#a5553b") + bricks(-29, -8, 58, 8, "#7d3d29") +
    turned(0, -7, [[29, 0], [31, 8], [31, 26], [30, 32]], ...copper) + rect(-32, -40, 64, 3.4, "#e0a050", 1.4) +
    rect(-32, -40, 64, 1, "#f7d79a", 0.5) + times(13, (i) => disc(-30 + i * 5, -38, 0.7, "#8a5a1c")) + turned(0, -40, [[30, 0], [27, 8], [15, 15], [5, 18], [4.4, 34]], ...copper) +
    rect(-6, -60, 12, 3, "#e0a050", 1) +
  shape("M8-52Q17-50 21-43L13-41Q10-47 6-48Z", "#7a4020") + line("M8-52Q17-50 21-43", "#f7d79a", 1) + disc(-13, -22, 6.4, "#e0a050") +
    disc(-13, -22, 5.2, "#fbf7ea") + line("M-16.6-20A4 4 0 1 1-9.4-20", "#8f9aa3", 0.9) + line("M20-12h9v5M25-12v-3M22.6-15h5", "#e0a050", 2), s);
  const dial = ({ temperature, lamp }, i) => {
    const [x, s] = spots[i];
    const a = (-140 + (Math.max(0, Math.min(40, temperature ?? 0)) / 40) * 280) * (Math.PI / 180);
    const hand = temperature == null ? "" : line(`M-13-22L${round(-13 + Math.sin(a) * 4)} ${round(-22 - Math.cos(a) * 4)}`, "#c0392b", 1);
    return place(x, 82, hand + disc(-13, -22, 0.9, "#39424b") + disc(4, -24, 2.3, "#39424b") + disc(4, -24, 1.5, LAMP[lamp] ?? "#6b7280"), s);
  };
  const rising = (i) => (animate ? `<animate attributeName="opacity" values=".15;.8;.15" dur="3s" begin="${i * 0.8}s" repeatCount="indefinite"/>` : "");
  const steam = ({ lamp }, i) => (lamp === "fermenting" ? `<g opacity=".7">${rising(i)}${line(`M${[388, 468][i]} 16q-4-4 0-8t0-8M${[394, 474][i]} 20q-3-4 0-7t0-7`, night ? "#9fb0c4" : "#ffffff", 1.7)}</g>` : "");
  return {
    sky: ["#e7dcc4", "#f3ead6"],
    back: times(8, (j) => line(`M0 ${6 + j * 10}H520`, "#d5c6a6", 0.5)) + times(8, (j) => line(times(30, (i) => `M${6 + i * 18 + (j % 2) * 9} ${6 + j * 10 - 10}v10`), "#d5c6a6", 0.5)) +
      shape("M0 56H520V82H0Z", "#a9c4b4") + times(29, (i) => rect(1 + i * 18, 57.4, 16, 11, i % 2 ? "#b6cfc0" : "#9fbcab") +
      rect(1 + i * 18, 69.8, 16, 11, i % 2 ? "#9fbcab" : "#b6cfc0")) + rect(0, 54, 520, 2.4, "#7f9d8d"),
    front: `<g class="wide">${pane(262, 10, 46, 36, shape("M262 40Q280 30 296 36T312 32V50H262Z", "#8cb870") + times(6, (i) => line(`M${266 + i * 8} 46V${25 + (i % 2) * 3}`, "#7a5638", 0.8) + times(4, (k) => disc(266 + i * 8 + (k % 2 ? 1 : -1), 28 + k * 4, 1.9, k % 2 ? "#6da352" : "#8dbb52"))))}</g>` +
    `<g class="near">${line("M376 15V6H520M456 6V12M456 8H376", "#96502a", 4.4) + line("M376 15V5H520M457 5V12", "#f0b27f", 1.2) + kettle(376, 1) + kettle(456, 0.94) + line("M409 70H426", "#c8733c", 3.4) + line("M409 69H426", "#f0b27f", 0.9) + disc(417, 70, 3, "#b3272f") + disc(417, 70, 1, "#f4ead0")}</g>` +
      `<g class="wide">${place(322, 82, shadow(0, 0, 13) + shape("M-11 0Q-14-12-10-20Q-4-23 0-21Q6-24 10-20Q14-10 11 0Z", "#c9a873") + shape("M-10-20Q0-16 10-20Q7-24 0-21.4Q-6-24-10-20Z", "#e6cf9f") + line("M-9-4Q0-2 9-4M-11-10Q-4-8 2-9", "#a5854f", 0.5) + hop(-4, -25, 0.9) + hop(4, -26, 0.9) + hop(0, -15, 0.95))}</g>` +
      `<g class="far">${place(500, 82, shadow(0, 0, 14) + rect(-12, -25, 24, 25, "#a8713f", 2) + line("M-6-25V0M0-25V0M6-25V0", "#7a5638", 0.6) + rect(-13, -20, 26, 2.4, "#6c7d89") + rect(-13, -7, 26, 2.4, "#6c7d89") + oval(0, -25, 12, 2, "#c89b66"))}</g>`,
    ground: paving("#b5775a", "#8a5540").replace("#d3d7da", "#d79c7e"),
    glow: (night ? `<g class="wide">${disc(292, 18, 3.4, "#f3ecc8")}</g>` : "") + `<g class="near">${(night ? [376, 456].map((x) => shape(`M${x - 12} 0h24l22 82h-68Z`, "#ffd98a", 'opacity=".12"')).join("") : "") + kettles.map(steam).join("") + kettles.map(dial).join("")}</g>`,
    indoors: true,
  };
};

export const beerScene = (state) => sceneSvg(drawBeer, state);
