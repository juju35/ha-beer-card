// Illustrated 90 px headers (cellar, tanks, journal) with textured ground bars, day/night lighting, and zoom button.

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

// The light of a fermenter: the colour of its batch, off when it has none.
const LED = { fermenting: "#f0a030", alert: "#ef4444", cold: "#38c2d6", ready: "#3fbf74", idle: "#6b7280" };

export function beerScene({ layout, night, tone, tones = [tone], animate, uid }) {
  const id = (n) => `${uid}${n}`;
  const active = tone === "fermenting" || tone === "alert";
  const cold = tone === "cold";

  if (layout === "tanks") {
    const wall = night ? "#18202b" : "#e6ecf2";
    const wainscot = night ? "#212a36" : "#d3dce6";
    const pipe = night ? "#7c4f2b" : "#c07a42";
    const steelA = night ? "#3c4654" : "#8b97a6";
    const steelB = night ? "#7b8799" : "#e5ebf2";
    const steelC = night ? "#535f70" : "#b8c4d1";
    const steelD = night ? "#2c3440" : "#5c6673";
    const led = (i) => LED[tones[i]] || LED.idle;
    const pulse = (i) => (animate && (tones[i] === "fermenting" || tones[i] === "alert") ? `<animate attributeName="opacity" values="1;0.35;1" dur="1.5s" repeatCount="indefinite"/>` : "");
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <pattern id="${id("bt")}" width="16" height="8" patternUnits="userSpaceOnUse">
          <rect width="16" height="8" fill="${night ? "#1e252e" : "#9aa5b1"}"/>
          <rect width="15" height="7" fill="${night ? "#2c3542" : "#b4bec9"}"/>
        </pattern>
        <linearGradient id="${id("bs")}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="${steelA}"/><stop offset=".3" stop-color="${steelB}"/><stop offset=".55" stop-color="${steelC}"/><stop offset="1" stop-color="${steelD}"/>
        </linearGradient>
      </defs>
      <rect width="520" height="82" fill="${wall}"/>
      <rect y="54" width="520" height="28" fill="${wainscot}"/>
      <line x1="0" y1="54" x2="520" y2="54" stroke="${night ? "#303c4d" : "#b6c2cf"}" stroke-width="1"/>
      <rect x="290" y="16" width="230" height="4" fill="${pipe}"/>
      <rect x="400" y="16" width="3" height="16" fill="${pipe}"/>
      <rect x="466" y="16" width="3" height="16" fill="${pipe}"/>
      <g transform="translate(374,20)">
        <ellipse cx="28" cy="61" rx="22" ry="2.5" fill="rgba(0,0,0,0.22)"/>
        <rect x="11" y="42" width="3.5" height="19" fill="#525d6b"/>
        <rect x="41.5" y="42" width="3.5" height="19" fill="#525d6b"/>
        <path d="M10 12 L46 12 L46 39 L30 56 L26 56 L10 39 Z" fill="url(#${id("bs")})" stroke="#687482" stroke-width=".9"/>
        <path d="M10 12 Q28 4 46 12 Z" fill="#9aa6b4"/>
        <circle cx="15" cy="14" r="1" fill="#4f5966"/><circle cx="28" cy="14" r="1" fill="#4f5966"/><circle cx="41" cy="14" r="1" fill="#4f5966"/>
        <line x1="10" y1="32" x2="46" y2="32" stroke="rgba(0,0,0,0.18)" stroke-width="1"/>
        <rect x="19" y="21" width="18" height="9" rx="1.5" fill="#182028"/>
        <circle cx="23" cy="25.5" r="2" fill="${led(0)}">${pulse(0)}</circle>
        <rect x="27" y="24" width="7" height="3" rx=".5" fill="#fbbf24"/>
        <rect x="27" y="42" width="2" height="10" fill="#d97706"/>
      </g>
      <g transform="translate(438,16)">
        <ellipse cx="30" cy="65" rx="24" ry="2.5" fill="rgba(0,0,0,0.24)"/>
        <rect x="12" y="45" width="3.5" height="20" fill="#525d6b"/>
        <rect x="44.5" y="45" width="3.5" height="20" fill="#525d6b"/>
        <path d="M10 13 L50 13 L50 42 L32 60 L28 60 L10 42 Z" fill="url(#${id("bs")})" stroke="#687482" stroke-width=".9"/>
        <path d="M10 13 Q30 4 50 13 Z" fill="#8b97a6"/>
        <rect x="20" y="23" width="20" height="9" rx="1.5" fill="#182028"/>
        <circle cx="24" cy="27.5" r="2" fill="${led(1)}">${pulse(1)}</circle>
        <rect x="29" y="26" width="8" height="3" rx=".5" fill="#67e8f9"/>
        <rect x="30" y="54" width="12" height="2.5" rx="1" fill="#0b8ba0"/>
      </g>
      <rect y="82" width="520" height="8" fill="url(#${id("bt")})"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.22)"/>
    </svg>`;
  }

  if (layout === "journal") {
    const wall = night ? "#1e2228" : "#f0eadf";
    const winFrame = night ? "#4d443a" : "#b89f80";
    const skyA = night ? "#0f172a" : "#87b8e6";
    const skyB = night ? "#1e293b" : "#dcebfa";
    const paper = night ? "#b9b09c" : "#fbf6ea";
    const paperShade = night ? "#a89f8c" : "#efe7d3";
    const hills = night ? "#1b2a1e" : "#7aa66a";
    const celest = night
      ? `<circle cx="380" cy="18" r="5" fill="#e2e8f0"/><circle cx="330" cy="15" r="1" fill="#e2e8f0"/><circle cx="346" cy="22" r="1" fill="#cbd5e1"/>`
      : `<circle cx="381" cy="18" r="6" fill="#fde047"/>`;
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${id("cs")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyA}"/><stop offset="1" stop-color="${skyB}"/></linearGradient>
        <pattern id="${id("co")}" width="48" height="8" patternUnits="userSpaceOnUse">
          <rect width="48" height="8" fill="${night ? "#4f3722" : "#a87948"}"/>
          <line x1="0" y1="3" x2="48" y2="3" stroke="${night ? "#3c2817" : "#93673b"}" stroke-width=".7"/>
          <line x1="0" y1="6" x2="48" y2="6" stroke="${night ? "#5d422a" : "#bc8b58"}" stroke-width=".6"/>
        </pattern>
        <linearGradient id="${id("cb")}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#b45309"/><stop offset=".4" stop-color="#f59e0b"/><stop offset=".85" stop-color="#d97706"/><stop offset="1" stop-color="#92400e"/>
        </linearGradient>
      </defs>
      <rect width="520" height="82" fill="${wall}"/>
      <rect x="318" y="6" width="82" height="44" rx="2" fill="url(#${id("cs")})" stroke="${winFrame}" stroke-width="2.5"/>
      ${celest}
      <path d="M319 42 Q336 30 358 37 Q380 27 399 39 L399 49 L319 49 Z" fill="${hills}"/>
      <line x1="359" y1="6" x2="359" y2="50" stroke="${winFrame}" stroke-width="2"/>
      <line x1="318" y1="28" x2="400" y2="28" stroke="${winFrame}" stroke-width="2"/>
      <rect x="314" y="50" width="90" height="4" fill="${night ? "#3a332b" : "#c7b090"}"/>
      <g transform="translate(338,48)">
        <ellipse cx="33" cy="34" rx="33" ry="2" fill="rgba(0,0,0,0.22)"/>
        <path d="M1 5 L33 8 L65 5 L65 33 L33 34.5 L1 33 Z" fill="#5c4028"/>
        <path d="M3 3 Q19 1 33 6 L33 33 Q19 28 3 31 Z" fill="${paper}"/>
        <path d="M63 3 Q47 1 33 6 L33 33 Q47 28 63 31 Z" fill="${paperShade}"/>
        <path d="M33 6 L33 33" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>
        <path d="M8 8.5 Q18 7 28 10 M8 13 Q18 11.5 28 14.5 M8 17.5 Q18 16 28 19 M8 22 Q15 21 22 22.5" fill="none" stroke="#8a7a63" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M39 25 L39 10 M39 25 L58 22.5" fill="none" stroke="#8a7a63" stroke-width=".9"/>
        <path d="M40 11 Q44 19 50 20.5 T58 21" fill="none" stroke="#d97706" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <g transform="translate(414,14)">
        <ellipse cx="14" cy="68" rx="13" ry="2.2" fill="rgba(0,0,0,0.24)"/>
        <path d="M9 10 L9 24 C4 28 2 34 2 40 L2 65 C2 67 4 68 6 68 L22 68 C24 68 26 67 26 65 L26 40 C26 34 24 28 19 24 L19 10 Z" fill="#6b2e0a"/>
        <rect x="8" y="6" width="12" height="5" rx="1" fill="#c28e3d"/>
        <rect x="4" y="42" width="20" height="16" rx="1" fill="#f7efe0"/>
        <rect x="7" y="46" width="14" height="3" fill="#c26d05"/>
      </g>
      <g transform="translate(454,28)">
        <ellipse cx="17" cy="54" rx="13" ry="2.2" fill="rgba(0,0,0,0.22)"/>
        <ellipse cx="17" cy="52" rx="11" ry="2.5" fill="rgba(220,235,248,0.65)"/>
        <rect x="15" y="41" width="4" height="11" fill="rgba(220,235,248,0.55)"/>
        <path d="M5 14 C3 26 6 41 17 42 C28 41 31 26 29 14 Z" fill="url(#${id("cb")})"/>
        <path d="M4 15 Q8 7 15 10 Q21 5 27 10 Q31 9 30 15 Z" fill="#fffaf0"/>
        <path d="M8 18 C7 26 9 34 12 37" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>
      </g>
      <rect y="82" width="520" height="8" fill="url(#${id("co")})"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.20)"/>
    </svg>`;
  }

  // Default: "cellar" (brick wall + shelf + bottles + wall thermometer + carboy with krausen & animated CO2 bubbles + plank floor)
  const bubbleAnim = (delay) =>
    animate && active
      ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -9" dur="1.5s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0" dur="1.5s" begin="${delay}s" repeatCount="indefinite"/>`
      : "";
  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <pattern id="${id("ab")}" width="28" height="12" patternUnits="userSpaceOnUse">
        <rect width="28" height="12" fill="${night ? "#1e2228" : "#e9e1d4"}"/>
        <rect width="26" height="5" fill="${night ? "#2a2d33" : "#d9cfc0"}"/>
        <rect x="14" y="6" width="26" height="5" fill="${night ? "#252930" : "#ddd4c6"}"/>
        <rect x="-14" y="6" width="26" height="5" fill="${night ? "#282c32" : "#d5cbb9"}"/>
      </pattern>
      <pattern id="${id("aw")}" width="60" height="8" patternUnits="userSpaceOnUse">
        <rect width="60" height="8" fill="${night ? "#46311f" : "#9a6b3e"}"/>
        <line x1="0" y1="2.5" x2="60" y2="2.5" stroke="${night ? "#352315" : "#855a31"}" stroke-width=".6"/>
        <line x1="0" y1="5.5" x2="60" y2="5.5" stroke="${night ? "#563c27" : "#ae7c4d"}" stroke-width=".6"/>
        <line x1="30" y1="0" x2="30" y2="8" stroke="${night ? "#2c1d11" : "#744d28"}" stroke-width=".8"/>
      </pattern>
      <linearGradient id="${id("ao")}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#b45309"/><stop offset=".45" stop-color="#e59a24"/><stop offset=".78" stop-color="#c26d05"/><stop offset="1" stop-color="#7c3605"/>
      </linearGradient>
    </defs>
    <rect width="520" height="82" fill="url(#${id("ab")})"/>
    ${night ? `<rect x="353" y="11" width="26" height="4" rx="1" fill="#6d5634"/><rect x="358" y="15" width="16" height="2.5" fill="#e5b869"/><polygon points="354,17.5 378,17.5 410,82 324,82" fill="#e5b869" fill-opacity="0.06"/>` : ""}
    <rect x="340" y="56" width="85" height="4" fill="${night ? "#46311f" : "#8b5e34"}"/>
    <g transform="translate(350,33)"><rect x="2" y="8" width="11" height="15" rx="2" fill="#6b3410"/><rect x="5" y="0" width="5" height="9" fill="#6b3410"/><rect x="3" y="13" width="9" height="6" fill="${night ? "#9a8f7a" : "#f5ecd7"}"/></g>
    <g transform="translate(368,35)"><rect x="2" y="6" width="11" height="15" rx="2" fill="#3f5d2c"/><rect x="5" y="0" width="5" height="7" fill="#3f5d2c"/><rect x="3" y="11" width="9" height="6" fill="${night ? "#9a8f7a" : "#f5ecd7"}"/></g>
    <rect x="394" y="20" width="10" height="29" rx="5" fill="${night ? "#2c313a" : "#f7f4ee"}" stroke="${night ? "#525a66" : "#9b8d7a"}" stroke-width="1"/>
    <rect x="398" y="28" width="2" height="14" fill="${tone === "alert" ? "#ef4444" : "#c9332b"}"/>
    <circle cx="399" cy="43" r="3" fill="${tone === "alert" ? "#ef4444" : "#c9332b"}"/>
    <g transform="translate(432,8)">
      <ellipse cx="29" cy="74" rx="26" ry="3" fill="rgba(0,0,0,0.28)"/>
      <path d="M22 14 L22 24 C10 28 4 38 4 50 L4 66 C4 71 9 74 15 74 L43 74 C49 74 54 71 54 66 L54 50 C54 38 48 28 36 24 L36 14 Z" fill="url(#${id("ao")})" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>
      <path d="M7 42 Q15 37 22 40 Q30 35 39 40 Q47 37 51 42 L51 35 Q43 29 29 29 Q15 29 7 35 Z" fill="#f7ebd0"/>
      <path d="M11 45 L11 66" stroke="rgba(255,255,255,0.45)" stroke-width="2.5" stroke-linecap="round"/>
      ${active ? `<circle cx="22" cy="60" r="1.4" fill="#fde68a">${bubbleAnim(0)}</circle><circle cx="32" cy="64" r="1.2" fill="#fde68a">${bubbleAnim(0.5)}</circle><circle cx="40" cy="58" r="1.6" fill="#fde68a">${bubbleAnim(1)}</circle>` : ""}
      <rect x="38" y="47" width="11" height="19" rx="1.5" fill="#1e242c"/>
      <rect x="40" y="54" width="7" height="3" fill="${cold ? "#38c2d6" : "#22c55e"}"/>
      <polygon points="21,15 37,15 35,10 23,10" fill="#a8a29e"/>
      <path d="M29 10 L29 4 C29 1 35 1 35 4 C35 7 41 7 41 4 L41 1" fill="none" stroke="rgba(210,235,255,0.85)" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <rect y="82" width="520" height="8" fill="url(#${id("aw")})"/>
    <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
  </svg>`;
}
