import assert from "node:assert/strict";
import { test } from "node:test";
import * as csstree from "css-tree";
import { mod } from "./source.mjs";

const { BEER_CSS, beerScene } = mod;

test("all CSS rules parse cleanly with css-tree", () => {
  const errors = [];
  csstree.parse(BEER_CSS, {
    onParseError(err) {
      errors.push(err.message);
    },
  });
  assert.deepEqual(errors, []);
});

test("charter: no filled buttons, 10 px tiles, 90 px banner, 40 px badge", () => {
  const ast = csstree.parse(BEER_CSS);
  let buttonTransparent = false;
  let hoverTintOk = false;
  let tileRadiusOk = false;
  let bannerHeightOk = false;
  let badgeSizeOk = false;

  csstree.walk(ast, {
    visit: "Rule",
    enter(node) {
      const sel = csstree.generate(node.prelude);
      const block = csstree.generate(node.block);
      if (sel === "button" && block.includes("background:transparent")) buttonTransparent = true;
      if (sel === "button:hover" && block.includes("8%")) hoverTintOk = true;
      if (sel === ".tile" && block.includes("border-radius:10px")) tileRadiusOk = true;
      if (sel === ".banner" && block.includes("height:90px")) bannerHeightOk = true;
      if (sel === ".badge" && block.includes("width:40px") && block.includes("height:40px")) badgeSizeOk = true;
    },
  });

  assert.ok(buttonTransparent, "buttons must be transparent at rest");
  assert.ok(hoverTintOk, "button hover tint must be <= 8%");
  assert.ok(tileRadiusOk, "tiles must use 10 px radius");
  assert.ok(bannerHeightOk, "illustrated banner must be 90 px high");
  assert.ok(badgeSizeOk, "header pastille must be 40x40 px");
});

test("the scene is drawn by day and by night, without round halos, and with ids of its own", () => {
  for (const night of [false, true]) {
    const state = { night, kettles: [{ temperature: 20, lamp: "fermenting" }, { temperature: null, lamp: "idle" }], animate: true };
    const svg = beerScene({ ...state, uid: "t1" });
    assert.ok(svg.includes('viewBox="0 0 520 90"') && svg.includes('id="t1sky"'));
    assert.ok(!svg.includes("radialGradient"));
    assert.ok(!/undefined|NaN|@/.test(svg));
    assert.ok(!beerScene({ ...state, uid: "t2" }).includes('"t1'));
  }
});

test("the scene follows what the card knows", () => {
  const scene = (state) => beerScene({ night: false, uid: "t1", kettles: [{ temperature: 20, lamp: "fermenting" }], animate: true, ...state });
  assert.ok(scene().includes("<animate") && !scene({ animate: false }).includes("<animate"));
  assert.ok(scene().includes("#f0a030") && scene({ kettles: [{ temperature: 30, lamp: "alert" }] }).includes("#ef4444"));
  assert.notEqual(scene(), scene({ kettles: [{ temperature: 4, lamp: "fermenting" }] }));
  assert.ok(!/NaN|undefined/.test(scene({ kettles: [] })));
});

test("the ground bar keeps one plain colour: the veil behind the title stops above it", () => {
  const veil = mod.BEER_CSS.match(/\.banner \.scrim \{([^}]*)\}/)[1];
  assert.match(veil, /inset: 0 0 8px;/);
});
