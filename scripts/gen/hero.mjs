/** Composes public/images/hero.png — a pixel-art bouquet scene built from the new assets. */
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const PUB = (...p) => path.join(ROOT, "public", ...p);

const W = 900, H = 900;

// deterministic pseudo-random (stable hero across runs)
function seeded(seed) {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

// ---------- background: soft vertical gradient + pixel hearts & sparkles ----------
const bg = Buffer.alloc(W * H * 4);
const lerp = (a, b, t) => Math.round(a + (b - a) * t);
for (let y = 0; y < H; y++) {
  const t = y / (H - 1);
  const r = lerp(255, 255, t), g = lerp(216, 244, t), b = lerp(230, 236, t); // blush -> cream
  for (let x = 0; x < W; x++) {
    // subtle radial lightening toward center
    const dx = (x - W / 2) / (W / 2), dy = (y - H * 0.42) / (H / 2);
    const d = Math.sqrt(dx * dx + dy * dy);
    const lift = Math.max(0, 1 - d) * 14;
    const i = (y * W + x) * 4;
    bg[i] = Math.min(255, r + lift);
    bg[i + 1] = Math.min(255, g + lift);
    bg[i + 2] = Math.min(255, b + lift);
    bg[i + 3] = 255;
  }
}
const rnd = seeded(42);
function px(x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  const ia = a / 255;
  bg[i] = Math.round(bg[i] * (1 - ia) + r * ia);
  bg[i + 1] = Math.round(bg[i + 1] * (1 - ia) + g * ia);
  bg[i + 2] = Math.round(bg[i + 2] * (1 - ia) + b * ia);
}
function drawHeart(cx, cy, s, color) {
  for (let y = -2 * s; y < 2 * s; y++)
    for (let x = -2 * s; x < 2 * s; x++) {
      const nx = x / s, ny = -y / s + 0.2;
      if (Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * Math.pow(ny, 3) <= 0) px(cx + x, cy + y, color[0], color[1], color[2], color[3] ?? 255);
    }
}
function drawSparkle(cx, cy, s, color) {
  for (let i = -3 * s; i <= 3 * s; i++) {
    const w = i % (2 * s) === 0 ? 0 : Math.max(1, 2 * s - Math.abs(i));
    for (let j = -w; j <= w; j++) px(cx + i, cy + j, color[0], color[1], color[2], color[3] ?? 255);
  }
}
for (let i = 0; i < 26; i++) {
  const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H * 0.7);
  drawHeart(x, y, 1 + Math.floor(rnd() * 2), [255, 150 + rnd() * 60, 180, 140]);
}
for (let i = 0; i < 22; i++) {
  const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H * 0.75);
  drawSparkle(x, y, 1 + Math.floor(rnd() * 2), [255, 220 + rnd() * 30, 130, 170]);
}
await sharp(bg, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer(); // warm up

const base = sharp(bg, { raw: { width: W, height: H, channels: 4 } });

const wrap = await sharp(PUB("assets", "bouquets", "blush-wrap-front.png")).resize(560, 747).toBuffer();
const bow = await sharp(PUB("assets", "ribbons", "pink-satin.png")).resize(150, 150, { fit: "inside", kernel: sharp.kernel.nearest }).toBuffer();

const flowers = [
  ["peony-pink", 450, 218, 210],
  ["sunflower", 265, 300, 165],
  ["rose-coral", 645, 300, 165],
  ["cherry-blossom", 180, 415, 130],
  ["crocus-blue", 720, 415, 125],
  ["daisy-yellow", 355, 345, 120],
  ["tulip-lavender", 545, 345, 110],
];
const comps = [{ input: wrap, left: 170, top: 120 }];
for (const [id, x, y, s] of flowers) {
  const buf = await sharp(PUB("assets", "flowers", `${id}.png`)).resize(s, s, { fit: "inside", kernel: sharp.kernel.nearest }).toBuffer();
  const meta = await sharp(buf).metadata();
  comps.push({ input: buf, left: Math.round(x - meta.width / 2), top: Math.round(y - meta.height * 0.42) });
}
comps.push({ input: bow, left: 375, top: 560 });

// two polaroid cards
function polaroid(color, heart) {
  const c = sharp({ create: { width: 150, height: 170, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
  const el = Buffer.alloc(150 * 170 * 4);
  const W2 = 150, H2 = 170;
  const put = (x, y, r, g, b, a = 255) => { const i = (y * W2 + x) * 4; el[i] = r; el[i + 1] = g; el[i + 2] = b; el[i + 3] = a; };
  // white body with 1px outline
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
    if (x < 2 || y < 2 || x >= W2 - 2 || y >= H2 - 2) put(x, y, 60, 40, 55);
    else put(x, y, 255, 255, 255);
  }
  for (let y = 8; y < 120; y++) for (let x = 8; x < 142; x++) put(x, y, color[0], color[1], color[2]);
  if (heart) drawHeartOn(el, W2, H2, 75, 60, 4, [255, 255, 255]);
  return sharp(el, { raw: { width: W2, height: H2, channels: 4 } }).png().toBuffer();
}
function drawHeartOn(el, W2, H2, cx, cy, s, color) {
  for (let y = -2 * s; y < 2 * s; y++) for (let x = -2 * s; x < 2 * s; x++) {
    const nx = x / s, ny = -y / s + 0.2;
    if (Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * Math.pow(ny, 3) <= 0) {
      const px2 = cx + x, py2 = cy + y, i = (py2 * W2 + px2) * 4;
      if (px2 >= 0 && py2 >= 0 && px2 < W2 && py2 < H2) { el[i] = color[0]; el[i + 1] = color[1]; el[i + 2] = color[2]; el[i + 3] = 255; }
    }
  }
}
const p1 = await polaroid([244, 165, 184], true);
const p2 = await polaroid([166, 206, 255], true);
comps.push({ input: await sharp(p1).rotate(-9, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: 60, top: 520 });
comps.push({ input: await sharp(p2).rotate(8, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: 660, top: 540 });

await base.composite(comps).png({ compressionLevel: 9 }).toFile(PUB("images", "hero.png"));
console.log("wrote public/images/hero.png");

// ---------- fallback SVG (shown via onError if hero.png is missing) ----------
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd8e6"/><stop offset="1" stop-color="#fff6ec"/></linearGradient></defs>
<rect width="900" height="900" fill="url(#g)"/>
<text x="450" y="420" font-size="260" text-anchor="middle">💐</text>
<text x="450" y="700" font-size="64" text-anchor="middle" font-family="Georgia,serif" fill="#c2497a">Bloomly</text>
</svg>`;
import fs from "fs";
fs.writeFileSync(PUB("images", "hero.svg"), svg);
console.log("wrote public/images/hero.svg");
