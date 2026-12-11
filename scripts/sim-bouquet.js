/* eslint-disable */
// Simulates generateSurprise() composition on a 750x1000 canvas so we can
// visually verify the arrangement without running the site.
const sharp = require("sharp");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const A = (...p) => path.join(ROOT, "public", "assets", ...p);

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const FLOWERS = ["cherry-blossom", "crocus-blue", "tulip-lavender", "daisy-yellow", "rose-coral", "lily-of-the-valley", "sunflower", "lavender-sprig", "peony-pink", "forget-me-not"];
const GREENERY = ["pixel-eucalyptus", "pixel-fern", "leaf-sprig", "babys-breath", "olive-branch", "ivy-vine", "clover-leaves", "pampas-tuft", "ruscus-sprig", "monstera-leaf"];
const STICKERS = ["bunny-tulip", "teddy-heart", "kitten-peek", "love-letter", "golden-rings", "red-lips", "gift-box", "cherries", "bubble-tea", "butterfly"];
const BOUQUETS = { "paper-wrap": { back: true }, "blush-wrap": { back: true }, "gift-box": { back: true }, "terracotta-pot": {}, "white-pot": {}, "glass-vase": {}, "woven-basket": {}, "mason-jar": {}, "watering-can": {}, "teacup": {} };

async function render(out, bouquetStyle = "paper-wrap", ribbonId = "pink-satin") {
  const W = 750, H = 1000;
  const dome = { cx: 50, cy: 40, rx: 22, ry: 17 };
  const { cx, cy, rx, ry } = dome;

  const items = [];
  let z = 1;

  const greens = shuffle(GREENERY).slice(0, 5);
  const greenAngles = [-80, -58, -36, -14, 14, 36, 58, 80];
  shuffle(greenAngles).slice(0, 4 + Math.floor(Math.random() * 2)).forEach((ang, i) => {
    const rad = (ang * Math.PI) / 180;
    items.push({ id: `g${i}`, asset: greens[i % greens.length], folder: "greenery", x: cx + Math.sin(rad) * rx * 1.05 + rand(-1, 1), y: cy - Math.cos(rad) * ry * 0.6 + rand(-1, 1), scale: 0.22 * rand(0.95, 1.1), rotation: ang + rand(-10, 10), z: z++, flip: ang > 0 });
  });

  const pool = shuffle(FLOWERS);
  const ringCount = 7;
  for (let i = 0; i < ringCount; i++) {
    const ang = ((-168 + (i * 156) / (ringCount - 1)) * Math.PI) / 180;
    items.push({ id: `r${i}`, asset: pool[i % pool.length], folder: "flowers", x: cx + Math.cos(ang) * rx * 0.88 + rand(-1, 1), y: cy + Math.sin(ang) * ry * 0.82 + rand(-1, 1), scale: 0.3 * rand(0.42, 0.5), rotation: rand(-18, 18), z: z++ });
  }
  const innerCount = 5;
  for (let i = 0; i < innerCount; i++) {
    const ang = ((-150 + (i * 120) / (innerCount - 1)) * Math.PI) / 180;
    items.push({ id: `i${i}`, asset: pool[(i + 3) % pool.length], folder: "flowers", x: cx + Math.cos(ang) * rx * 0.46 + rand(-1, 1), y: cy + Math.sin(ang) * ry * 0.4 + rand(-1, 1), scale: 0.3 * rand(0.5, 0.58), rotation: rand(-15, 15), z: z++ });
  }
  items.push({ id: "hero", asset: pool[0], folder: "flowers", x: cx, y: cy + 2, scale: 0.3 * 0.68, rotation: rand(-8, 8), z: z++ });

  const filler = pick(["babys-breath", "cherry-blossom", "lavender-sprig", "forget-me-not"]);
  [[-rx * 0.95, -ry * 0.42], [rx * 0.95, -ry * 0.38]].forEach(([dx, dy], i) => {
    items.push({ id: `f${i}`, asset: filler, folder: FLOWERS.includes(filler) ? "flowers" : "greenery", x: cx + dx, y: cy + dy, scale: 0.3 * 0.55, rotation: dx < 0 ? -32 : 32, z: z++, flip: dx > 0 });
  });

  const stickers = shuffle(STICKERS).slice(0, 2);
  stickers.forEach((sid, i) => {
    items.push({ id: `s${i}`, asset: sid, folder: "stickers", x: i === 0 ? Math.max(12, cx - rx - 13) : Math.min(88, cx + rx + 13), y: i === 0 ? cy + ry + 10 : cy - ry * 0.9, scale: 0.2, rotation: i === 0 ? -10 : 10, z: z++ });
  });

  const comps = [];
  const style = BOUQUETS[bouquetStyle] || {};
  if (style.back) comps.push({ input: await sharp(A("bouquets", `${bouquetStyle}-back.png`)).toBuffer(), left: 0, top: 0 });

  for (const it of [...items].sort((a, b) => a.z - b.z)) {
    const img = sharp(A(it.folder, `${it.asset}.png`));
    const m = await img.metadata();
    const w = Math.round(it.scale * W);
    const h = Math.round(w * (m.height / m.width));
    const buf = await img.resize(w, h, { kernel: "nearest" }).toBuffer();
    const left = Math.round((it.x / 100) * W - w / 2);
    const top = Math.round((it.y / 100) * H - h / 2);
    comps.push({ input: it.flip ? await sharp(buf).flop().toBuffer() : buf, left, top });
  }

  comps.push({ input: await sharp(A("bouquets", `${bouquetStyle}-front.png`)).toBuffer(), left: 0, top: 0 });
  comps.push({ input: await sharp(A("ribbons", `${ribbonId}.png`)).resize(195, undefined, { kernel: "nearest" }).toBuffer(), left: Math.round((50 / 100) * W - 97), top: Math.round((71 / 100) * H - 90) });

  await sharp({ create: { width: W, height: H, channels: 4, background: { r: 250, g: 240, b: 245, alpha: 1 } } })
    .composite(comps)
    .png()
    .toFile(out);
  console.log(`wrote ${out}`);
}

(async () => {
  await render(path.join(ROOT, "public", "raw", "_sim1.png"));
  await render(path.join(ROOT, "public", "raw", "_sim2.png"), "glass-vase", "gold");
})();
