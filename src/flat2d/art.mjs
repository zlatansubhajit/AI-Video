// The flat 2D library: draws people, places, props and bold faces as SVG and writes them with a manifest to
// public/assets/v3/<slug> (git-ignored, so this file is the source). Run: node src/flat2d/art.mjs <slug>   (guide: README.md)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SLUG = process.argv[2];
if (!/^[a-z0-9_]+$/.test(SLUG ?? "") || SLUG === "lib") throw new Error("give the slug of the video whose folder in public/assets/v3 is filled");
const OUT = path.join(ROOT, "public/assets/v3", SLUG);
const FONT = fs.readFileSync(path.join(ROOT, "public/fonts/fredoka-latin-700-normal.woff2")).toString("base64");
const INK = "#141414";
const assets = {};
fs.mkdirSync(OUT, { recursive: true });

/** viewBox [x, y, w, h]; `px` = raster pixels per unit */
const save = (id, [x, y, w, h], px, body, rec) => {
  const font = body.includes("<text") ? `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${FONT})}</style>` : "";
  fs.writeFileSync(
    path.join(OUT, `${id}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w * px}" height="${h * px}" viewBox="${x} ${y} ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${font}${body}</svg>\n`,
  );
  assets[id] = { file: `${id}.svg`, w, h, ...rec };
};

// ---- drawing helpers
const p = (d, fill = "none", sw = 6, stroke = INK) => `<path d="${d}" fill="${fill}" stroke="${sw ? stroke : "none"}" stroke-width="${sw}"/>`;
const rect = (x, y, w, h, fill, sw = 6, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${sw ? INK : "none"}" stroke-width="${sw}"/>`;
const oval = (x, y, rx, ry, fill, sw = 6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${sw ? INK : "none"}" stroke-width="${sw}"/>`;
const text = (x, y, size, s, fill = INK, turn = 0) => `<text x="${x}" y="${y}" font-family="F" font-size="${size}" text-anchor="middle" fill="${fill}" transform="rotate(${turn} ${x} ${y})">${s}</text>`;
const g = (t, body) => `<g transform="${t}">${body}</g>`;
const DARK = "rgba(20,20,50,.2)";
/** a box with the hard darker band down its left side */
const box = (x, y, w, h, fill, sw = 6, band = 0.22) => rect(x, y, w, h, fill, 0) + rect(x, y, w * band, h, DARK, 0) + rect(x, y, w, h, "none", sw);

// ---- props
const lemon = (x, y, r, turn = -20) => g(`translate(${x} ${y}) rotate(${turn}) scale(${r / 40})`,
  p("M -52,0 C -44,-8 -38,-32 0,-34 C 38,-32 44,-8 54,0 C 44,8 38,32 0,34 C -38,32 -44,8 -52,0 Z", "#ffd92e", 0)
  + p("M -52,0 C -44,8 -38,32 0,34 C 38,32 44,8 54,0 C 30,18 -20,18 -52,0 Z", "#e8b313", 0)
  + p("M -52,0 C -44,-8 -38,-32 0,-34 C 38,-32 44,-8 54,0 C 44,8 38,32 0,34 C -38,32 -44,8 -52,0 Z", "none", 6));
/** a hand press: two handles, a cup, half a lemon. Units: 120 x 300, handles down, grip near (60, 235) */
const squeezer = (sw = 9) =>
  p("M 78,120 L 96,280", INK, 30) + p("M 78,120 L 96,280", "none", 30 - 2 * sw, "#2f9e8f")
  + p("M 46,120 L 34,284", INK, 32) + p("M 46,120 L 34,284", "none", 32 - 2 * sw, "#3cc4b0")
  + p("M 12,66 C 12,10 108,10 108,66 Z", "#ffd92e", sw) + p("M 14,64 C 14,44 20,30 34,24 C 30,40 32,54 36,64 Z", "#e8b313", 0)
  + p("M 4,66 L 116,66 C 116,112 92,134 60,134 C 28,134 4,112 4,66 Z", "#3cc4b0", 0) + p("M 4,66 L 34,66 C 34,104 44,124 60,134 C 28,134 4,112 4,66 Z", "#2f9e8f", 0)
  + p("M 4,66 L 116,66 C 116,112 92,134 60,134 C 28,134 4,112 4,66 Z", "none", sw)
  + oval(108, 66, 9, 9, "#f4f4f4", sw * 0.7);

// ---- places: every layer on the same 2400 x 1350 canvas. The frame is x 240..2160, y 135..1215; feet at y 1104
const bodies = {};
const layer = (place, name, body) => save(`flat_${place}_${name}`, [0, 0, 2400, 1350], 1.5, (bodies[`${place}_${name}`] = body), { kind: "texture", tile: false });

const cloud = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, p("M -110,30 C -150,30 -150,-20 -105,-22 C -100,-70 -30,-80 -12,-44 C 10,-74 70,-62 70,-22 C 120,-26 126,30 84,30 Z", "#ffffff", 0));
const tree = (x, y, s, c = "#4fae5a", d = "#3b9149", sw = 5) => g(`translate(${x} ${y}) scale(${s})`,
  rect(-13, -70, 26, 74, "#8a5a36", sw) + p("M -70,-70 C -120,-90 -110,-170 -60,-172 C -50,-230 50,-230 60,-172 C 112,-168 118,-88 70,-70 Z", c, 0)
  + p("M -70,-70 C -120,-90 -110,-170 -60,-172 C -56,-200 -36,-212 -14,-216 C -50,-170 -60,-110 -20,-70 Z", d, 0)
  + p("M -70,-70 C -120,-90 -110,-170 -60,-172 C -50,-230 50,-230 60,-172 C 112,-168 118,-88 70,-70 Z", "none", sw));

layer("lemon_street", "far",
  rect(0, 0, 2400, 1350, "#8fdcf2", 0) + p("M 0,420 C 500,330 1700,330 2400,420 L 2400,1350 L 0,1350 Z", "#b9ecf7", 0)
  + oval(1290, 300, 62, 62, "#ffdf57", 0) + cloud(1010, 270, 1.15) + cloud(1400, 345, 0.9) + cloud(620, 225, 0.9) + cloud(1830, 215, 1.1)
  + p("M 0,620 C 400,520 800,560 1180,600 C 1500,540 1900,520 2400,610 L 2400,1350 L 0,1350 Z", "#9fd6a0", 0)
  + p("M 0,730 C 300,740 500,720 700,660 C 900,600 1100,622 1200,640 C 1350,600 1560,610 1700,660 C 1840,710 2100,740 2400,730 L 2400,1350 L 0,1350 Z", "#7cc283", 0));

const win = (x, y, w, h, sw = 5) => rect(x, y, w, h, "#bfe9f5", 0) + p(`M ${x},${y + h} L ${x},${y + h * 0.5} L ${x + w * 0.6},${y} L ${x + w * 0.95},${y} Z`, "#dcf5fb", 0)
  + rect(x, y, w, h, "none", sw) + p(`M ${x + w / 2},${y} V ${y + h} M ${x},${y + h / 2} H ${x + w}`, "none", sw * 0.7) + rect(x - 8, y + h, w + 16, 12, "#ffffff", sw * 0.8);
const door = (x, y, w, h, c, sw = 5) => box(x, y, w, h, c, sw) + rect(x + w * 0.25, y + h * 0.12, w * 0.5, h * 0.26, "#bfe9f5", sw * 0.7) + oval(x + w * 0.82, y + h * 0.55, 5, 5, "#ffd92e", 3);
/** gabled house: wall from top to base, roof peak `rise` above */
const house = (x, top, w, base, rise, wall, roof, inside, sw = 6) =>
  box(x, top, w, base - top, wall, sw, 0.2)
  + p(`M ${x - 24},${top + 6} L ${x + w / 2},${top - rise} L ${x + w + 24},${top + 6} Z`, roof, 0)
  + p(`M ${x - 24},${top + 6} L ${x + w / 2},${top - rise} L ${x + w * 0.36},${top + 6} Z`, DARK, 0)
  + p(`M ${x - 24},${top + 6} L ${x + w / 2},${top - rise} L ${x + w + 24},${top + 6} Z`, "none", sw) + inside;

// houses stand on the ground: base line 760 = "back", 900 to 950 = "side" (FlatStage.ts)
layer("lemon_street", "back",
  tree(1085, 700, 0.62) + tree(1330, 698, 0.56, "#63bb5c", "#4c9c4b")
  + house(905, 560, 140, 760, 80, "#f6d7a7", "#b5563f", win(935, 590, 38, 46, 4) + door(985, 660, 40, 100, "#4d7ea8", 4), 5)
  + house(1365, 550, 150, 760, 86, "#cfe0b0", "#6a6f9c", win(1440, 585, 40, 48, 4) + door(1390, 660, 42, 100, "#b5563f", 4), 5)
  + tree(890, 790, 0.9, "#63bb5c", "#4c9c4b"));
const sideHouses =
  house(560, 440, 265, 900, 130, "#f2a7a0", "#8f4453", win(610, 490, 68, 82) + win(720, 490, 68, 82) + win(720, 660, 68, 82) + door(612, 660, 76, 240, "#3f8f86"))
  + house(1600, 430, 275, 900, 135, "#a9c8ee", "#4d5d92", win(1640, 485, 70, 84) + win(1760, 485, 70, 84) + win(1640, 655, 70, 84) + door(1760, 655, 80, 245, "#e08a3c"))
  + house(60, 330, 430, 950, 190, "#f8e3a0", "#c9713b", win(150, 400, 90, 108) + win(320, 400, 90, 108))
  + house(1945, 345, 440, 950, 190, "#f4c3d4", "#8a5f9c", win(2010, 415, 90, 108) + win(2190, 415, 90, 108));

const VP = [1200, 640];
/** point at height y on the road line that reaches x at y 1350 */
const along = (x, y) => VP[0] + ((x - VP[0]) * (y - VP[1])) / (1350 - VP[1]);
const strip = (x0, x1, y0, y1, fill, sw = 0) => p(`M ${along(x0, y0)},${y0} L ${along(x1, y0)},${y0} L ${along(x1, y1)},${y1} L ${along(x0, y1)},${y1} Z`, fill, sw);
const edge = (x, y0, sw) => p(`M ${along(x, y0)},${y0} L ${along(x, 1350)},1350`, "none", sw);
const bush = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, p("M -100,0 C -130,-50 -80,-80 -55,-62 C -40,-110 40,-110 52,-64 C 86,-84 130,-44 100,0 Z", "#4fae5a", 0) + p("M -100,0 C -130,-50 -80,-80 -55,-62 C -60,-40 -62,-20 -40,0 Z", "#3b9149", 0) + p("M -100,0 C -130,-50 -80,-80 -55,-62 C -40,-110 40,-110 52,-64 C 86,-84 130,-44 100,0 Z", "none", 6));
/** striped awning: `n` stripes between x and x + w, with round flaps */
const awning = (x, y, w, h, n, a, b) => {
  const s = w / n, flap = (i) => `M ${x + i * s},${y + h} a ${s / 2},26 0 0 0 ${s},0`;
  let o = "";
  for (let i = 0; i < n; i++) {
    const t = (k) => x + 34 + ((w - 68) / n) * k;
    o += p(`M ${t(i)},${y} L ${t(i + 1)},${y} L ${x + (i + 1) * s},${y + h} a ${s / 2},26 0 0 1 ${-s},0 Z`, i % 2 ? b : a, 5);
  }
  return o + p(`M ${x + 34},${y} L ${x + w - 34},${y}`, "none", 8) + p(`M ${x},${y + h} L ${x + s * 2},${y + h} L ${x + 34 + ((w - 68) / n) * 2},${y} L ${x + 34},${y} Z ${flap(0)} ${flap(1)}`, DARK, 0);
};

const leftStall = (goods, sign, price, c) =>
  oval(490, 1122, 250, 20, DARK, 0)
  + rect(318, 560, 20, 340, "#a8744a", 6) + rect(646, 560, 20, 340, "#a8744a", 6)
  + goods
  + box(286, 900, 412, 216, "#d39a5f", 7, 0.16) + rect(270, 880, 444, 30, "#e5b57c", 7, 6)
  + rect(322, 938, 340, 148, "#ffffff", 6, 8) + text(492, 1000, 50, sign) + text(492, 1066, 64, price, "#1f9a4c")
  + awning(262, 500, 460, 96, 8, c, "#ffffff");

const jar = (x, y) => rect(x, y, 62, 78, "rgba(225,244,250,.85)", 5, 12) + rect(x + 6, y - 12, 50, 14, "#c9d3da", 5, 4);
const rightStand = (sign, goods) =>
  oval(1915, 1122, 235, 20, DARK, 0)
  + p("M 1762,650 V 900 M 2068,650 V 900", INK, 20) + p("M 1762,650 V 900 M 2068,650 V 900", "none", 9, "#a8744a")
  + g("rotate(-2 1915 650)", rect(1724, 598, 382, 100, "#f7e7c4", 7, 4) + text(1915, 668, 62, sign, "#e2564a"))
  + jar(1776, 818) + goods
  + box(1742, 908, 168, 208, "#c99a68", 7, 0.18) + box(1910, 908, 172, 208, "#d8ab78", 7, 0.12) + p("M 1742,975 H 2082 M 1742,1044 H 2082", "none", 5)
  + p("M 1800,908 V 975 M 1990,908 V 975 M 1860,975 V 1044 M 2030,975 V 1044 M 1800,1044 V 1116 M 1970,1044 V 1116", "none", 4) + rect(1722, 890, 380, 24, "#e5bd8d", 7, 5);

layer("lemon_street", "side", sideHouses + bush(528, 950, 0.62) + bush(1912, 950, 0.62));
layer("lemon_street", "ground",
  // lawns, then pavement, kerbs and road all run to one vanishing point
  p("M 0,935 L 500,935 L 555,885 L 840,885 L 895,748 L 1060,748 L 1150,668 L 1250,668 L 1350,748 L 1520,748 L 1590,885 L 1885,885 L 1935,935 L 2400,935 L 2400,1350 L 0,1350 Z", "#8fcf7c", 0)
  + strip(176, 2224, 668, 1350, "#e9dfcf") + edge(176, 668, 5) + edge(2224, 668, 5) + strip(700, 1700, 668, 1350, "#6f7480") + strip(660, 740, 668, 1350, "#cfc4b2") + strip(1660, 1740, 668, 1350, "#cfc4b2")
  + edge(740, 668, 6) + edge(660, 668, 5) + edge(1660, 668, 6) + edge(1740, 668, 5)
  + [[700, 740], [790, 850], [920, 1010], [1110, 1260]].map(([a, b]) => strip(1180, 1220, a, b, "#f5e6a8")).join(""));
const lemons = g("translate(1950 896)", lemon(-40, -26, 26, -10) + lemon(16, -24, 26, 15) + lemon(72, -26, 26, -25) + lemon(-12, -62, 26, 5) + lemon(44, -62, 26, -12));
layer("lemon_street", "near", leftStall([372, 462, 552].map((x) => g(`translate(${x} 742) scale(.56)`, squeezer(10))).join(""), "SQUEEZERS", "$100", "#3cc4b0") + rightStand("LEMONADE", lemons));
/** a computer chip, centre at 0,0, body 100 x 100 */
const chip = (label = "", c = "#2d3440") => {
  let legs = "";
  for (const i of [-32, -11, 11, 32]) legs += `M ${i},-64 V 64 M -64,${i} H 64 `;
  return p(legs, "none", 14) + p(legs, "none", 5, "#e8c34a") + rect(-50, -50, 100, 100, c, 0, 8) + rect(-50, -50, 24, 100, DARK, 0, 8) + rect(-50, -50, 100, 100, "none", 7, 8) + rect(-28, -28, 56, 56, "#76c043", 5, 5) + (label ? text(0, 13, 34, label) : "");
};
const at = (x, y, s, body) => g(`translate(${x} ${y}) scale(${s})`, body);

// the same street with chips on the stall: "swap the squeezers for computer chips"
for (const n of ["far", "back", "side", "ground"]) assets[`flat_chip_street_${n}`] = assets[`flat_lemon_street_${n}`];
layer("chip_street", "near", leftStall([386, 492, 598].map((x) => at(x, 828, 0.72, chip())).join(""), "AI CHIPS", "$$$", "#76c043") + rightStand("AI LAB", at(1982, 838, 0.9, chip())));

// flat coloured backdrops for ideas and close-ups
for (const [name, a, b, c] of [["yellow", "#f4cf3f", "#f7dc6b", "#fbeaa3"], ["blue", "#2f6f9f", "#3c82b5", "#4f97ca"], ["red", "#c9483f", "#d8604f", "#e57b66"]])
  layer(`plain_${name}`, "far", rect(0, 0, 2400, 1350, a, 0) + oval(1200, 860, 1060, 800, b, 0) + oval(1200, 880, 700, 560, c, 0));

// a wooden table seen from above
let grain = "";
for (let i = 0; i < 6; i++) grain += p(`M 0,${i * 230 + 110} H 2400`, "none", 7, "#8a5a36") + p(`M ${300 + i * 260},${i * 230 + 170} q 160,-22 340,0 M ${1500 - i * 170},${i * 230 + 250} q 200,24 420,2`, "none", 5, "#b07b4b");
layer("table", "far", rect(0, 0, 2400, 1350, "#c38d5a", 0) + grain);

// a stage for the big announcement: the speaker stands between the screen and the lectern
const curtain = (x, w, n, c, d) => { let o = ""; for (let i = 0; i < n; i++) o += rect(x + (i * w) / n, -20, w / n, 1100, i % 2 ? c : d, 5); return o; };
layer("stage", "far", rect(0, 0, 2400, 1350, "#232a45", 0) + p("M 900,0 L 1500,0 L 2000,1000 L 400,1000 Z", "#2e3759", 0));
layer("stage", "mid", rect(700, 215, 1000, 545, "#ffffff", 10, 8) + at(1200, 400, 2, chip()) + text(1200, 655, 104, "$100 BILLION") + curtain(120, 470, 7, "#b93a3a", "#a02f33") + curtain(1810, 470, 7, "#b93a3a", "#a02f33"));
layer("stage", "near", p("M 0,960 H 2400 V 1350 H 0 Z", "#8a5a3c", 0) + p("M 0,960 H 2400 M 0,1180 H 2400", "none", 8) + p("M 0,1180 H 2400 V 1350 H 0 Z", "#5d3b2a", 0));
const crowdHead = (x, y, s) => at(x, y, s, p("M -120,210 C -120,90 -60,70 0,70 C 60,70 120,90 120,210 Z", "#4a5168", 8) + oval(0, 0, 82, 82, "#5b637d", 8));
layer("stage", "front", g("translate(-480 0)", p("M 1085,850 H 1315 L 1290,1230 H 1110 Z", "#c98a4e", 0) + p("M 1085,850 H 1140 L 1150,1230 H 1110 Z", DARK, 0) + p("M 1085,850 H 1315 L 1290,1230 H 1110 Z", "none", 8) + rect(1060, 820, 280, 38, "#dca367", 8, 6)
  + p("M 1290,820 C 1290,770 1270,760 1255,748", "none", 8) + oval(1250, 742, 15, 12, INK, 0)) + [300, 540, 790, 1620, 1860, 2100].map((x, i) => crowdHead(x, 1190 + (i % 2) * 24, 1.25)).join(""));

// a meeting room high above a city
const towers = (c, list) => list.map(([x, top, w]) => rect(x, top, w, 900 - top, c, 0)).join("");
layer("office", "far", rect(0, 0, 2400, 1350, "#a9dcf0", 0) + cloud(760, 330, 1) + cloud(1660, 270, 0.9)
  + towers("#86bcd6", [[280, 520, 150], [520, 430, 120], [760, 560, 190], [1060, 470, 130], [1290, 540, 170], [1560, 410, 140], [1780, 530, 200], [2060, 460, 150]])
  + towers("#669fbd", [[180, 640, 190], [430, 590, 140], [660, 680, 170], [930, 610, 150], [1180, 690, 180], [1440, 600, 130], [1660, 670, 170], [1930, 620, 180]]));
const panes = [[300, 560], [920, 560], [1540, 560]];
layer("office", "mid", p(`M 0,0 H 2400 V 1350 H 0 Z ${panes.map(([x, w]) => `M ${x},260 V 820 H ${x + w} V 260 Z`).join(" ")}`, "#e9e2d4", 0).replace("<path", '<path fill-rule="evenodd"')
  + panes.map(([x, w]) => p(`M ${x + 70},820 L ${x + 300},260 H ${x + 400} L ${x + 170},820 Z`, "rgba(255,255,255,.28)", 0) + rect(x, 260, w, 560, "none", 10) + p(`M ${x + w / 2},260 V 820`, "none", 7) + rect(x - 16, 820, w + 32, 24, "#ffffff", 7)).join(""));
layer("office", "near", p("M 0,975 H 2400 V 1350 H 0 Z", "#7f8fa6", 0) + rect(-10, 945, 2420, 34, "#cfc4b2", 7)
  + oval(2010, 1112, 120, 16, DARK, 0) + p("M 2010,900 C 1900,880 1890,740 1920,690 C 1975,740 2000,800 2010,900 C 2000,780 2010,680 2060,620 C 2100,720 2070,820 2010,900 C 2060,800 2130,770 2170,780 C 2150,870 2090,910 2010,900 Z", "#4fae5a", 7) + p("M 1945,900 H 2075 L 2055,1110 H 1965 Z", "#e08a3c", 7) + p("M 1945,900 H 1985 L 1993,1110 H 1965 Z", DARK, 0)
  + box(290, 800, 260, 304, "#a8744a", 7, 0.18) + p("M 290,900 H 550 M 290,1000 H 550", "none", 6) + [850, 950, 1050].map((y) => rect(395, y, 50, 12, "#ffd92e", 4, 4)).join("") + at(420, 742, 0.9, chip()));

// a hall of rented computers
const rack = (x, y, w, h, n, sw = 7) => {
  const u = (h - 40) / n; let o = box(x, y, w, h, "#39435c", sw, 0.16);
  for (let i = 0; i < n; i++) {
    const yy = y + 24 + i * u;
    o += rect(x + w * 0.1, yy, w * 0.8, u * 0.72, "#222a3d", sw * 0.6, 4) + [0, 1, 2].map((k) => oval(x + w * (0.2 + 0.1 * k), yy + u * 0.36, w * 0.025, w * 0.025, ["#76c043", "#76c043", "#ffd92e"][(k + i) % 3], 0)).join("") + p(`M ${x + w * 0.56},${yy + u * 0.36} H ${x + w * 0.8}`, "none", 5, "#5f6d8f");
  }
  return o;
};
layer("datacenter", "far", rect(0, 0, 2400, 1350, "#1c2540", 0) + p("M 1020,520 H 1380 V 800 H 1020 Z", "#2b3a63", 0) + p("M 0,0 H 2400 L 1380,520 H 1020 Z", "#26304f", 0)
  + p("M 1150,0 H 1250 L 1215,520 H 1185 Z", "#bfe9f5", 0));
layer("datacenter", "mid", [[600, 330, 190, 620, 8], [800, 405, 140, 490, 8], [948, 460, 96, 380, 8], [1610, 330, 190, 620, 8], [1460, 405, 140, 490, 8], [1356, 460, 96, 380, 8]].map((r) => rack(...r, 5)).join(""));
layer("datacenter", "near", p("M 0,1010 L 640,900 L 1030,800 H 1370 L 1760,900 L 2400,1010 V 1350 H 0 Z", "#46527a", 0) + p("M 1030,800 L 240,1350 M 1370,800 L 2160,1350 M 1200,800 V 1350 M 820,905 H 1580 M 520,1080 H 1880", "none", 5, "#5b6996")
  + rack(230, 215, 340, 860, 8) + rack(1830, 215, 340, 860, 8));

// a telephone maker's storeroom in the nineties
const deskPhone = (c = "#e9dfcf") => p("M -70,40 C -70,0 -50,-18 0,-18 C 50,-18 70,0 70,40 Z", c, 7) + rect(-28, -4, 56, 36, "#ffffff", 4, 4) + p("M -18,6 H 18 M -18,15 H 18 M -18,24 H 18", "none", 4) + p("M -84,-14 C -84,-52 84,-52 84,-14 L 50,-12 C 46,-30 -46,-30 -50,-12 Z", c, 7);
const carton = (x, y, w, h, label) => box(x, y, w, h, "#d39a5f", 6, 0.16) + rect(x + w * 0.42, y, w * 0.16, h * 0.34, "#efd3a3", 4) + text(x + w / 2, y + h * 0.78, 30, label);
const shelf = (x, w) => [420, 620, 820].map((y, i) => rect(x, y, w, 22, "#8a97ab", 6) + [0, 1, 2].map((k) => (k + i) % 3 === 1 ? at(x + w * (0.17 + 0.33 * k), y - 43, 1, deskPhone(["#e9dfcf", "#e2564a", "#3c82b5"][i])) : carton(x + w * (0.03 + 0.33 * k), y - 130, w * 0.27, 130, "PHONES")).join("")).join("")
  + rect(x - 14, 240, 22, 780, "#6d7a90", 6) + rect(x + w - 8, 240, 22, 780, "#6d7a90", 6);
layer("nineties", "far", rect(0, 0, 2400, 1350, "#d9c7a0", 0) + p("M 0,700 H 2400 V 1350 H 0 Z", "#b98f5f", 0) + p("M 0,700 H 2400", "none", 8)
  + rect(960, 250, 480, 330, "#ffffff", 9, 4) + p("M 1000,540 L 1120,480 L 1220,500 L 1390,300 M 1390,300 L 1330,318 M 1390,300 L 1384,362", "none", 14, "#1f9a4c"));
layer("nineties", "mid", shelf(290, 560) + shelf(1550, 560));
layer("nineties", "near", p("M 0,985 H 2400 V 1350 H 0 Z", "#9aa3ad", 0) + p("M 0,985 H 2400 M 0,1160 H 2400 M 300,985 L 120,1350 M 900,985 L 800,1350 M 1500,985 L 1600,1350 M 2100,985 L 2280,1350", "none", 5) + carton(250, 930, 250, 175, "PHONES") + carton(290, 800, 190, 130, "PHONES") + carton(1900, 900, 270, 205, "PHONES"));

// ---- characters. Units: head radius 200, origin = head centre, +x = the side they face
const R = 200;
const TORSO = "M -76,180 C -112,204 -136,330 -136,430 C -136,498 -100,514 0,514 C 100,514 136,498 136,430 C 136,330 112,204 76,180 Z";
/** each view: hair (over the head), behind (under it), clothes (clipped to the torso) */
const character = (id, { skin, shirt, top, front, side, back, head: face }) => {
  const head = [-260, -360, 520, 590], torso = [-160, 160, 320, 380];
  const at = ([x, y, w, h]) => ({ r: R, x: (x + w / 2) / R, y: (y + h / 2) / R });
  for (const [v, { behind = "", hair, clothes }] of Object.entries({ "": front, ...(side && { _side: side, _back: back }) })) {
    save(`${id}__head${v}`, head, 2, behind + (face ?? oval(0, 0, R - 7, R - 7, skin, 14)) + hair, { kind: "part", ...at(head), top });
    save(`${id}__torso${v}`, torso, 2, `<clipPath id="t"><path d="${TORSO}"/></clipPath><g clip-path="url(#t)">${p(TORSO, shirt, 0)}${clothes}</g>${p(TORSO, "none", 13)}`, { kind: "part", ...at(torso) });
  }
  // the bust record only carries the proportions (card canvas 800 x 1000, head centre at 400, 300); it is never drawn
  assets[id] = {
    file: `${id}__head.svg`, w: 800, h: 1000, kind: "bust", build: "adult", head: { cx: 400, cy: 300, r: R }, shoulders: { y: 545, left: 285, right: 515 }, hipY: 800,
    face: { eyesY: 0.08, browsY: -0.24, mouthY: 0.5, featureScale: 0.85 }, extras: [], parts: { torso: `${id}__torso`, head: `${id}__head`, ...(side && { views: Object.fromEntries(["side", "back"].map((v) => [v, { torso: `${id}__torso_${v}`, head: `${id}__head_${v}` }])) }) },
  };
};

const HAIR = "#5b3420", STRAND = "#3a1f12";
const apron = p("M -70,250 L 70,250 L 92,340 L 150,360 L 150,540 L -200,540 L -200,360 L -92,340 Z", "#2f9e8f", 10) + p("M -70,250 L -84,170 M 70,250 L 84,170", "none", 10)
  + p("M -56,408 H 56 V 462 Q 0,482 -56,462 Z", "#2a8a7d", 8) + lemon(0, 318, 34, -18);
const bow = p("M 0,222 L -46,200 L -46,246 Z M 0,222 L 46,200 L 46,246 Z", "#e2564a", 9) + oval(0, 222, 12, 12, "#e2564a", 8);
character("lenny", {
  skin: "#f3c79b", top: -1.2, shirt: "#ffffff",
  front: {
    hair: p("M -194,18 C -226,-92 -190,-206 -88,-226 C -30,-262 92,-262 150,-214 C 206,-190 214,-96 190,-28 C 176,-74 152,-104 112,-118 C 66,-84 -16,-82 -62,-112 C -104,-96 -140,-66 -152,-14 C -166,-6 -184,2 -194,18 Z", HAIR, 13)
      + p("M -62,-112 C -44,-150 -8,-176 40,-184 M 112,-118 C 122,-146 120,-168 110,-186", "none", 8, STRAND),
    clothes: apron + bow,
  },
  side: {
    hair: p("M 178,-104 C 226,-180 160,-254 66,-240 C -50,-268 -212,-196 -212,-24 C -212,84 -164,158 -92,184 C -54,140 -44,84 -58,36 C -42,20 -26,-6 -16,-44 C 40,-62 120,-74 178,-104 Z", HAIR, 13)
      + p("M 60,-140 C 100,-150 140,-166 160,-192 M -60,-110 C -40,-150 0,-180 50,-188 M -150,40 C -130,90 -120,110 -100,130", "none", 8, STRAND),
    clothes: g("translate(52 0)", apron + bow),
  },
  back: {
    hair: p("M -188,66 C -226,-80 -196,-222 -70,-238 C 20,-268 190,-232 206,-84 C 216,0 204,50 188,66 C 150,150 70,166 0,158 C -70,166 -150,150 -188,66 Z", HAIR, 13)
      + p("M -20,-120 C -70,-100 -110,-60 -120,0 M 10,-124 C 70,-110 112,-60 122,10 M -4,-100 C -14,-40 -10,10 4,60", "none", 8, STRAND),
    clothes: p("M -84,170 L 60,372 M 84,170 L -60,372", INK, 36) + p("M -84,170 L 60,372 M 84,170 L -60,372", "none", 18, "#2f9e8f") + rect(-160, 366, 320, 40, "#2f9e8f", 9)
      + p("M 0,386 L -30,462 M 0,386 L 34,458", INK, 22) + p("M 0,386 L -30,462 M 0,386 L 34,458", "none", 8, "#2f9e8f")
      + p("M 0,386 L -62,352 L -62,420 Z M 0,386 L 62,352 L 62,420 Z", "#3cc4b0", 9) + oval(0, 386, 13, 13, "#3cc4b0", 8),
  },
});

const puff = p("M -120,-196 C -176,-214 -170,-292 -112,-292 C -106,-346 -24,-354 -4,-314 C 46,-330 84,-280 56,-244 C 70,-208 32,-182 0,-188 Z", "#2b1a1c", 13);
const BLUE = "#4a78b8", button = (x, y) => oval(x, y, 10, 10, "#ffd92e", 6);
const straps = (d) => p(d, INK, 34) + p(d, "none", 16, BLUE);
const dungarees = p("M -62,286 L 62,286 L 78,372 L 150,392 L 150,540 L -200,540 L -200,392 L -78,372 Z", BLUE, 10) + straps("M -56,292 L -82,176 M 56,292 L 82,176") + button(-54, 300) + button(54, 300)
  + p("M -34,322 H 34 V 366 Q 0,382 -34,366 Z", "#3d669f", 8);
character("mia", {
  skin: "#b9774a", top: -1.1, shirt: "#ff8f6b",
  front: {
    behind: puff,
    hair: p("M -196,30 C -230,-100 -160,-216 0,-216 C 160,-216 226,-104 194,10 C 178,-58 140,-108 66,-132 C -26,-124 -120,-84 -154,6 C -168,10 -184,18 -196,30 Z", "#2b1a1c", 13)
      + p("M -150,-146 C -70,-206 70,-212 150,-146 L 130,-118 C 60,-172 -60,-170 -130,-112 Z", "#ffd92e", 10) + oval(-176, 74, 13, 13, "#ffd92e", 8),
    clothes: dungarees,
  },
  side: {
    behind: g("translate(-72 42)", puff),
    hair: p("M 186,-60 C 176,-166 96,-218 0,-216 C -146,-214 -218,-110 -210,14 C -206,92 -164,156 -104,178 C -74,140 -66,96 -70,56 C -36,30 -8,-14 6,-62 C 70,-84 130,-84 186,-60 Z", "#2b1a1c", 13)
      + p("M 14,-216 C -20,-150 -66,-60 -92,50 L -58,44 C -32,-50 12,-140 54,-210 Z", "#ffd92e", 10) + oval(-46, 78, 13, 13, "#ffd92e", 8),
    clothes: g("translate(52 0)", dungarees),
  },
  back: {
    hair: p("M -190,60 C -226,-92 -160,-216 0,-216 C 160,-216 226,-92 190,60 C 160,146 80,164 0,160 C -80,164 -160,146 -190,60 Z", "#2b1a1c", 13) + g("translate(54 78)", puff)
      + p("M -178,-104 C -90,-34 90,-34 178,-104 L 192,-70 C 100,6 -100,6 -192,-70 Z", "#ffd92e", 10),
    clothes: p("M -160,372 H 160 V 540 H -160 Z", BLUE, 10) + straps("M -84,170 L 0,300 M 84,170 L 0,300 M 0,300 V 380") + p("M -84,430 H -22 V 478 Q -53,494 -84,478 Z M 22,430 H 84 V 478 Q 53,494 22,478 Z", "#3d669f", 8),
  },
});

// neighbours: plain white extras that differ by hair and shirt (front view only)
const button2 = p("M 0,200 V 514", "none", 6) + [270, 340, 410].map((y) => oval(0, y, 6, 6, INK, 0)).join("");
character("neighbour_a", { skin: "#ffffff", top: -1.15, shirt: "#8fb8e8", front: {
  hair: p("M -196,0 C -220,-120 -150,-232 0,-230 C 150,-232 220,-120 196,0 C 176,-60 160,-96 120,-120 C 40,-96 -60,-96 -120,-122 C -160,-96 -176,-60 -196,0 Z", "#c9713b", 13), clothes: button2 } });
character("neighbour_b", { skin: "#ffffff", top: -1.05, shirt: "#b59ad6", front: {
  behind: p("M -190,-60 C -256,50 -250,170 -196,206 C -140,222 140,222 196,206 C 250,170 256,50 190,-60 Z", "#e3b34c", 13),
  hair: p("M -198,30 C -216,-130 -130,-214 0,-214 C 130,-214 216,-130 198,30 C 180,-60 110,-120 20,-140 C -70,-120 -170,-60 -198,30 Z", "#e3b34c", 13), clothes: p("M -60,176 Q 0,250 60,176", "#ffffff", 8) } });
character("neighbour_c", { skin: "#ffffff", top: -1, shirt: "#9aa3ad", front: {
  hair: p("M -198,20 C -226,-40 -206,-110 -172,-120 C -176,-70 -180,-20 -198,20 Z M 198,20 C 226,-40 206,-110 172,-120 C 176,-70 180,-20 198,20 Z", "#8a8f98", 11) + p("M -36,-150 Q 0,-168 36,-150", "none", 7, "#c9ccd2"),
  clothes: p("M 0,200 L -22,250 L 0,400 L 22,250 Z", "#e2564a", 8) } });

// companies: never real people. Each is a white figure in its colour with a bowler hat and a name badge
const badge = (name) => rect(-96, 352, 192, 62, "#ffffff", 8, 8) + text(0, 352 + 31 + Math.min(44, 255 / name.length) * 0.36, Math.min(44, 255 / name.length), name);
const company = (id, name, c, dark) => character(id, { skin: "#ffffff", top: -1.35, shirt: c, front: {
  hair: p("M -150,-118 C -160,-290 160,-290 150,-118 Z", c, 13) + p("M -152,-150 H 152 V -112 H -152 Z", dark, 9) + p("M -236,-112 C -130,-84 130,-84 236,-112 C 236,-70 130,-56 0,-56 C -130,-56 -236,-70 -236,-112 Z", c, 12),
  clothes: p("M -50,176 L 0,330 L 50,176 Z", "#ffffff", 8) + p("M 0,214 L -18,250 L 0,326 L 18,250 Z", dark, 7) + p("M 0,330 V 520", "none", 7) + badge(name) } });
company("nvidia", "NVIDIA", "#76c043", "#3f7d22");
company("amd", "AMD", "#f08a3c", "#a3491a");
company("coreweave", "COREWEAVE", "#4f7fe0", "#274a9c");
company("lucent", "LUCENT", "#d9473f", "#8c2420");
// the robot customer
character("openai", {
  top: -1.1, shirt: "#c3cedb",
  head: rect(-226, -50, 46, 110, "#8c9bb0", 11, 12) + rect(180, -50, 46, 110, "#8c9bb0", 11, 12) + rect(-188, -176, 376, 352, "#dbe4ee", 14, 74),
  front: { behind: p("M 0,-176 V -262", "none", 14) + oval(0, -284, 26, 26, "#ffd92e", 11), hair: "",
    clothes: p("M -150,300 H 150", "none", 7) + [-70, 0, 70].map((x, i) => oval(x, 262, 13, 13, ["#e2564a", "#ffd92e", "#76c043"][i], 6)).join("") + badge("OPENAI") },
});

// bold even brows in place of the library's tapered ones, which go thin on flat faces (same ids, so every expression uses them)
const brow = (id, w, h, d) => save(id, [0, 0, w, h], 1, p(d, "none", 34), { kind: "feature", sheet: "brows", cx: w / 2, cy: h / 2 });
brow("brow_short", 150, 70, "M 20,48 Q 75,4 130,48");
brow("brow_flat", 216, 70, "M 20,48 Q 108,6 196,48");
brow("brow_raised", 200, 104, "M 20,82 Q 92,-34 180,78");
brow("brow_high_arc", 204, 124, "M 20,100 Q 92,-46 184,100");
brow("brow_angry", 196, 110, "M 20,22 L 176,88");
brow("brow_worried", 196, 110, "M 20,88 Q 110,60 176,22");
brow("brow_skeptical", 214, 110, "M 20,84 Q 80,104 112,52 Q 146,2 194,36");

const eye = (id, w, h, d) => save(id, [0, 0, w, h], 2, p(d, "none", 17), { kind: "feature", sheet: "eyes", cx: w / 2, cy: h / 2 });
eye("eye_happy_arc", 134, 84, "M 12,70 Q 67,-40 122,70");
eye("eye_closed_line", 114, 40, "M 12,14 Q 57,38 102,14");
eye("eye_sad_arc", 114, 50, "M 12,14 Q 57,62 102,14");

save("prop_squeezer", [-10, 0, 140, 310], 2, squeezer(11), { kind: "prop", axis: "center", grip: { x: 72, y: 225 }, axisDeg: 0, lengthPx: 310, lengthHD: 0.72 });
save("prop_lemon", [-70, -50, 140, 100], 3, lemon(0, 0, 40), { kind: "prop", axis: "center", grip: { x: 70, y: 90 }, axisDeg: 0, lengthPx: 140, lengthHD: 0.34 });



const mouth = (id, w, h, d) => save(id, [0, 0, w, h], 2, p(d, "none", 13), { kind: "feature", sheet: "mouths", cx: w / 2, cy: h / 2 });
mouth("mouth_smile", 130, 56, "M 12,14 Q 65,66 118,14");
mouth("mouth_smile_wide", 160, 64, "M 12,14 Q 80,78 148,14");
mouth("mouth_smirk", 130, 56, "M 12,38 Q 78,50 118,12");
mouth("mouth_dash", 110, 26, "M 12,13 H 98");
mouth("mouth_frown", 130, 56, "M 12,42 Q 65,-8 118,42");
mouth("mouth_wavy", 140, 44, "M 12,26 Q 32,4 52,22 T 92,22 T 128,18");
// looking sideways is a dot off centre, not the library's ringed eye
save("eye_side", [0, 0, 114, 130], 2, oval(80, 65, 25, 36, "#000000", 0), { kind: "feature", sheet: "eyes", cx: 57, cy: 65 });

const bill = g("rotate(-4 120 60)", rect(10, 12, 220, 96, "#8fd694", 0, 6) + rect(10, 12, 46, 96, DARK, 0) + rect(10, 12, 220, 96, "none", 8, 6) + oval(120, 60, 42, 34, "#c9efc6", 5) + text(120, 76, 42, "100", "#1f7a3c") + oval(36, 60, 8, 8, "#1f7a3c", 0) + oval(204, 60, 8, 8, "#1f7a3c", 0));
save("prop_bill", [0, 0, 240, 120], 3, bill,
  { kind: "prop", axis: "center", grip: { x: 26, y: 84 }, axisDeg: 0, lengthPx: 240, lengthHD: 0.62, noMirror: true });

// ---- props for the scenes. Drawn upright; `lengthHD` = the image width in head diameters when held
const prop = (id, w, h, body, lengthHD, grip = [0.5, 0.9]) => save(id, [0, 0, w, h], 3, body, { kind: "prop", axis: "center", grip: { x: w * grip[0], y: h * grip[1] }, axisDeg: 0, lengthPx: w, lengthHD, noMirror: true });
prop("prop_chip", 140, 140, at(70, 70, 1, chip()), 0.5);
prop("prop_bulb", 200, 260, p("M 100,14 C 40,14 14,58 14,98 C 14,146 58,158 62,196 H 138 C 142,158 186,146 186,98 C 186,58 160,14 100,14 Z", "#ffe36b", 9) + p("M 70,188 L 76,110 L 100,134 L 124,110 L 130,188", "none", 7) + rect(62, 194, 76, 44, "#9aa3ad", 8, 8) + p("M 62,216 H 138", "none", 6), 0.55);
prop("prop_bubble", 260, 260, oval(130, 130, 118, 118, "rgba(190,233,250,.55)", 8) + p("M 52,104 C 60,70 84,50 116,44", "none", 13, "#ffffff") + oval(48, 136, 8, 8, "#ffffff", 0) + p("M 198,180 C 184,200 166,212 146,216", "none", 9, "#e6a8d8"), 0.8);
prop("prop_calendar_sept", 340, 280, p("M 20,262 L 44,40 H 296 L 320,262 Z", "#eceb9d", 9) + p("M 20,262 L 44,40 H 84 L 72,262 Z", DARK, 0) + [70, 120, 170, 220, 270].map((x) => p(`M ${x},58 V 22`, "none", 10)).join("") + text(176, 136, 62, "SEPT") + text(176, 226, 96, "2025"), 0.8);
const lines = (x, w, ys) => p(ys.map((y) => `M ${x},${y} H ${x + w}`).join(" "), "none", 5, "#9db4cc");
const notebook = (entry) => g("rotate(-3 280 200)", rect(24, 24, 512, 352, "#3cc4b0", 9, 14) + rect(40, 34, 236, 332, "#fffdf4", 7, 6) + rect(284, 34, 236, 332, "#fffdf4", 7, 6) + lines(60, 196, [100, 150, 200, 250, 300]) + lines(304, 196, [250, 300]) + text(402, 108, 58, "SALES") + (entry ? text(402, 200, 78, "$100", "#1f9a4c") : "") + [80, 150, 220, 290].map((y) => p(`M 262,${y} H 298`, "none", 11)).join(""));
prop("prop_notebook", 560, 400, notebook(true), 1.4);
prop("prop_notebook_blank", 560, 400, notebook(false), 1.4);
prop("prop_recipe", 280, 340, g("rotate(3 140 170)", rect(16, 16, 248, 308, "#fffdf4", 9, 4) + text(140, 76, 44, "RECIPE") + lines(44, 130, [112, 146, 180]) + at(186, 250, 1, lemon(0, 0, 44)) + lines(44, 70, [230, 264])), 0.75, [0.5, 0.92]);
prop("prop_jar", 200, 250, rect(24, 46, 152, 190, "rgba(225,244,250,.85)", 9, 30) + rect(40, 16, 120, 34, "#c9d3da", 9, 8) + rect(42, 110, 116, 56, "#fffdf4", 6, 5) + text(100, 151, 34, "MONEY"), 0.5, [0.5, 0.9]);
// the bill that walks back across the road: the same note on two legs, one picture per step
for (const [n, a, b] of [["a", -26, 30], ["b", 8, -4]]) prop(`prop_bill_walk_${n}`, 260, 200, p(`M 92,104 L ${92 + a},184 h -16 M 168,104 L ${168 + b},184 h -16`, "none", 11) + at(10, 0, 1, bill), 1);
prop("prop_letter", 300, 380, rect(16, 16, 268, 348, "#fffdf4", 9, 4) + text(150, 82, 46, "LETTER") + text(150, 128, 40, "OF INTENT") + lines(44, 212, [166, 196, 226, 256]) + p("M 52,322 c 20,-40 30,10 48,-14 c 14,-20 18,20 40,-2", "none", 7) + p("M 170,326 H 250", "none", 5), 0.75, [0.5, 0.92]);
prop("prop_share", 340, 220, rect(12, 12, 316, 196, "#f7e7c4", 9, 4) + rect(28, 28, 284, 164, "none", 4) + text(170, 92, 50, "1 SHARE") + oval(170, 146, 34, 34, "#e08a3c", 6) + text(170, 160, 40, "1¢"), 0.8, [0.1, 0.6]);
prop("prop_penny", 160, 160, oval(80, 80, 70, 70, "#d9894a", 9) + p("M 34,40 A 62,62 0 0 0 34,120 A 92,92 0 0 1 34,40 Z", "#b56a30", 0) + oval(80, 80, 54, 54, "none", 4) + text(82, 102, 62, "1¢"), 0.36, [0.5, 0.95]);
prop("prop_phone_desk", 190, 120, at(95, 66, 1, deskPhone("#e2564a")), 0.7);
prop("prop_price_tag", 320, 200, g("rotate(-6 160 100)", p("M 20,100 L 84,28 H 300 V 172 H 84 Z", "#ffd92e", 9) + oval(82, 100, 13, 13, "#ffffff", 7) + text(200, 128, 88, "x2", "#c9483f")), 0.9, [0.2, 0.6]);
prop("prop_closed", 340, 220, p("M 60,76 L 170,14 L 280,76", "none", 8) + g("rotate(-4 170 140)", rect(22, 74, 296, 128, "#e2564a", 9, 10) + text(170, 162, 70, "CLOSED", "#ffffff")), 0.9);
prop("prop_calendar", 300, 280, p("M 20,262 L 44,40 H 256 L 280,262 Z", "#eceb9d", 9) + p("M 20,262 L 44,40 H 84 L 72,262 Z", DARK, 0) + [70, 110, 150, 190, 230].map((x) => p(`M ${x},58 V 22`, "none", 10)).join("") + text(156, 178, 96, "1999"), 0.8);
const glass = (full) => p("M 16,22 H 144 L 124,214 H 36 Z", "rgba(225,244,250,.6)", 0) + (full ? p("M 22,70 H 138 L 123,208 H 37 Z", "#ffd94a", 0) + lemon(112, 36, 24, -50) : "") + p("M 16,22 H 144 L 124,214 H 36 Z", "none", 8) + p("M 40,50 L 52,180", "none", 9, "#ffffff");
prop("prop_glass", 170, 230, glass(false), 0.4, [0.5, 0.6]);
prop("prop_glass_full", 170, 230, glass(true), 0.4, [0.5, 0.6]);
prop("prop_pitcher", 260, 300, g("translate(260 0) scale(-1 1)", p("M 190,90 C 262,80 262,216 182,206", "none", 30) + p("M 190,90 C 262,80 262,216 182,206", "none", 13, "#cfe9f2") + p("M 34,40 L 20,20 M 34,40 H 196 L 184,282 H 48 Z", "rgba(225,244,250,.9)", 9) + p("M 40,136 H 192 L 185,278 H 49 Z", "#ffe36b", 0) + lemon(96, 180, 26, 10) + p("M 34,40 H 196 L 184,282 H 48 Z", "none", 9)), 0.75, [0.11, 0.5]);
assets.prop_pitcher.noMirror = false; // the handle stays at the hand
const bundle = (x, y) => at(x, y, 1, p("M 0,30 L 30,0 H 170 L 140,30 Z", "#a9e3ad", 7) + p("M 140,30 L 170,0 V 34 L 140,64 Z", "#5fb56a", 7) + rect(0, 30, 140, 34, "#8fd694", 7) + rect(54, 30, 32, 34, "#f7e7c4", 6));
prop("prop_cash", 200, 90, bundle(14, 14), 0.6);
prop("prop_cash_pile", 560, 330, [[20, 248], [190, 248], [360, 248], [105, 182], [275, 182], [190, 116], [190, 50]].map(([x, y]) => bundle(x, y)).join(""), 1.6);

// chapter 2
prop("prop_calendar_aug", 340, 280, p("M 20,262 L 44,40 H 296 L 320,262 Z", "#eceb9d", 9) + p("M 20,262 L 44,40 H 84 L 72,262 Z", DARK, 0) + [70, 120, 170, 220, 270].map((x) => p(`M ${x},58 V 22`, "none", 10)).join("") + text(176, 136, 62, "AUG") + text(176, 226, 96, "2026"), 0.8);
prop("prop_chat", 320, 250, p("M 40,20 H 220 q 24,0 24,24 V 108 q 0,24 -24,24 H 96 L 52,168 L 60,132 H 40 q -24,0 -24,-24 V 44 q 0,-24 24,-24 Z", "#ffffff", 9) + [80, 130, 180].map((x) => oval(x, 76, 13, 13, "#3cc4b0", 5)).join("")
  + p("M 150,150 H 276 q 24,0 24,24 V 200 q 0,24 -24,24 H 266 L 276,244 L 236,224 H 150 q -24,0 -24,-24 V 174 q 0,-24 24,-24 Z", "#3cc4b0", 9) + p("M 156,176 H 268 M 156,198 H 232", "none", 8, "#ffffff"), 0.9);
// the letter nobody ever signed into a deal: the same sheet under cobwebs
const web = (x, y, r, a) => g(`translate(${x} ${y}) rotate(${a})`, [0, 30, 60, 90].map((d) => p(`M 0,0 L ${r * Math.cos((d * Math.PI) / 180)},${r * Math.sin((d * Math.PI) / 180)}`, "none", 4, "#8a8f98")).join("") + [0.35, 0.62, 0.9].map((k) => p(`M ${r * k},0 Q ${r * k * 0.8},${r * k * 0.22} ${r * k * 0.866},${r * k * 0.5} Q ${r * k * 0.58},${r * k * 0.58} ${r * k * 0.5},${r * k * 0.866} Q ${r * k * 0.22},${r * k * 0.8} 0,${r * k}`, "none", 4, "#8a8f98")).join(""));
prop("prop_letter_old", 300, 380, rect(16, 16, 268, 348, "#e6dcc0", 9, 4) + text(150, 82, 46, "LETTER") + text(150, 128, 40, "OF INTENT") + lines(44, 212, [166, 196, 226, 256]) + web(18, 18, 150, 0) + web(282, 362, 170, 180) + g("translate(4 206)", oval(226, 104, 13, 15, INK, 0) + p("M 206,92 L 246,118 M 206,118 L 246,92 M 202,105 H 250", "none", 4)), 0.75, [0.5, 0.92]);
const sheet = (id, w, h, body, c = "#fffdf4") => prop(id, w, h, rect(12, 12, w - 24, h - 24, c, 9, 5) + body, 0.9, [0.1, 0.6]);
sheet("prop_guarantee", 420, 260, text(210, 84, 50, "BACKED BY US") + text(210, 138, 36, "UP TO") + text(210, 206, 58, "$105 BILLION", "#1f9a4c"), "#e9f6dd");
sheet("prop_lease", 260, 320, text(130, 86, 60, "LEASE") + lines(44, 172, [124, 156, 188]) + p("M 48,256 c 20,-40 30,10 48,-14 c 14,-20 18,20 40,-2", "none", 7));
sheet("prop_stake", 340, 220, rect(28, 28, 284, 164, "none", 4) + text(170, 100, 40, "COREWEAVE") + text(170, 158, 54, "SHARES", "#274a9c"), "#dfe8fb");
sheet("prop_receipt", 300, 380, text(150, 84, 40, "ORDER No 1") + lines(44, 212, [122, 154, 186]) + text(150, 270, 76, "$6.3B", "#1f9a4c") + text(150, 326, 40, "TO START"));
prop("prop_share_stack", 420, 300, [[60, 64], [36, 42], [14, 20]].map(([x, y]) => rect(x, y, 330, 200, "#f7e7c4", 9, 4)).join("") + text(179, 108, 62, "SHARES") + text(179, 176, 46, "160 MILLION", "#a3491a"), 1);
prop("prop_for_rent", 320, 170, p("M 70,40 V 8 M 250,40 V 8", "none", 8) + rect(12, 36, 296, 120, "#ffd92e", 9, 8) + text(160, 118, 62, "FOR RENT"), 0.9);
prop("prop_bubble_chip", 320, 320, oval(160, 160, 146, 146, "rgba(190,233,250,.5)", 9) + at(160, 166, 1.25, chip()) + p("M 62,130 C 72,88 100,62 140,54", "none", 15, "#ffffff") + p("M 246,222 C 228,246 206,260 182,266", "none", 10, "#e6a8d8"), 1);

// ==== the long version (STORY_LONG.md), chapters 2 to 9

/** a finished place in other light: the same layers through a colour matrix (rows r g b, with an offset) */
const relight = (place, from, rows, names = ["far", "back", "side", "ground", "near"], redraw = (body) => body) => {
  const m = rows.map(([r, g2, b, o]) => `${r} ${g2} ${b} 0 ${o}`).join(" ");
  for (const name of names) layer(place, name, `<filter id="t" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="${m} 0 0 0 1 0"/></filter><g filter="url(#t)">${rect(0, 0, 2400, 1350, "none", 0)}${redraw(bodies[`${from}_${name}`], name)}</g>`);
};
const SUN = oval(1290, 300, 62, 62, "#ffdf57", 0);
relight("rain_street", "lemon_street", [[0.42, 0.2, 0.1, 0], [0.16, 0.5, 0.12, 0.01], [0.16, 0.24, 0.42, 0.05]], undefined, (body) => body.replace(SUN, ""));
relight("sunset_street", "lemon_street", [[0.95, 0.16, 0, 0.08], [0.1, 0.78, 0, 0.02], [0.08, 0.1, 0.58, 0.06]], undefined, (body, name) => name !== "far" ? body : body.replace("#8fdcf2", "#e8896a").replace("#b9ecf7", "#f6b27a").replace(/#ffffff/g, "#f9d3b0").replace(SUN, oval(1200, 560, 120, 120, "#ffe08a", 0)));
relight("old_street", "lemon_street", [[0.42, 0.5, 0.12, 0.04], [0.34, 0.46, 0.11, 0.02], [0.24, 0.34, 0.12, 0]], ["far", "back", "side", "ground"]);

// Rita rents Lenny's squeezers out by the hour
for (const n of ["far", "back", "side", "ground"]) assets[`flat_rental_street_${n}`] = assets[`flat_lemon_street_${n}`];
layer("rental_street", "near", leftStall([372, 462, 552].map((x) => g(`translate(${x} 742) scale(.56)`, squeezer(10))).join(""), "SQUEEZERS", "$100", "#3cc4b0")
  + rightStand("RENTALS", [1860, 1930, 2000].map((x) => g(`translate(${x} 750) scale(.5)`, squeezer(11))).join("")));

// a car yard in 1919
const wheel = (x, y, r) => oval(x, y, r, r, "#2c2a2a", 7) + oval(x, y, r * 0.72, r * 0.72, "#f1e3c2", 5) + p([0, 45, 90, 135].map((a) => { const c = Math.cos((a * Math.PI) / 180) * r * 0.7, s = Math.sin((a * Math.PI) / 180) * r * 0.7; return `M ${-c + x},${-s + y} L ${c + x},${s + y}`; }).join(" "), "none", 5) + oval(x, y, r * 0.16, r * 0.16, "#c9973b", 5);
/** an early motor car, 560 wide, wheels on y = 0, bonnet to the left */
const oldCar = (c, d) => p("M 190,-330 H 500 L 516,-296 H 176 Z", "#3a3230", 8) + p("M 200,-296 V -190 M 350,-296 V -190 M 490,-296 V -150", "none", 10)
  + p("M 40,-196 H 190 V -70 H 40 Z", c, 0) + p("M 190,-196 H 520 V -70 H 190 Z", c, 0) + p("M 40,-110 H 520 V -70 H 40 Z", d, 0) + p("M 40,-196 H 520 V -70 H 40 Z M 190,-196 V -70 M 350,-196 V -70", "none", 8)
  + p("M 70,-176 V -100 M 100,-176 V -100 M 130,-176 V -100", "none", 5) + oval(30, -160, 22, 22, "#ffe36b", 7) + p("M 0,-96 C 20,-160 170,-160 186,-60 H 400 C 410,-150 560,-150 566,-76", "none", 14) + wheel(100, -62, 62) + wheel(472, -62, 62);
const chimney = (x, y, h) => rect(x, y - h, 44, h, "#b98a5c", 0) + p(`M ${x + 22},${y - h - 10} C ${x - 30},${y - h - 60} ${x + 80},${y - h - 90} ${x + 30},${y - h - 150} C ${x + 110},${y - h - 120} ${x + 100},${y - h - 40} ${x + 22},${y - h - 10} Z`, "#f4e3c4", 0);
layer("carlot", "far", rect(0, 0, 2400, 1350, "#f2d9a6", 0) + oval(1480, 330, 74, 74, "#fff0c4", 0) + cloud(760, 300, 1.1).replace(/#ffffff/g, "#fbeccb") + cloud(1830, 250, 0.9).replace(/#ffffff/g, "#fbeccb")
  + chimney(1060, 600, 150) + chimney(1150, 600, 190) + chimney(1240, 600, 130) + p("M 1000,700 V 590 L 1060,550 V 590 L 1120,550 V 590 L 1180,550 V 590 L 1240,550 V 590 L 1300,550 V 590 H 1360 V 700 Z", "#b98a5c", 0)
  + p("M 0,640 C 500,600 900,660 1200,656 C 1500,660 1900,600 2400,640 V 1350 H 0 Z", "#d3a868", 0));
layer("carlot", "ground", p("M 0,668 H 2400 V 1350 H 0 Z", "#dcb679", 0) + strip(-500, 2900, 668, 1350, "#e6c58d") + strip(520, 1880, 668, 1350, "#c99f63") + edge(520, 668, 5) + edge(1880, 668, 5) + [900, 1180, 1500].map((x) => edge(x, 760, 4).replace(INK, "#a87f48")).join(""));
layer("carlot", "side", box(420, 470, 560, 455, "#b4574a", 7, 0.16) + p("M 396,476 H 1004 V 420 H 396 Z", "#f7e7c4", 8) + text(700, 465, 44, "MOTOR CARS") + rect(470, 560, 250, 250, "#bfe0e6", 7) + p("M 470,810 V 690 L 620,560 H 700 L 470,760 Z", "#dcf0f2", 0) + rect(470, 560, 250, 250, "none", 7) + p("M 595,560 V 810", "none", 6) + door(790, 600, 130, 325, "#7a4a2e", 7)
  + p("M 1330,800 H 2400 M 1330,862 H 2400", "none", 16) + p("M 1330,800 H 2400 M 1330,862 H 2400", "none", 6, "#f7e7c4") + [1350, 1530, 1710, 1890, 2070, 2250].map((x) => rect(x, 770, 24, 155, "#f7e7c4", 6)).join(""));
layer("carlot", "near", oval(1800, 1108, 330, 22, DARK, 0) + at(1520, 1104, 1, oldCar("#2f6f9f", "#24557b")) + oval(330, 1108, 260, 20, DARK, 0) + at(80, 1104, 0.86, oldCar("#c9483f", "#93322c")));

// the shop Mia wants to rent
layer("shopfront", "far", bodies.lemon_street_far);
layer("shopfront", "ground", p("M 0,668 H 2400 V 1350 H 0 Z", "#8fcf7c", 0) + p("M 0,900 H 2400 V 1200 H 0 Z", "#e9dfcf", 0) + p("M 0,900 H 2400 M 0,1200 H 2400", "none", 6) + [-900, -300, 400, 1000, 1400, 2000, 2700, 3300].map((x) => p(`M ${along(x, 900)},900 L ${along(x, 1200)},1200`, "none", 4, "#cfc4b2")).join("") + p("M 0,1240 H 2400 V 1350 H 0 Z", "#6f7480", 0) + p("M 0,1200 H 2400 V 1240 H 0 Z", "#cfc4b2", 5));
layer("shopfront", "side", tree(330, 925, 1.5) + tree(2090, 925, 1.4, "#63bb5c", "#4c9c4b")
  + box(560, 150, 1280, 775, "#f2c879", 8, 0.12) + rect(530, 120, 1340, 46, "#b5563f", 8) + win(680, 210, 150, 120, 7) + win(1125, 210, 150, 120, 7) + win(1570, 210, 150, 120, 7)
  + rect(640, 392, 1120, 108, "#ffffff", 8, 8) + rect(660, 580, 560, 260, "#bfe9f5", 0) + p("M 660,840 V 740 L 840,580 H 960 L 700,840 Z", "#dcf5fb", 0) + rect(660, 580, 560, 260, "none", 9) + p("M 940,580 V 840", "none", 7) + rect(640, 840, 600, 85, "#a8744a", 8) + box(1380, 570, 260, 355, "#3f8f86", 8) + rect(1430, 620, 160, 150, "#bfe9f5", 7) + oval(1604, 770, 11, 11, "#ffd92e", 5));

// Lucent's warehouse: sales that never left the building
const crate = (x, y, w, h, label = "LUCENT") => box(x, y, w, h, "#d39a5f", 6, 0.16) + rect(x + w * 0.42, y, w * 0.16, h * 0.3, "#efd3a3", 4) + text(x + w / 2, y + h * 0.74, w * 0.17, label);
const pile = (x, base, w, h, cols) => cols.map((n, c) => Array.from({ length: n }, (_, r) => crate(x + c * w, base - (r + 1) * h, w, h)).join("")).join("");
layer("warehouse", "far", rect(0, 0, 2400, 1350, "#5f6f86", 0) + p("M 0,0 H 2400 L 1500,420 H 900 Z", "#4c5a70", 0) + rect(900, 420, 600, 260, "#75869e", 0) + p("M 0,0 L 900,420 H 1500 L 2400,0 M 900,420 V 680 M 1500,420 V 680", "none", 6, "#3b475a") + rect(1080, 480, 240, 200, "#8d9db3", 6) + p("M 1080,520 H 1320 M 1080,560 H 1320 M 1080,600 H 1320 M 1080,640 H 1320", "none", 4)
  + p("M 1120,0 H 1280 L 1235,300 H 1165 Z", "#f6edc0", 0));
layer("warehouse", "ground", p("M 900,668 H 1500 L 2400,960 V 1350 H 0 V 960 Z", "#98a4b3", 0) + [-400, 300, 1000, 1400, 2100, 2800].map((x) => edge(x, 668, 4).replace(INK, "#7c899a")).join("") + strip(840, 880, 690, 1350, "#ffd92e") + strip(1520, 1560, 690, 1350, "#ffd92e"));
layer("warehouse", "back", pile(770, 760, 90, 74, [5, 4, 3]) + pile(1360, 760, 90, 74, [3, 4, 5]));
layer("warehouse", "side", pile(330, 925, 170, 136, [5, 4]) + pile(1730, 925, 170, 136, [4, 5]));
layer("warehouse", "near", oval(330, 1112, 280, 20, DARK, 0) + pile(90, 1110, 230, 180, [3, 1]) + oval(2090, 1112, 280, 20, DARK, 0) + pile(1860, 1110, 230, 180, [1, 3]));

// ---- people of the long version. Street people have skin and hair; the rest are white extras
character("rita", { skin: "#f1c39b", top: -1.15, shirt: "#ffd25a", front: {
  behind: p("M -188,-40 C -262,40 -258,150 -206,186 C -150,206 150,206 206,186 C 258,150 262,40 188,-40 Z", "#c8452f", 13),
  hair: p("M -196,20 C -224,-120 -140,-222 0,-222 C 140,-222 224,-120 196,20 C 184,-50 130,-96 60,-116 C -30,-84 -130,-70 -196,20 Z", "#c8452f", 13) + p("M -190,-76 C -120,-180 120,-180 190,-76 L 176,-38 C 100,-126 -100,-126 -176,-38 Z", "#3c82b5", 10) + oval(-60, -124, 8, 8, "#ffffff", 0) + oval(0, -136, 8, 8, "#ffffff", 0) + oval(60, -124, 8, 8, "#ffffff", 0),
  clothes: p("M -150,420 H 150 V 470 H -150 Z", "#8a5a36", 9) + rect(-30, 414, 60, 62, "#ffd92e", 8, 6) + p("M -50,176 L 0,250 L 50,176", "#ffffff", 9) } });
character("landlord", { skin: "#e8b08a", top: -1.02, shirt: "#6a6f9c", front: {
  hair: p("M -198,30 C -232,-40 -212,-120 -172,-130 C -176,-70 -178,-20 -198,30 Z M 198,30 C 232,-40 212,-120 172,-130 C 176,-70 178,-20 198,30 Z", "#b9bec6", 11) + p("M -66,66 C -40,34 -12,38 0,52 C 12,38 40,34 66,66 C 36,74 14,72 0,64 C -14,72 -36,74 -66,66 Z", "#b9bec6", 9),
  clothes: p("M -56,176 L 0,300 L 56,176 Z", "#ffffff", 8) + p("M 0,214 L -18,250 L 0,320 L 18,250 Z", "#b5563f", 7) + p("M 0,320 V 514", "none", 7) + p("M 60,420 q 34,30 60,0", "none", 7, "#c9973b") + oval(62, 420, 9, 9, "#ffd92e", 5) } });
character("stranger", { skin: "#c58e62", top: -1.1, shirt: "#ffd92e", front: {
  behind: p("M -186,-60 C -240,60 -226,180 -170,224 C -120,236 120,236 170,224 C 226,180 240,60 186,-60 Z", "#2a2226", 13),
  hair: p("M -198,30 C -222,-120 -140,-220 0,-220 C 140,-220 222,-120 198,30 C 186,-40 150,-90 100,-124 C 20,-100 -110,-96 -198,30 Z", "#2a2226", 13),
  clothes: p("M -100,180 C -60,240 60,240 100,180 L 120,220 C 60,290 -60,290 -120,220 Z", "#e8b313", 9) + p("M 0,262 V 520", "none", 7) + [320, 390, 460].map((y) => oval(0, y, 10, 10, "#ffffff", 6)).join("") } });
character("buyer", { skin: "#ffffff", top: -1.12, shirt: "#9c7a55", front: {
  hair: p("M -196,-30 C -190,-190 -60,-232 40,-222 C 150,-214 206,-140 200,-60 Z", "#6d5138", 13) + p("M -60,-72 C 60,-120 190,-110 246,-52 C 160,-30 20,-36 -60,-72 Z", "#57402c", 11),
  clothes: p("M -70,180 L -50,520 M 70,180 L 50,520", "none", 22, INK) + p("M -70,180 L -50,520 M 70,180 L 50,520", "none", 10, "#6d5138") } });
character("dealer", { skin: "#ffffff", top: -1.3, shirt: "#f4f0e6", front: {
  hair: p("M -140,-120 V -236 H 140 V -120 Z", "#f3d98c", 12) + p("M -140,-166 H 140 V -120 H -140 Z", "#c9483f", 9) + p("M -232,-112 C -120,-84 120,-84 232,-112 C 230,-72 130,-60 0,-60 C -130,-60 -230,-72 -232,-112 Z", "#f3d98c", 12) + p("M -60,62 C -34,36 -10,42 0,54 C 10,42 34,36 60,62 C 30,70 12,68 0,62 C -12,68 -30,70 -60,62 Z", "#57402c", 9),
  clothes: [-100, -60, 60, 100].map((x) => p(`M ${x},180 V 520`, "none", 6, "#c9483f")).join("") + p("M 0,222 L -52,196 L -52,250 Z M 0,222 L 52,196 L 52,250 Z", "#c9483f", 9) + oval(0, 222, 12, 12, "#c9483f", 7) } });
character("neighbour_d", { skin: "#ffffff", top: -1.15, shirt: "#8fcf9a", front: {
  hair: p("M -194,-10 C -226,-60 -196,-130 -160,-150 C -150,-206 -80,-236 -40,-212 C 10,-246 90,-232 110,-196 C 170,-190 216,-110 194,-10 C 176,-50 150,-90 100,-110 C 30,-90 -90,-90 -130,-104 C -160,-80 -180,-50 -194,-10 Z", "#2a2226", 13), clothes: button2 } });
character("neighbour_e", { skin: "#ffffff", top: -1.35, shirt: "#f2a7c0", front: {
  behind: oval(0, -226, 74, 66, "#8a8f98", 13), hair: p("M -196,10 C -220,-130 -140,-216 0,-216 C 140,-216 220,-130 196,10 C 170,-70 100,-124 0,-128 C -100,-124 -170,-70 -196,10 Z", "#8a8f98", 13),
  clothes: p("M -56,178 Q 0,240 56,178", "#ffffff", 8) + [-40, 0, 40].map((x) => oval(x, 232 + Math.abs(x) * -0.35, 10, 10, "#ffffff", 5)).join("") } });
company("winstar", "WINSTAR", "#8a5fc2", "#563586");
company("microsoft", "MICROSOFT", "#3aa6b9", "#1f6673");
company("anthropic", "ANTHROPIC", "#d9a06b", "#8f5a2c");

// ---- props of the long version
const calendar = (id, a, b) => prop(id, 340, 280, p("M 20,262 L 44,40 H 296 L 320,262 Z", "#eceb9d", 9) + p("M 20,262 L 44,40 H 84 L 72,262 Z", DARK, 0) + [70, 120, 170, 220, 270].map((x) => p(`M ${x},58 V 22`, "none", 10)).join("") + (b ? text(176, 136, 62, a) + text(176, 226, 96, b) : text(178, 190, 108, a)), 0.8);
calendar("prop_calendar_1919", "1919");
calendar("prop_calendar_2001", "APRIL", "2001");
calendar("prop_calendar_2030", "2030");
const board = (id, w, body, c) => prop(id, w, 150, rect(12, 12, w - 24, 126, c, 9, 8) + body, 1.2);
board("prop_board_rent", 900, text(450, 108, 96, "SHOP FOR RENT"), "#ffd92e");
board("prop_board_mia", 900, text(450, 106, 92, "MIA'S LEMONADE", "#e2564a"), "#f7e7c4");
prop("prop_sign_half", 520, 190, g("rotate(-2 260 95)", rect(16, 20, 488, 150, "#f7e7c4", 9, 6) + text(176, 124, 92, "LEMO", "#e2564a") + p("M 316,120 V 62 L 350,118 V 66", "none", 14, "#f3b3ac")), 1.2);
prop("prop_brush", 70, 230, rect(22, 70, 26, 150, "#d39a5f", 8, 10) + rect(14, 52, 42, 34, "#c9d3da", 7) + p("M 14,54 L 20,10 Q 35,-2 50,10 L 56,54 Z", "#e2564a", 8), 0.28, [0.5, 0.75]);
prop("prop_coins", 260, 200, [[30, 150], [30, 126], [30, 102], [100, 150], [100, 126], [100, 102], [100, 78], [170, 150], [170, 126]].map(([x, y]) => oval(x + 36, y + 14, 44, 18, "#ffd92e", 7)).join(""), 0.7);
prop("prop_key", 200, 100, oval(48, 50, 34, 34, "none", 24) + oval(48, 50, 34, 34, "none", 11).replace(INK, "#ffd92e") + p("M 84,50 H 182 M 150,50 V 80 M 176,50 V 84", "none", 24) + p("M 84,50 H 182 M 150,50 V 78 M 176,50 V 82", "none", 11, "#ffd92e"), 0.5, [0.2, 0.5]);
sheet("prop_lease_signed", 320, 400, text(160, 88, 64, "LEASE") + lines(44, 232, [124, 154, 184]) + text(94, 262, 28, "TENANT") + text(104, 318, 28, "IF NOT:") + text(226, 264, 44, "Mia", "#3c82b5", -6) + text(226, 322, 44, "Lenny", "#1f9a4c", -6) + p("M 158,276 H 290 M 158,334 H 290", "none", 4));
sheet("prop_small_print", 620, 420, text(310, 82, 48, "NOTES TO THE REPORT") + lines(50, 520, [116, 136, 156, 176]) + rect(44, 200, 532, 88, "#ffe36b", 0, 8) + text(310, 258, 42, "GUARANTEES: $105 BILLION") + lines(50, 520, [316, 336, 356, 376]));
prop("prop_car_old", 600, 360, at(16, 350, 1, oldCar("#2f6f9f", "#24557b")), 2.4);
prop("prop_box", 260, 210, crate(12, 14, 236, 184), 0.9, [0.1, 0.6]);
prop("prop_box_open", 280, 260, p("M 30,90 L -2,44 H 110 L 130,90 M 250,90 L 282,44 H 170 L 150,90", "#efd3a3", 8) + at(140, 74, 0.9, chip()) + crate(22, 88, 236, 160), 1);
prop("prop_dollar", 240, 120, g("rotate(-4 120 60)", rect(10, 12, 220, 96, "#b9dfb0", 0, 6) + rect(10, 12, 46, 96, DARK, 0) + rect(10, 12, 220, 96, "none", 8, 6) + oval(120, 60, 34, 34, "#dff3d9", 5) + text(120, 80, 54, "1", "#1f7a3c") + p("M 64,16 L 78,40 L 70,62 M 190,104 L 178,84", "none", 4, "#6f9a6a")), 0.62, [0.11, 0.7]);
prop("prop_sample", 130, 130, p("M 20,24 H 110 L 98,118 H 32 Z", "#ffffff", 8) + p("M 24,50 H 106 L 101,90 H 29 Z", "#ffe36b", 0) + p("M 20,24 H 110 L 98,118 H 32 Z", "none", 8), 0.3, [0.5, 0.6]);
prop("prop_free", 320, 170, g("rotate(-5 160 85)", rect(14, 20, 292, 126, "#3cc4b0", 9, 10) + text(160, 80, 48, "FREE", "#ffffff") + text(160, 128, 48, "SAMPLES", "#ffffff")), 0.9);
/** `n` bundles on top of each other, drawn bottom up */
const tower = (n, label) => { let o = ""; for (let i = 0; i < n; i++) o += at((i * 37) % 13, (n - 1 - i) * 46, 1, bundle(14, 14)); return [230, n * 46 + 50, o + g(`translate(100 ${n * 23 + 20})`, rect(-84, -34, 168, 68, "#ffffff", 7, 8) + text(0, 19, 52, label))]; };
for (const [id, n, label] of [["prop_tower_50", 2, "$50"], ["prop_tower_750", 30, "$750"]]) { const [w, h, body] = tower(n, label); prop(id, w, h, body, 1); }
prop("prop_paper", 420, 330, g("rotate(-3 210 165)", rect(16, 16, 388, 298, "#f4f0e6", 9, 4) + text(210, 70, 36, "THE DAILY STREET") + p("M 34,86 H 386", "none", 5) + text(210, 148, 44, "SALES GO FLAT") + p("M 44,262 L 120,214 L 190,196 H 250", "none", 12, "#e2564a") + p("M 44,276 H 250", "none", 5) + lines(272, 112, [190, 214, 238, 262, 286])), 1.1);
prop("prop_umbrella", 300, 320, p("M 150,40 V 280 q 0,30 -26,30 q -22,0 -22,-24", "none", 13) + p("M 16,150 C 20,20 280,20 284,150 C 262,122 224,122 206,150 C 190,122 110,122 94,150 C 76,122 38,122 16,150 Z", "#e2564a", 9) + p("M 94,150 C 100,80 130,46 150,38 C 170,46 200,80 206,150", "none", 6), 1.3, [0.5, 0.75]);
prop("prop_question", 220, 300, p("M 44,92 C 44,10 176,10 176,92 C 176,148 112,146 112,200", "none", 62) + p("M 44,92 C 44,10 176,10 176,92 C 176,148 112,146 112,200", "none", 40, "#e2564a") + oval(112, 262, 26, 26, "#e2564a", 11), 0.8);
// rain: two pictures taking turns, as big as the frame
for (const [n, o] of [["a", 0], ["b", 61]]) {
  let d = "";
  for (let i = 0; i < 150; i++) { const x = (i * 397 + o * 7) % 1900, y = (i * 211 + o * 5) % 1040; d += `M ${x + 20},${y} l -14,${46 + (i % 4) * 12} `; }
  save(`prop_rain_${n}`, [0, 0, 1920, 1080], 1, p(d, "none", 4, "rgba(225,240,250,.6)"), { kind: "prop", axis: "center", grip: { x: 960, y: 540 }, axisDeg: 0, lengthPx: 1920, lengthHD: 6, noMirror: true });
}
// one dollar of an index fund: a slice of five cents
prop("prop_pie", 400, 400, oval(200, 200, 180, 180, "#f7e7c4", 10) + p(`M 200,200 L 200,20 A 180,180 0 0 1 ${200 + 180 * Math.sin(0.318)},${200 - 180 * Math.cos(0.318)} Z`, "#76c043", 9) + text(196, 262, 64, "$1 SAVED"), 1.2);
sheet("prop_bill_senate", 320, 400, text(160, 84, 48, "PROPOSAL") + text(160, 142, 33, "SHOW HOW AI") + text(160, 180, 33, "IS PAID FOR") + lines(44, 232, [220, 250, 280]) + oval(160, 336, 32, 32, "#e2564a", 7) + text(160, 347, 32, "?", "#ffffff"));

// ---- chapters 3 to 9
for (const n of ["far", "back", "side", "ground"]) assets[`flat_rain_rental_${n}`] = assets[`flat_rain_street_${n}`];
bodies.rain_rental_near = bodies.rental_street_near;
relight("rain_rental", "rain_rental", [[0.42, 0.2, 0.1, 0], [0.16, 0.5, 0.12, 0.01], [0.16, 0.24, 0.42, 0.05]], ["near"]);
// the Capitol, far behind a lawn
layer("capitol", "far", rect(0, 0, 2400, 1350, "#8fdcf2", 0) + p("M 0,420 C 500,330 1700,330 2400,420 L 2400,1350 L 0,1350 Z", "#b9ecf7", 0) + cloud(640, 290, 1.1) + cloud(1800, 260, 1)
  + rect(620, 560, 1160, 190, "#f4f0e6", 7) + Array.from({ length: 22 }, (_, i) => rect(650 + i * 51, 590, 20, 160, "#d8d2c4", 4)).join("") + rect(960, 500, 480, 250, "#fbf8f0", 7) + Array.from({ length: 8 }, (_, i) => rect(990 + i * 56, 560, 24, 190, "#d8d2c4", 4)).join("") + p("M 940,506 L 1200,420 L 1460,506 Z", "#f4f0e6", 7)
  + rect(1060, 340, 280, 96, "#fbf8f0", 7) + Array.from({ length: 7 }, (_, i) => rect(1080 + i * 37, 352, 14, 80, "#d8d2c4", 3)).join("") + p("M 1070,340 C 1070,190 1330,190 1330,340 Z", "#f4f0e6", 7) + rect(1178, 176, 44, 46, "#fbf8f0", 6) + p("M 1200,176 V 130", "none", 8) + rect(0, 748, 2400, 602, "#7cc283", 0));
layer("capitol", "ground", p("M 0,735 H 2400 V 1350 H 0 Z", "#8fcf7c", 0) + strip(500, 1900, 735, 1350, "#e9dfcf") + edge(500, 735, 5) + edge(1900, 735, 5));

prop("prop_gavel", 360, 300, g("rotate(-28 190 110)", rect(176, 100, 26, 190, "#a8744a", 9, 8) + rect(96, 40, 186, 92, "#8a5a36", 9, 12) + rect(124, 40, 22, 92, "#c9973b", 6) + rect(232, 40, 22, 92, "#c9973b", 6)) + rect(20, 252, 190, 36, "#8a5a36", 9, 8), 1);
const pages = (right) => g("rotate(-3 280 200)", rect(24, 24, 512, 352, "#d9473f", 9, 14) + rect(40, 34, 236, 332, "#fffdf4", 7, 6) + rect(284, 34, 236, 332, "#fffdf4", 7, 6) + lines(60, 196, [100, 150, 200, 250, 300]) + right + [80, 150, 220, 290].map((y) => p(`M 262,${y} H 298`, "none", 11)).join(""));
prop("prop_notebook_lucent", 560, 400, pages(text(402, 104, 54, "SALES") + [160, 220, 280].map((y) => text(402, y, 44, "SOLD!", "#1f9a4c")).join("")), 1.4);
prop("prop_fall", 620, 400, rect(12, 12, 596, 376, "#f7e7c4", 9, 8) + p("M 70,40 V 330 H 570", "none", 8) + p("M 80,100 L 140,74 L 190,92 L 250,190 L 310,170 L 370,262 L 430,250 L 540,322", "none", 26) + p("M 80,100 L 140,74 L 190,92 L 250,190 L 310,170 L 370,262 L 430,250 L 540,322", "none", 13, "#e2564a") + text(370, 84, 46, "ABOUT $80") + text(470, 230, 42, "UNDER $1", "#e2564a"), 1.4);
prop("prop_phone", 150, 260, rect(12, 12, 126, 236, "#2d3440", 9, 22) + rect(26, 36, 98, 180, "#bfe9f5", 5, 6) + p("M 40,62 H 92 V 92 H 56 L 46,104 V 92 H 40 Z", "#ffffff", 4) + p("M 58,120 H 110 V 150 H 104 V 162 L 94,150 H 58 Z", "#3cc4b0", 4) + oval(75, 232, 7, 7, "#ffffff", 0), 0.42, [0.5, 0.75]);
prop("prop_pie_half", 400, 400, oval(200, 200, 180, 180, "#dfe8fb", 10) + p(`M 200,200 L 200,20 A 180,180 0 1 1 ${200 + 180 * Math.sin(3.519)},${200 - 180 * Math.cos(3.519)} Z`, "#76c043", 10) + text(288, 176, 58, "56%") + text(288, 220, 34, "CLOUD") + text(288, 256, 34, "GIANTS") + text(98, 190, 30, "OTHERS"), 1.2);
prop("prop_pie_index", 400, 400, oval(200, 200, 180, 180, "#dfe8fb", 10) + p(`M 200,200 L 200,20 A 180,180 0 0 1 ${200 + 180 * Math.sin(0.318)},${200 - 180 * Math.cos(0.318)} Z`, "#76c043", 9) + text(196, 268, 58, "S&amp;P 500"), 1.2);
prop("prop_tag_nvidia", 300, 130, p("M 14,66 L 60,14 H 286 V 116 H 60 Z", "#76c043", 9) + text(176, 60, 38, "NVIDIA") + text(176, 102, 40, "ABOUT 5%"), 0.9);
prop("prop_laptop", 340, 260, rect(50, 20, 240, 166, "#2d3440", 9, 12) + rect(68, 38, 204, 128, "#4f97ca", 5, 4) + rect(84, 54, 110, 60, "#ffffff", 4) + rect(130, 90, 120, 60, "#ffd92e", 4) + p("M 20,196 H 320 L 336,236 H 4 Z", "#c9d3da", 9), 1);
prop("prop_cart", 320, 270, p("M 14,34 H 62 L 104,180 H 266", "none", 13) + p("M 74,66 H 300 L 272,156 H 98 Z", "#f08a3c", 9) + rect(120, 14, 64, 56, "#8fd694", 7) + rect(194, 30, 56, 40, "#ffd92e", 7) + oval(128, 226, 25, 25, "#c9d3da", 9) + oval(244, 226, 25, 25, "#c9d3da", 9), 1);
prop("prop_ad", 340, 250, rect(36, 92, 60, 66, "#c9d3da", 9, 8) + p("M 96,92 L 230,26 V 224 L 96,158 Z", "#e2564a", 9) + p("M 60,158 L 76,232 H 108 L 98,158", "#8a5a36", 8) + p("M 258,86 L 310,58 M 264,126 H 326 M 258,166 L 310,194", "none", 12), 1);
// one in twelve pays: twelve heads, one of them with a coin
prop("prop_twelve", 900, 480, Array.from({ length: 12 }, (_, i) => { const x = 90 + (i % 6) * 144, y = 110 + Math.floor(i / 6) * 230, pays = i === 8; return oval(x, y, 58, 58, pays ? "#8fd694" : "#ffffff", 8) + oval(x - 18, y - 6, 6, 9, INK, 0) + oval(x + 18, y - 6, 6, 9, INK, 0) + p(pays ? `M ${x - 22},${y + 18} q 22,24 44,0` : `M ${x - 18},${y + 24} h 36`, "none", 6) + (pays ? oval(x + 48, y + 58, 34, 34, "#ffd92e", 7) + text(x + 48, y + 75, 46, "$") : ""); }).join(""), 2.4);
prop("prop_slice", 360, 260, rect(12, 12, 336, 236, "#f7e7c4", 9, 5) + rect(28, 28, 304, 204, "none", 4) + text(180, 92, 40, "MIA'S STAND") + p("M 180,118 L 244,208 H 116 Z", "#ffd92e", 8) + p("M 180,118 L 244,208 L 226,208 L 176,136 Z", "#e8b313", 0), 0.9, [0.1, 0.6]);
prop("prop_worth_0", 300, 170, g("rotate(-8 150 85)", rect(14, 26, 272, 118, "none", 14, 10).replaceAll(INK, "#e2564a") + text(150, 104, 52, "WORTH $0", "#e2564a")), 0.9);
for (const [id, s, c] of [["prop_label_investment", "AN INVESTMENT", "#4f7fe0"], ["prop_label_sale", "A SALE", "#3cb55a"], ["prop_label_boom", "A BOOM", "#f08a3c"], ["prop_label_customer", "A CUSTOMER", "#e2564a"], ["prop_label_investment_red", "AN INVESTMENT", "#e2564a"], ["prop_label_promise", "A PROMISE", "#e2564a"]]) {
  prop(id, 560, 130, rect(12, 12, 536, 106, c, 9, 14) + text(280, 88, 62, s, "#ffffff") + (c === "#e2564a" ? p("M 30,66 H 530", "none", 12) : ""), 1.6);
}
prop("prop_checklist", 520, 420, rect(16, 30, 488, 374, "#c99a68", 9, 12) + rect(44, 60, 432, 320, "#fffdf4", 6, 4) + rect(190, 10, 140, 54, "#c9d3da", 9, 10) + ["WHOSE MONEY?", "GROWING FASTER?", "WHOSE NAME?"].map((s, i) => rect(64, 98 + i * 92, 44, 44, "#ffffff", 7, 6) + g(`translate(${130} ${132 + i * 92})`, `<text font-family="F" font-size="36" fill="${INK}">${s}</text>`)).join(""), 1.4);

// ---- lookalike mascots: cartoons of the companies' chief executives (drawn from their public photos), proposed in place of the bowler hats
const rims = (shape, sw, c = INK) => [-1, 1].map((s) => shape(18 + s * 58, 18).replaceAll("SW", sw).replaceAll("COL", c)).join("") + p("M 8,12 Q 18,4 28,12 M -94,10 L -188,-2 M 130,10 L 188,-2", "none", sw, c);
const roundRim = (x, y) => `<circle cx="${x}" cy="${y}" r="49" fill="rgba(225,240,250,.28)" stroke="COL" stroke-width="SW"/>`;
const boxRim = (w, h, r) => (x, y) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" fill="rgba(225,240,250,.28)" stroke="COL" stroke-width="SW"/>`;
const ears = (skin) => oval(-196, 22, 24, 36, skin, 11) + oval(196, 22, 24, 36, skin, 11);
const blazer = (c, inner, dark) => p("M -90,176 L 0,420 L 90,176 Z", inner, 8) + p("M -90,172 L -128,226 L -84,262 L -100,290 L 0,424 M 90,172 L 128,226 L 84,262 L 100,290 L 0,424", "none", 9) + p("M 0,424 V 520", "none", 8) + p("M -136,400 L -136,520 L -100,520 Z", dark, 0);
character("huang", { skin: "#edc19a", top: -1.22, shirt: "#24262c", front: {
  behind: ears("#edc19a"),
  hair: p("M -196,22 C -214,-30 -218,-92 -190,-146 C -160,-214 -84,-250 0,-246 C 70,-258 160,-226 192,-150 C 218,-92 212,-30 196,22 C 186,-12 182,-44 172,-72 C 150,-112 108,-134 60,-136 C 6,-132 -50,-146 -100,-128 C -146,-108 -172,-64 -178,-30 C -184,-10 -190,6 -196,22 Z", "#d5dade", 13)
    + p("M -150,-124 C -120,-186 -50,-214 20,-206 M -96,-140 C -60,-180 0,-192 60,-178 M 60,-150 C 100,-164 140,-146 164,-108", "none", 7, "#9aa3ad") + rims(boxRim(98, 72, 16), 8),
  clothes: p("M -60,172 L 0,330 L 60,172 Z", "#101114", 8) + p("M -62,168 L -126,214 L -76,300 L -8,340 M 62,168 L 126,214 L 76,300 L 8,340", "#34373f", 9) + p("M 0,336 V 520", "none", 10, "#c9d3da") + p("M -118,250 C -126,300 -126,360 -118,420", "none", 7, "#4a4e58") + badge("NVIDIA") } });
character("altman", { skin: "#f1c9a6", top: -1.2, shirt: "#66788a", front: {
  behind: ears("#f1c9a6"),
  hair: p("M -198,10 C -220,-70 -200,-150 -150,-190 L -164,-226 L -112,-212 L -96,-256 L -44,-224 L 4,-262 L 40,-222 L 100,-248 L 112,-208 L 168,-206 L 158,-168 C 206,-130 216,-60 198,10 C 186,-24 178,-54 164,-78 L 132,-112 L 108,-78 L 70,-124 L 36,-84 L -6,-128 L -44,-86 L -84,-126 L -112,-82 L -146,-104 C -168,-76 -184,-30 -198,10 Z", "#7a5a3e", 13)
    + p("M -110,-150 L -96,-196 M -40,-140 L -24,-200 M 34,-140 L 44,-192 M 104,-130 L 120,-176", "none", 8, "#553c27"),
  clothes: p("M -74,174 C -50,222 50,222 74,174", "none", 30) + p("M -74,174 C -50,222 50,222 74,174", "none", 14, "#8396a8") + p("M -150,486 H 150", "none", 8, "#4c5b6a") + badge("OPENAI") } });
character("su", { skin: "#e6b48c", top: -1.22, shirt: "#2c3142", front: {
  behind: ears("#e6b48c") + oval(-200, 74, 11, 11, "#ffffff", 7) + oval(200, 74, 11, 11, "#ffffff", 7),
  hair: p("M -200,40 C -232,-40 -218,-150 -150,-204 C -90,-254 40,-262 112,-226 C 190,-190 228,-90 202,40 C 192,12 186,-20 176,-50 C 160,-96 120,-118 70,-122 C 20,-160 -60,-160 -110,-120 C -150,-96 -170,-50 -178,-10 C -184,10 -192,26 -200,40 Z", "#3a3433", 13)
    + p("M -120,-130 C -90,-190 -10,-216 60,-196 M -50,-150 C -20,-186 50,-190 110,-160 M 96,-134 C 130,-136 156,-110 170,-74", "none", 8, "#8f8884") + rims(boxRim(94, 62, 28), 5, "#8a5a36"),
  clothes: blazer("#2c3142", "#efe6d2", "#1f2330") + oval(0, 246, 9, 9, "#c9d3da", 6) + badge("AMD") } });
character("amodei", { skin: "#f0c5a4", top: -1.28, shirt: "#6a72b8", front: {
  behind: ears("#f0c5a4"),
  hair: p("M -196,-4 C -236,-20 -240,-76 -206,-92 C -226,-130 -196,-178 -158,-172 C -156,-222 -100,-244 -70,-218 C -50,-262 14,-266 32,-228 C 66,-258 120,-240 124,-200 C 168,-206 202,-166 186,-126 C 232,-116 236,-50 196,-4 C 190,-30 182,-48 168,-60 C 150,-58 136,-74 138,-92 C 112,-82 88,-96 86,-116 C 60,-98 30,-106 18,-126 C -4,-104 -38,-104 -50,-124 C -66,-100 -96,-92 -114,-104 C -116,-78 -136,-62 -160,-66 C -178,-48 -188,-28 -196,-4 Z", "#5e4330", 13)
    + p("M -150,-128 c 8,-26 40,-26 44,-2 M -66,-164 c 8,-28 44,-28 48,-2 M 30,-168 c 8,-26 42,-26 46,0 M 112,-140 c 10,-22 38,-16 40,6 M -178,-70 c 4,-18 24,-20 30,-6", "none", 8, "#3c2a1d") + rims(roundRim, 11),
  clothes: p("M -84,172 L -40,262 L 0,206 L 40,262 L 84,172", "#7f88cc", 9) + p("M 0,206 V 520", "none", 7) + [300, 450].map((y) => oval(0, y, 8, 8, "#ffffff", 5)).join("") + badge("ANTHROPIC") } });
character("nadella", { skin: "#c48a62", top: -1.02, shirt: "#333c50", front: {
  behind: ears("#c48a62"),
  hair: p("M -92,-150 C -60,-176 -20,-184 20,-180", "none", 12, "#d9a07a") + rims(boxRim(98, 76, 18), 15),
  clothes: blazer("#333c50", "#7b828c", "#262d3d") + badge("MICROSOFT") } });

// ---- thumbnail lettering: fat outlined words, and a bubble with a banknote inside
const fat = (s, fill, w) => prop(`prop_thumb_${s.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, w, 250, `<text x="${w / 2}" y="190" font-family="F" font-size="200" text-anchor="middle" fill="${fill}" stroke="${INK}" stroke-width="44" paint-order="stroke">${s}</text>`, 3);
fat("SAME $100", "#ffd92e", 1160); fat("BUBBLE?", "#ffd92e", 940); fat("IT’S A CIRCLE", "#ffd92e", 1500);
prop("prop_thumb_bubble", 500, 500, `<circle cx="250" cy="250" r="232" fill="rgba(225,240,255,.55)" stroke="${INK}" stroke-width="16"/>` + g("translate(86 178) rotate(-8 164 82) scale(1.37)", bill) + p("M 84,190 C 100,130 140,90 196,74 M 70,236 L 70,240", "none", 22, "#ffffff"), 3);

/** a video that adds drawings of its own calls it again */
const writeManifest = () => {
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify({ version: 1, assets }, null, 1) + "\n");
  console.log(`${Object.keys(assets).length} assets -> ${path.relative(ROOT, OUT)}`);
};
writeManifest();

export { box, character, g, INK, layer, oval, p, prop, rect, text, writeManifest };
