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
  ? await chromium.launch({ headless: true, args: ["--disable-partial-raster"] }).catch((err) => {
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
    { name: "IPA Citra", og: 1.062, fg: 1.012, gravity: 1.018, temperature: 19.4, day: 6, stage: "primary" },
    { name: "Stout", og: 1.056, fg: 1.012, gravity: 1.012, temperature: 3.1, day: 14, stage: "conditioning" },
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
        { name: "IPA Citra", og: 1.062, fg: 1.012, gravity_entity: "sensor.beer_sg", temperature_entity: "sensor.beer_temp", day: 6, stage: "primary" },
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
