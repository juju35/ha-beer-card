import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { after, test } from "node:test";
import { chromium } from "playwright";

const distDir = new URL("../dist/", import.meta.url);
const hasDist = existsSync(new URL("beer-card.js", distDir));

let server;
let baseUrl;
const browser = hasDist
  ? await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ["--disable-partial-raster"] }).catch((err) => {
      if (process.env.CI) throw err;
      return null;
    })
  : null;

if (browser) {
  server = createServer((req, res) => {
    const clean = (req.url || "/").split("?")[0].replace(/^\/+/, "");
    if (clean === "" || clean === "index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<!doctype html><html><body><div id='root'></div></body></html>");
      return;
    }
    const file = new URL(clean, distDir);
    if (existsSync(file)) {
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(readFileSync(file));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

after(async () => {
  await browser?.close();
  server?.close();
});

const SAMPLE_CONFIG = {
  layout: "cellar",
  batches: [
    { name: "IPA Citra", og: 1.062, fg: 1.012, gravity: 1.018, temperature: 19.4, stage: "primary" },
    { name: "Stout", og: 1.056, fg: 1.012, gravity: 1.012, temperature: 3.1, stage: "conditioning" },
  ],
};

test("renders all 3 layouts, mini-card zoom, and preserves scroll & DOM on invisible decimal updates", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage({ viewport: { width: 500, height: 420 } });
  await page.goto(baseUrl);
  await page.addScriptTag({ url: `${baseUrl}/beer-card.js` });

  const res = await page.evaluate(async (cfg) => {
    const frames = async (n) => {
      while (n--) await new Promise(requestAnimationFrame);
    };
    document.scrollingElement.style.overflowAnchor = "none";
    const root = document.getElementById("root");
    root.innerHTML = '<div style="height:800px"></div>';

    const results = {};
    for (const layout of ["cellar", "tanks", "journal"]) {
      const el = document.createElement("beer-card");
      el.setConfig({ ...cfg, layout });
      el.hass = { language: "en", states: {}, themes: { darkMode: false } };
      root.appendChild(el);
      await frames(2);
      results[layout] = el.shadowRoot.querySelectorAll(".tile").length;
    }

    // Mini card zoom & collapse with entity-backed hass updates
    const mini = document.createElement("beer-mini-card");
    const baseCfg = {
      layout: "cellar",
      batches: [
        { name: "IPA Citra", og: 1.062, fg: 1.012, gravity_entity: "sensor.beer_sg", temperature_entity: "sensor.beer_temp", stage: "primary" },
      ],
    };
    const makeHass = (sg) => ({
      language: "en",
      themes: { darkMode: false },
      states: {
        "sensor.beer_sg": { state: String(sg), attributes: {} },
        "sensor.beer_temp": { state: "19.4", attributes: {} },
      },
    });
    mini.setConfig(baseCfg);
    mini.hass = makeHass(1.018);
    root.appendChild(mini);
    await frames(2);
    const collapsedBody = mini.shadowRoot.querySelector(".body");
    mini.shadowRoot.querySelector(".zoom").click();
    await frames(2);
    const expandedBody = mini.shadowRoot.querySelector(".body");

    // Scroll preservation & same-content check on invisible hass decimal update
    window.scrollTo(0, 1e6);
    await frames(2);
    const beforeScroll = [window.scrollY, mini.offsetHeight];
    const cardRef = mini.shadowRoot.querySelector("ha-card");
    const firstTile = mini.shadowRoot.querySelector(".tile");
    mini.hass = makeHass(1.018 + 1e-5);
    await frames(2);
    const sameCard = mini.shadowRoot.querySelector("ha-card") === cardRef;
    const sameTile = mini.shadowRoot.querySelector(".tile") === firstTile;
    const afterScroll = [window.scrollY, mini.offsetHeight];

    return { results, collapsed: !collapsedBody, expanded: !!expandedBody, sameCard, sameTile, beforeScroll, afterScroll };
  }, SAMPLE_CONFIG);

  assert.ok(res.results.cellar >= 3);
  assert.ok(res.results.tanks >= 2);
  assert.ok(res.results.journal >= 3);
  assert.ok(res.collapsed && res.expanded);
  assert.ok(res.sameCard && res.sameTile, "invisible decimal update must keep DOM nodes");
  assert.deepEqual(res.afterScroll, res.beforeScroll);
  await page.close();
});

test("i18n async split loads French on demand and redraws", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage();
  await page.goto(baseUrl);
  await page.addScriptTag({ url: `${baseUrl}/beer-card.js` });

  const text = await page.evaluate(async (cfg) => {
    const el = document.createElement("beer-card");
    el.setConfig(cfg);
    document.getElementById("root").replaceChildren(el);
    el.hass = { language: "fr", states: {}, themes: { darkMode: false } };
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 25));
      if (el.shadowRoot.textContent.includes("En fermentation")) return el.shadowRoot.textContent;
    }
    return el.shadowRoot.textContent;
  }, SAMPLE_CONFIG);

  assert.ok(text.includes("En fermentation"), `expected French translation, got: ${text.slice(0, 120)}`);
  await page.close();
});

test("shows what is known only, and keeps its place", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage({ viewport: { width: 500, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(baseUrl);
  await page.addScriptTag({ url: `${baseUrl}/beer-card.js` });
  const out = await page.evaluate(async () => {
    const root = document.getElementById("root");
    const settle = () => new Promise((r) => setTimeout(r, 120));
    const calls = [];
    const now = Date.now();
    const week = 7 * 86_400_000;
    const hass = {
      language: "en",
      themes: { darkMode: false },
      states: {
        "sensor.tilt_gravity": { state: "1.018", attributes: { friendly_name: "Tilt Gravity", unit_of_measurement: "SG" } },
        "sensor.tilt_temperature": { state: "68", attributes: { friendly_name: "Tilt Temperature", device_class: "temperature", unit_of_measurement: "°F" } },
      },
      callWS: async (msg) => {
        calls.push(msg);
        return { "sensor.tilt_gravity": [{ s: "1.050", lu: (now - week) / 1000 }, { s: "1.018", lu: (now - week / 2) / 1000 }] };
      },
    };
    const mount = async (tag, config, h = hass) => {
      const el = document.createElement(tag);
      el.setConfig(config);
      el.hass = h;
      root.replaceChildren(el);
      await settle();
      return el;
    };
    const text = (el) => el.shadowRoot.querySelector("ha-card").textContent.replace(/\s+/g, " ");
    const r = {};

    let el = await mount("beer-card", {});
    r.found = text(el);
    r.lines = el.shadowRoot.querySelectorAll(".curve-svg polyline").length;
    r.band = el.shadowRoot.querySelectorAll(".curve-svg rect").length;
    r.calls = calls.length;
    await mount("beer-card", {});
    r.callsAfterSecond = calls.length;

    const fixed = { batches: [{ name: "X", og: 1.06, gravity: "1.02", temperature: "19", temp_min: 5, temp_max: 30, stage: "primary" }, null] };
    el = await mount("beer-card", fixed);
    r.fixed = text(el);
    r.noAbv = {};
    for (const layout of ["cellar", "tanks", "journal"]) r.noAbv[layout] = text(await mount("beer-card", { ...fixed, layout, show_abv: false }));

    el = await mount("beer-card", { ...fixed, layout: "journal" });
    const fold = el.shadowRoot.querySelector("[data-fold]");
    fold.focus();
    fold.click();
    r.focus = el.shadowRoot.activeElement?.dataset.fold;
    r.open = el.shadowRoot.activeElement?.getAttribute("aria-expanded");

    el = await mount("beer-mini-card", fixed);
    const height = el.offsetHeight;
    el.shadowRoot.querySelector(".zoom").click();
    r.unfolded = el.offsetHeight > height;
    el.remove();
    root.append(el);
    await settle();
    r.foldedAgain = el.offsetHeight === height;

    el = await mount("beer-card", fixed, { ...hass, locale: { number_format: "decimal_comma" } });
    r.comma = text(el);
    r.title = ((n) => n.scrollWidth <= n.clientWidth)(el.shadowRoot.querySelector(".name"));
    return r;
  });
  assert.deepEqual(errors, []);
  assert.match(out.found, /68\.0 °F/);
  assert.doesNotMatch(out.found, /Day|°C|Alert|5\.6/);
  assert.equal(out.lines, 1, "the gravity has a history, the temperature none");
  assert.equal(out.band, 0, "no target, no band");
  assert.equal(out.calls, 1);
  assert.equal(out.callsAfterSecond, 1, "the cards share the history");
  assert.match(out.fixed, /No history/);
  for (const [layout, t] of Object.entries(out.noAbv)) assert.doesNotMatch(t, /ABV|5\.3 %/, layout);
  assert.equal(out.focus, "journal-curve");
  assert.equal(out.open, "true");
  assert.ok(out.unfolded && out.foldedAgain);
  assert.match(out.comma, /1,020/);
  assert.ok(out.title, "the title is not cut");
  await page.close();
});

test("a click elsewhere folds the mini card, and what was clicked stays under the pointer", { skip: !browser && "no Chromium" }, async () => {
  for (const overflowAnchor of ["auto", "none"]) {
    const page = await browser.newPage({ viewport: { width: 500, height: 420 } });
    await page.goto(baseUrl);
    await page.addScriptTag({ url: `${baseUrl}/beer-card.js` });
    await page.evaluate(() => {
      window.frames2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      customElements.define("ha-card", class extends HTMLElement {});
      document.head.insertAdjacentHTML("beforeend", "<style>ha-card { display: block; }</style>");
    });
    const at = await page.evaluate(
      async ({ CONFIG, overflowAnchor }) => {
        document.documentElement.style.overflowAnchor = overflowAnchor;
        const root = document.getElementById("root");
        const mini = document.createElement("beer-mini-card");
        mini.setConfig(CONFIG);
        mini.hass = { language: "en", states: {}, themes: { darkMode: false } };
        const next = document.createElement("button");
        next.id = "next";
        next.style.cssText = "display:block;height:40px;margin-bottom:3000px";
        root.append(mini, next);
        await frames2();
        mini.shadowRoot.querySelector(".zoom").click();
        await frames2();
        // Scrolled down: the unfolded card is above, out of sight or nearly.
        scrollTo(0, next.offsetTop - 20);
        await frames2();
        return { top: next.getBoundingClientRect().top, height: mini.offsetHeight, open: mini.open };
      },
      { CONFIG: SAMPLE_CONFIG, overflowAnchor },
    );
    await page.click("#next");
    const after = await page.evaluate(async () => {
      await frames2();
      const mini = document.querySelector("beer-mini-card");
      const next = document.getElementById("next");
      return { top: next.getBoundingClientRect().top, height: mini.offsetHeight, open: mini.open, y: scrollY };
    });
    assert.deepEqual([at.open, after.open], [true, false]);
    assert.ok(after.height < at.height, "folded");
    // At the top of the page, there is nothing left to scroll.
    assert.ok(Math.abs(after.top - at.top) < 1 || after.y === 0, `${overflowAnchor}: moved from ${at.top} to ${after.top}`);
    await page.close();
  }
});
