/** Pixel-art bouquet container layers (Phase 3). Canvas 72x96, upscaled x5.
 *  Front layers overlap the flowers; back layers sit behind them. */
import path from "path";
import { fileURLToPath } from "url";
import { PixelCanvas, saveSprite } from "../lib/px.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = path.join(ROOT, "public", "assets", "bouquets");
const jobs = [];
const SAVE = (id, c, palette, scale = 5) =>
  jobs.push(
    saveSprite(path.join(OUT, `${id}.png`), c.rows(), palette, scale).then((r) =>
      console.log("bouquet", id, `${r.width}x${r.height}`),
    ),
  );

const KRAFT = { O: "#3f2b18", D: "#7d5832", B: "#b9885a", L: "#d3a878", W: "#ecd2a8" };
const BLUSH = { O: "#571e33", D: "#a8546f", B: "#e18ba6", L: "#f3b4c6", W: "#ffdde7" };
const TERRA = { O: "#331a0f", D: "#63331f", B: "#a05a35", L: "#c98257", W: "#e6b18c" };
const WHITEPOT = { O: "#2c2826", D: "#8d857b", B: "#e9e3d6", L: "#f7f3ea", W: "#ffffff", P: "#e2578a", Q: "#b03a64" };
const GLASS = { O: "#223140", D: "#5d7a8d", B: "#b8d3de", L: "#dcebf0", W: "#ffffff" };
const BASKET = { O: "#241408", D: "#54371c", B: "#8a5c2e", L: "#b98d52", W: "#d9b57e" };
const JAR = { O: "#1f2a33", D: "#4f6472", B: "#a9bcc7", L: "#d3dee4", W: "#ffffff" };
const CAN = { O: "#1d2b1c", D: "#3f5440", B: "#6f8563", L: "#97ac8a", W: "#c3d4b4" };
const TEACUP = { O: "#3d1f2b", D: "#96536c", B: "#d98aa5", L: "#ecafbf", W: "#ffffff", C: "#fdf0e3" };
const GIFTBOX = { O: "#3f1230", D: "#8a3a5e", B: "#c95d86", L: "#e58ba6", W: "#ffb9cd", G: "#e9c76a", g: "#b08a34" };
const TISSUE = { O: "#5a4a44", D: "#8d827a", B: "#d9cfc2", L: "#eee7db", W: "#ffffff" };

/* ============ 1 & 2 — cone wraps (paper-wrap, blush-wrap) ============ */
function coneBack(palette) {
  const c = new PixelCanvas(72, 96);
  // back cone silhouette with side wing tips behind the flowers
  c.tri(2, 46, 14, 18, 16, 46, "O");      // left wing outline
  c.tri(70, 46, 58, 18, 56, 46, "O");     // right wing outline
  c.tri(4, 44, 13, 22, 15, 44, "B");
  c.tri(68, 44, 59, 22, 57, 44, "B");
  c.trap(12, 60, 28, 44, 26, 93, "O");    // cone body outline
  c.trap(14, 58, 29, 43, 29, 90, "B");    // cone fill
  c.trap(18, 26, 31, 36, 32, 84, "L");    // left light fold
  c.trap(28, 33, 33, 37, 34, 80, "D");    // center fold shadow
  c.trap(47, 54, 38, 41, 32, 84, "D");    // right shade fold
  for (let y = 40; y < 88; y += 9) c.set(30 + (y % 5), y, "D");
  for (let y = 44; y < 88; y += 11) c.set(43 - (y % 7), y, "D");
  return c;
}
function coneFront(palette) {
  const c = new PixelCanvas(72, 96);
  // collar flap: shallow V from rim down to center point
  c.tri(8, 40, 64, 40, 36, 66, "O");      // collar outline
  c.tri(11, 42, 61, 42, 36, 62, "B");     // collar fill
  c.tri(11, 42, 36, 66, 24, 52, "L");     // left flap light
  c.tri(61, 42, 36, 66, 48, 52, "D");     // right flap shade
  // rim glint
  c.line(11, 41, 25, 46, "W");
  c.line(61, 41, 47, 46, "W");
  // lower cone body visible below collar
  c.trap(27, 45, 30, 42, 66, 93, "O");
  c.trap(29, 43, 31, 41, 68, 91, "B");
  c.trap(31, 34, 33, 35, 66, 88, "D");
  return c;
}
SAVE("paper-wrap-back", coneBack(KRAFT), KRAFT);
SAVE("paper-wrap-front", coneFront(KRAFT), KRAFT);
SAVE("blush-wrap-back", coneBack(BLUSH), BLUSH);
SAVE("blush-wrap-front", coneFront(BLUSH), BLUSH);

/* ============ 3 — terracotta-pot ============ */
{
  const c = new PixelCanvas(72, 96);
  // rim lip
  c.trap(10, 62, 10, 62, 46, 57, "O");
  c.trap(12, 60, 12, 60, 48, 55, "B");
  c.line(12, 49, 60, 49, "W");
  c.line(12, 54, 60, 54, "D");
  // tapered body
  c.trap(12, 60, 21, 51, 57, 92, "O");
  c.trap(14, 58, 22, 50, 59, 90, "B");
  c.trap(14, 24, 23, 30, 59, 88, "L");    // left light face
  c.trap(48, 58, 44, 50, 59, 88, "D");    // right shade face
  // soil
  c.trap(14, 58, 14, 58, 44, 47, "O");
  c.trap(16, 56, 16, 56, 45, 46, "s");
  SAVE("terracotta-pot-front", c, { ...TERRA, s: "#2b1a12" });
}

/* ============ 4 — white-pot (tiny heart) ============ */
{
  const c = new PixelCanvas(72, 96);
  c.trap(10, 62, 10, 62, 46, 57, "O");
  c.trap(12, 60, 12, 60, 48, 55, "W");   // white lip
  c.line(12, 49, 60, 49, "W");
  c.line(12, 54, 60, 54, "D");
  c.trap(12, 60, 21, 51, 57, 92, "O");
  c.trap(14, 58, 22, 50, 59, 90, "B");
  c.trap(14, 24, 23, 30, 59, 88, "L");
  c.trap(48, 58, 44, 50, 59, 88, "D");
  // tiny heart on the body
  const hx = 36, hy = 72;
  c.ellipse(hx - 2, hy - 1, 1.8, 1.6, "P"); c.ellipse(hx + 2, hy - 1, 1.8, 1.6, "P");
  c.tri(hx - 3, hy, hx + 3, hy, hx, hy + 4, "P");
  c.set(hx - 2, hy - 2, "Q"); c.set(hx + 2, hy - 2, "Q");
  SAVE("white-pot-front", c, WHITEPOT);
}

/* ============ 5 — glass-vase ============ */
{
  const c = new PixelCanvas(72, 96);
  // neck rim
  c.trap(27, 45, 27, 45, 36, 44, "O");
  c.trap(29, 43, 29, 43, 37, 42, "L");
  // neck
  c.trap(28, 44, 27, 45, 44, 58, "O");
  c.trap(30, 42, 29, 43, 45, 57, "B");
  // belly
  c.ellipse(36, 66, 15, 13.5, "O");
  c.ellipse(36, 66, 12.6, 11, "B");
  c.ellipse(31, 62.5, 4.5, 7, "L");      // left light
  c.ellipse(41, 70, 3.5, 5, "D");        // right shade
  // foot
  c.trap(28, 44, 26, 46, 76, 90, "O");
  c.trap(30, 42, 28, 44, 77, 88, "B");
  // glass shine streaks
  c.line(30, 58, 28, 72, "W");
  c.line(33, 57, 31, 63, "W");
  c.set(40, 62, "W");
  SAVE("glass-vase-front", c, GLASS);
}

/* ============ 6 — woven-basket ============ */
{
  const c = new PixelCanvas(72, 96);
  // side handles (low arcs)
  c.line(11, 62, 7, 52, "O", 2); c.line(61, 62, 65, 52, "O", 2);
  c.line(11, 62, 9, 54, "L"); c.line(61, 62, 63, 54, "L");
  // body
  c.trap(12, 60, 16, 56, 50, 91, "O");
  c.trap(14, 58, 18, 54, 52, 89, "B");
  // woven crosshatch: alternating rows of light/dark dashes
  for (let y = 55; y < 88; y += 4) {
    const t = (y - 52) / (89 - 52);
    const l = 14 + (18 - 14) * t + 1, r = 58 - (58 - 54) * t - 1;
    const rowDark = (Math.floor((y - 55) / 4) % 2) === 0;
    for (let x = Math.round(l); x < Math.round(r); x += 4) {
      const ch = rowDark ? "D" : "L";
      c.set(x, y, ch); c.set(x + 1, y, ch);
      if (rowDark) { c.set(x, y + 1, "L"); }
      else { c.set(x + 2, y, "D"); }
    }
  }
  // rim band
  c.trap(9, 63, 11, 61, 47, 54, "O");
  c.trap(11, 61, 12.5, 59.5, 48, 52.5, "L");
  c.line(11, 49, 61, 49, "W");
  // soil
  c.trap(13, 59, 13, 59, 45, 48, "O");
  SAVE("woven-basket-front", c, BASKET);
}

/* ============ 7 — mason-jar ============ */
{
  const c = new PixelCanvas(72, 96);
  // lid bands
  c.trap(26, 46, 26, 46, 38, 43, "O");
  c.trap(28, 44, 28, 44, 39, 40, "L");
  c.trap(27, 45, 27, 45, 44, 48, "D");
  c.trap(28.5, 43.5, 28.5, 43.5, 45, 47, "O");
  // shoulders
  c.ellipse(36, 55, 13, 5, "O");
  c.ellipse(36, 55, 11, 3.4, "B");
  // straight body
  c.trap(23, 49, 24, 48, 53, 89, "O");
  c.trap(25, 47, 26, 46, 54, 88, "B");
  // embossed heart
  c.ellipse(34, 69, 1.6, 1.4, "D"); c.ellipse(38, 69, 1.6, 1.4, "D");
  c.tri(33, 70, 39, 70, 36, 74, "D");
  // glass streaks
  c.line(28, 56, 28, 84, "L");
  c.line(31, 55, 31, 62, "W");
  c.set(44, 66, "L");
  SAVE("mason-jar-front", c, JAR);
}

/* ============ 8 — watering-can ============ */
{
  const c = new PixelCanvas(72, 96);
  // spout to the right, angled up
  c.line(50, 66, 62, 44, "O", 5);
  c.line(50, 66, 62, 44, "B", 2);
  c.trap(58, 68, 62, 67, 38, 46, "O");   // sprinkler head
  c.trap(60, 67, 63, 66, 39, 44, "L");
  // top handle
  c.line(22, 46, 34, 38, "O", 3); c.line(34, 38, 46, 46, "O", 3);
  c.line(22, 45, 34, 37.4, "L"); c.line(34, 37.4, 46, 45, "L");
  // body
  c.trap(12, 52, 15, 49, 44, 89, "O");
  c.trap(14, 50, 17, 47, 46, 87, "B");
  c.trap(14, 24, 18, 28, 46, 85, "L");
  c.trap(40, 50, 36, 47, 46, 85, "D");
  // base shadow
  c.trap(15, 49, 17, 47, 85, 91, "O");
  c.trap(17, 47, 19, 45, 86, 89, "D");
  // heart decal dot
  c.ellipse(33, 66, 2.6, 2.2, "O"); c.set(33, 66, "L");
  SAVE("watering-can-front", c, CAN);
}

/* ============ 9 — teacup (ribbon hidden) ============ */
{
  const c = new PixelCanvas(72, 96);
  // handle on the right
  c.ellipse(57, 62, 8, 9, "O");
  c.ellipse(57, 62, 5.4, 6.4, "B");
  c.ellipse(57, 62, 3.4, 4.2, ".");      // hole — painted transparent later? no: bg is opaque inside -> repaint with transparent? Canvas has no erase... use O-colored inner then B ring; simpler: inner stays B
  // cup body: wide bowl
  c.trap(12, 54, 22, 44, 50, 78, "O");
  c.trap(14, 52, 23, 43, 52, 76, "B");
  c.ellipse(33, 74, 11, 5, "O");         // rounded bottom
  c.ellipse(33, 74, 8.6, 3.6, "B");
  // saucer
  c.ellipse(36, 88, 26, 5, "O");
  c.ellipse(36, 88, 22.5, 3.4, "C");
  c.ellipse(36, 87, 9, 1.6, "L");
  // polka dots
  const dots = [[22, 58], [33, 56], [44, 58], [27, 68], [39, 68], [33, 76]];
  for (const [x, y] of dots) { c.ellipse(x, y, 1.6, 1.4, "C"); c.set(x, y, "W"); }
  // rim glint
  c.line(14, 51, 30, 53, "W");
  // steam pixels (tiny hearts)
  c.set(28, 40, "W"); c.set(33, 35, "W"); c.set(38, 40, "W"); c.set(33, 42, "W");
  SAVE("teacup-front", c, { ...TEACUP, s: "." });
}

/* ============ 10 — gift-box (back: tissue paper, front: box) ============ */
{
  // back: tissue paper crinkle peaks rising above the box
  const b = new PixelCanvas(72, 96);
  b.ellipse(22, 44, 9, 13, "O"); b.ellipse(22, 43, 6.6, 10.6, "L");
  b.ellipse(38, 38, 9, 15, "O"); b.ellipse(38, 37, 6.8, 12.5, "B"); b.set(36, 32, "W");
  b.ellipse(52, 45, 8, 12, "O"); b.ellipse(52, 44, 5.8, 9.8, "L");
  // crinkle streaks
  b.line(19, 36, 23, 52, "W"); b.line(35, 28, 39, 50, "D"); b.line(50, 38, 53, 52, "W");
  SAVE("gift-box-back", b, TISSUE);

  const c = new PixelCanvas(72, 96);
  // box body
  c.trap(10, 62, 12, 60, 52, 90, "O");
  c.trap(12, 60, 14, 58, 54, 88, "B");
  c.trap(12, 27, 15, 28, 54, 84, "L");   // left light face
  c.trap(46, 60, 43, 58, 54, 84, "D");   // right shade face
  // lid rim
  c.trap(7, 65, 7, 65, 46, 55, "O");
  c.trap(9, 63, 9, 63, 47, 53, "L");
  c.line(9, 48, 63, 48, "W");
  c.line(9, 52.6, 63, 52.6, "D");
  // G ribbon band across the box (bow is a separate layer)
  c.trap(30, 42, 30, 42, 55, 88, "g");
  c.trap(32, 40, 32, 40, 55, 88, "G");
  c.trap(10, 62, 10, 62, 66, 74, "g");
  c.trap(10, 62, 10, 62, 67.5, 73, "G");
  SAVE("gift-box-front", c, GIFTBOX);
}

await Promise.all(jobs);
console.log("bouquets done:", jobs.length);
