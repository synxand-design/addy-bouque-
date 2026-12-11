/** Real pixel-art greenery sprites (Phase 3). Run: node scripts/gen/greenery.mjs */
import path from "path";
import { fileURLToPath } from "url";
import { PixelCanvas, saveSprite } from "../lib/px.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = path.join(ROOT, "public", "assets", "greenery");
const jobs = [];
const SAVE = (id, c, palette, scale = 9) =>
  jobs.push(
    saveSprite(path.join(OUT, `${id}.png`), c.rows(), palette, scale).then((r) =>
      console.log("greenery", id, `${r.width}x${r.height}`),
    ),
  );

const G = { O: "#142a1c", D: "#2c5237", B: "#4d7c55", L: "#7cab7d", W: "#c9ecc9" };
const EUC = { O: "#1c2f25", D: "#3c5a4b", B: "#6d927f", L: "#9dbdA0".toLowerCase(), W: "#dcecdc" };
const PAMPAS = { O: "#3f3020", D: "#8a6f4d", B: "#c9ab7d", L: "#eadbb6", W: "#fff8e3", P: "#e3b6c0" };

/* 1 — pixel-eucalyptus: stem with paired round dusty leaves */
{
  const c = new PixelCanvas(26, 46);
  c.line(13, 4, 13, 45, "O"); // stem outline
  c.set(13, 45, "D"); c.set(12, 2, "B");
  const pairs = [[9, 5], [17, 9], [8, 14], [18, 18], [8, 23], [18, 27], [9, 32], [17, 36]];
  for (const [x, y] of pairs) {
    c.ellipse(x, y, 4.6, 3.6, "O");
    c.ellipse(x, y, 3.4, 2.4, "B");
    c.set(x - 1, y - 1, "L");
  }
  c.ellipse(13, 3, 3.4, 2.6, "O"); c.ellipse(13, 3, 2.2, 1.5, "B");
  SAVE("pixel-eucalyptus", c, EUC);
}

/* 2 — pixel-fern: central stem, diagonal leaflets */
{
  const c = new PixelCanvas(28, 46);
  c.line(14, 3, 14, 45, "O");
  const leaflets = [ [4, 7, 9], [5, 12, 11], [5, 17, 13], [6, 22, 15], [7, 27, 17], [7, 32, 19], [8, 37, 21] ];
  for (const [len, y, spread] of leaflets) {
    // left leaflet
    c.line(14, y, 14 - len, y + Math.floor(len * 0.55), "O");
    c.line(14, y + 1, 14 - len, y + 1 + Math.floor(len * 0.55), "B");
    c.set(14 - len + 1, y + 1, "L");
    // right leaflet
    c.line(14, y, 14 + len, y + Math.floor(len * 0.55), "O");
    c.line(14, y + 1, 14 + len, y + 1 + Math.floor(len * 0.55), "B");
    c.set(14 + len - 1, y + 1, "L");
  }
  c.set(14, 2, "L");
  SAVE("pixel-fern", c, G);
}

/* 3 — leaf-sprig: stem with alternating oval leaves */
{
  const c = new PixelCanvas(26, 46);
  c.line(13, 2, 13, 45, "O");
  const leaves = [[8, 8, -1], [18, 14, 1], [8, 20, -1], [18, 26, 1], [9, 32, -1], [17, 38, 1]];
  for (const [x, y, side] of leaves) {
    c.line(13, y, x, y + 4, "D"); // petiole
    c.ellipse(x, y, 3.6, 5.6, "O");
    c.ellipse(x, y, 2.4, 4.4, "B");
    c.set(x - 1, y + 1, "L"); c.set(x, y - 2, "W");
  }
  c.ellipse(13, 2, 2.6, 3.4, "O"); c.ellipse(13, 2, 1.5, 2.3, "L");
  SAVE("leaf-sprig", c, G);
}

/* 4 — babys-breath: forking stems with dense white clusters */
{
  const c = new PixelCanvas(40, 46);
  const STEM = "#3d5a3a";
  c.line(20, 45, 20, 26, "O");
  c.line(20, 27, 10, 10, "O"); c.line(20, 27, 30, 10, "O");
  c.line(20, 31, 13, 17, "O"); c.line(20, 31, 27, 17, "O");
  c.line(20, 24, 20, 9, "O");
  const clusters = [[10, 8], [30, 8], [13, 15], [27, 15], [20, 7]];
  for (const [cx, cy] of clusters) {
    for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 0]]) c.set(cx + dx, cy + dy, "W");
    for (const [dx, dy] of [[-3, -2], [3, -2], [-3, 2], [3, 2], [0, -3], [0, 3]]) c.set(cx + dx, cy + dy, "W");
    c.set(cx, cy, "Y");
  }
  SAVE("babys-breath", c, { O: STEM, W: "#ffffff", Y: "#fff3b0" });
}

/* 5 — olive-branch: curved stem, long olive leaves + tiny olives */
{
  const c = new PixelCanvas(34, 46);
  const pts = [];
  for (let t = 0; t <= 1.0001; t += 0.02) pts.push([17 + Math.sin(t * Math.PI * 1.7) * 6, 3 + t * 42]);
  for (let i = 0; i < pts.length - 1; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "O", 2);
  const leafYs = [7, 13, 19, 25, 31, 37];
  leafYs.forEach((y, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const sx = 17 + Math.sin(((y - 3) / 42) * Math.PI * 1.7) * 6;
    // leaf: horizontal ellipse angled slightly off the stem
    c.ellipse(sx + side * 4.5, y, 4.2, 1.6, "O");
    c.ellipse(sx + side * 4.5, y, 3, 0.8, "B");
    c.set(sx + side * 7, y, "L");
  });
  const olives = [[15, 16], [19, 28]];
  for (const [x, y] of olives) { c.ellipse(x, y, 1.8, 2.2, "O"); c.set(x, y, "V"); c.set(x + 1, y - 1, "H"); }
  SAVE("olive-branch", c, { ...G, V: "#6d8149", H: "#9db36a" });
}

/* 6 — ivy-vine: winding stem with lobed leaves */
{
  const c = new PixelCanvas(32, 46);
  const pts = [];
  for (let t = 0; t <= 1.0001; t += 0.02) pts.push([9 + t * 14 + Math.sin(t * Math.PI * 2.1) * 4, 2 + t * 43]);
  for (let i = 0; i < pts.length - 1; i++) c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "O", 2);
  const leaves = [[10, 8], [20, 14], [9, 22], [21, 29], [12, 37]];
  for (const [x, y] of leaves) {
    c.ellipse(x, y, 3.6, 2.8, "O");
    c.set(x - 4, y, "O"); c.set(x + 4, y, "O"); c.set(x, y - 3, "O");
    c.ellipse(x, y, 2.3, 1.6, "B");
    c.set(x - 3, y, "B"); c.set(x + 3, y, "B"); c.set(x, y - 2, "B");
    c.set(x, y - 1, "L");
  }
  SAVE("ivy-vine", c, G);
}

/* 7 — clover-leaves: stem with three 3-leaf clover heads */
{
  const c = new PixelCanvas(30, 46);
  const stems = [[6, 4, 8, 18], [15, 2, 15, 16], [24, 4, 22, 18]];
  for (const [x0, y0, x1, y1] of stems) c.line(x0, y1 + 12, x1, y0 + 8, "O");
  c.line(15, 45, 15, 33, "O"); c.line(15, 33, 7, 18, "O"); c.line(15, 33, 23, 18, "O");
  const heads = [[6, 6], [15, 4], [24, 6]];
  for (const [cx, cy] of heads) {
    for (const [dx, dy] of [[-3, 1], [3, 1], [0, -3]]) {
      c.ellipse(cx + dx, cy + dy, 2.4, 2.4, "O");
      c.ellipse(cx + dx, cy + dy, 1.4, 1.4, "B");
    }
    c.set(cx, cy, "L");
  }
  SAVE("clover-leaves", c, G);
}

/* 8 — pampas-tuft: tall feathery plume */
{
  const c = new PixelCanvas(30, 46);
  c.line(15, 45, 15, 16, "O");
  // plume: layered ellipses, cream shades
  c.ellipse(15, 9, 6.5, 9, "O");
  c.ellipse(15, 9, 5, 7.6, "B");
  c.ellipse(13, 8, 2, 5.4, "L");
  c.ellipse(17, 9, 1.6, 4.4, "L");
  // feathery streaks
  for (const [x, y0, y1, ch] of [[12, 3, 15, "W"], [15, 1, 16, "L"], [18, 3, 15, "W"], [14, 4, 17, "P"], [16, 6, 17, "P"]])
    c.line(x, y0, x, y1, ch);
  SAVE("pampas-tuft", c, PAMPAS);
}

/* 9 — ruscus-sprig: dense small oval leaves along stem */
{
  const c = new PixelCanvas(26, 46);
  c.line(13, 2, 13, 45, "O");
  for (let y = 5; y < 43; y += 4) {
    for (const side of [-1, 1]) {
      const x = 13 + side * 4;
      c.ellipse(x, y, 3.4, 2.2, "O");
      c.ellipse(x, y, 2.3, 1.3, "B");
      c.set(x - side, y - 1, "L");
    }
  }
  c.ellipse(13, 2, 2.6, 2.2, "O"); c.ellipse(13, 2, 1.5, 1.2, "L");
  SAVE("ruscus-sprig", c, G);
}

/* 10 — monstera-leaf: single broad leaf with slits */
{
  const c = new PixelCanvas(34, 36);
  c.ellipse(17, 14, 14.5, 12.5, "O");
  c.ellipse(17, 14, 12.5, 10.5, "B");
  // deep shading bottom-right
  c.ellipse(21, 17, 7.5, 6.5, "D");
  c.ellipse(15, 12, 6, 5, "L");
  // slits: cut the outline on both sides
  const slitYs = [7, 12, 17, 22];
  for (const y of slitYs) {
    for (const [x0, x1] of [[2, 8], [26, 32]])
      for (let x = x0; x < x1; x++) c.set(x, y, ".");
  }
  // center vein + side veins
  c.line(17, 2, 17, 26, "L");
  c.line(17, 8, 9, 12, "D"); c.line(17, 8, 25, 12, "D");
  c.line(17, 14, 8, 18, "D"); c.line(17, 14, 26, 18, "D");
  c.line(17, 26, 14, 33, "O"); // petiole
  SAVE("monstera-leaf", c, { O: "#12291a", D: "#24452e", B: "#38674a", L: "#5f9470", W: "#a9d3b2" });
}

await Promise.all(jobs);
console.log("greenery done:", jobs.length);
