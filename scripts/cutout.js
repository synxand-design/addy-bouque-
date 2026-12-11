/* eslint-disable */
/**
 * Pixel-art cutout pipeline — NO 3x3 grid assumption.
 *
 * Step 1 (default):  node scripts/cutout.js
 *   - flood-fills the near-white background from the image EDGES only
 *     (white petals/pixels inside a sprite are preserved)
 *   - finds connected components of foreground pixels
 *   - merges nearby components (leaf/stem/sparkle clusters of one sprite)
 *   - drops tiny specks
 *   - writes public/raw/_components/NNN.png (numbered, original pixels)
 *   - writes public/raw/_preview.png  (numbered contact sheet on dark bg)
 *   - writes scripts/names.json        ({ "1": "cherry-blossom", ... } — edit me)
 *
 * Step 2:  node scripts/cutout.js apply
 *   - reads scripts/names.json
 *   - crops each named component (+2px padding), trims, upscales with
 *     NEAREST NEIGHBOUR to ~380px, writes public/assets/<group>/<id>.png
 *   - warns about any expected ids that were not mapped
 *
 * Sheets expected in public/raw/:  flowers-set1.png, flowers-set2.png,
 *                                   stickers-set1.png, stickers-set2.png
 */
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const RAW = path.join(ROOT, "public", "raw");
const COMPONENTS = path.join(RAW, "_components");
const PREVIEW = path.join(RAW, "_preview.png");
const NAMES = path.join(__dirname, "names.json");

const SHEETS = ["flowers-set1.png", "flowers-set2.png", "greenery-set1.png", "greenery-set2.png", "stickers-set1.png", "stickers-set2.png"];

const THRESH = 235;            // min(r,g,b) >= this counts as white background
const MERGE_FRAC = 0.03;       // merge components within 3% of image width of each other (transitive)
const MIN_PIXELS = 90;         // drop specks smaller than this many pixels
const PAD = 2;                 // crop padding in source pixels
const TARGET = 380;            // output sprite size (nearest-neighbour)

const EXPECTED = {
  flowers: ["cherry-blossom", "crocus-blue", "tulip-lavender", "daisy-yellow", "rose-coral",
            "lily-of-the-valley", "sunflower", "lavender-sprig", "peony-pink", "forget-me-not"],
  greenery: ["pixel-eucalyptus", "pixel-fern", "leaf-sprig", "babys-breath", "olive-branch",
             "ivy-vine", "clover-leaves", "pampas-tuft", "ruscus-sprig", "monstera-leaf"],
  stickers: ["bunny-tulip", "teddy-heart", "kitten-peek", "love-letter", "golden-rings",
             "red-lips", "gift-box", "cherries", "bubble-tea", "butterfly"],
};

/* tiny 3x5 digit font for the preview labels */
const DIGITS = {
  "0": ["111", "101", "101", "101", "111"], "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"], "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"], "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"], "7": ["111", "001", "010", "010", "010"],
  "8": ["111", "101", "111", "101", "111"], "9": ["111", "101", "111", "001", "111"],
};
function buildMask(data, w, h) {
  const bg = new Uint8Array(w * h); // 1 = white background (edge-connected only)
  const visited = new Uint8Array(w * h);
  const stack = [];
  const isWhite = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) >= THRESH;
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (visited[i]) return;
    visited[i] = 1;
    if (!isWhite(i)) return;
    bg[i] = 1;
    stack.push(x, y);
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  // foreground = everything not edge-white (white INSIDE sprites survives)
  const fg = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) fg[i] = bg[i] ? 0 : 1;
  return fg;
}

function connectedComponents(fg, w, h) {
  const label = new Int32Array(w * h).fill(-1);
  const comps = [];
  for (let i = 0; i < w * h; i++) {
    if (!fg[i] || label[i] !== -1) continue;
    const id = comps.length;
    let area = 0, minX = w, minY = h, maxX = 0, maxY = 0;
    const stack = [i];
    label[i] = id;
    while (stack.length) {
      const p = stack.pop();
      const y = (p / w) | 0, x = p % w;
      area++;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      const neighbors = [p - 1, p + 1, p - w, p + w, p - w - 1, p - w + 1, p + w - 1, p + w + 1];
      for (const q of neighbors) {
        if (q < 0 || q >= w * h) continue;
        if (!fg[q] || label[q] !== -1) continue;
        // prevent horizontal wrap between rows
        const qy = (q / w) | 0;
        if ((q === p - 1 || q === p + 1 || q === p - w - 1 || q === p - w + 1 || q === p + w - 1 || q === p + w + 1)) {
          if (Math.abs(qy - y) > 1) continue;
          if ((q === p - 1 || q === p + 1) && qy !== y) continue;
        }
        label[q] = id;
        stack.push(q);
      }
    }
    comps.push({ id, area, minX, minY, maxX, maxY });
  }
  return { comps, label };
}

function mergeNearby(comps, w) {
  const mergePx = MERGE_FRAC * w;
  const bboxes = comps.map((c) => ({ ...c }));
  let parent = bboxes.map((_, i) => i);
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const union = (i, j) => { const a = find(i), b = find(j); if (a !== b) parent[a] = b; };
  for (let i = 0; i < bboxes.length; i++)
    for (let j = i + 1; j < bboxes.length; j++) {
      const a = bboxes[i], b = bboxes[j];
      const ix = a.minX - mergePx < b.maxX && b.minX - mergePx < a.maxX;
      const iy = a.minY - mergePx < b.maxY && b.minY - mergePx < a.maxY;
      if (ix && iy) union(i, j);
    }
  const groups = new Map();
  for (let i = 0; i < bboxes.length; i++) {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(bboxes[i]);
  }
  const merged = [];
  for (const parts of groups.values()) {
    let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0, area = 0;
    for (const p of parts) {
      minX = Math.min(minX, p.minX); minY = Math.min(minY, p.minY);
      maxX = Math.max(maxX, p.maxX); maxY = Math.max(maxY, p.maxY);
      area += p.area;
    }
    merged.push({ minX, minY, maxX, maxY, area, count: parts.length });
  }
  return merged;
}

/**
 * Split the sheet into vertical strips separated by full-height white gutters.
 * Sprites are arranged in a horizontal row, so a column of pure background
 * always separates two sprites — merging is then only done WITHIN a strip,
 * which stops neighbouring sprites from fusing together.
 */
function segmentByGutters(fg, w, h, comps) {
  const colHas = new Uint8Array(w);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      if (fg[y * w + x]) { colHas[x] = 1; break; }
    }
  }
  const segments = [];
  let start = -1, gap = 0;
  for (let x = 0; x <= w; x++) {
    const has = x < w ? colHas[x] : 0;
    if (has) {
      if (start === -1) start = x;
      gap = 0;
    } else if (start !== -1) {
      gap++;
      if (gap > 4) {
        segments.push([start, x - gap]);
        start = -1;
        gap = 0;
      }
    }
  }
  if (start !== -1) segments.push([start, w - 1]);
  return segments;
}

function mergeWithinSegments(comps, segments, w) {
  const merged = [];
  for (const [a, b] of segments) {
    const inside = comps.filter((c) => {
      const cx = (c.minX + c.maxX) / 2;
      return cx >= a && cx <= b;
    });
    if (!inside.length) continue;
    merged.push(...mergeNearby(inside, w));
  }
  // anything not inside a segment (shouldn't happen) — keep as-is
  const inSeg = (c) => segments.some(([a, b]) => (c.minX + c.maxX) / 2 >= a && (c.minX + c.maxX) / 2 <= b);
  for (const c of comps) if (!inSeg(c)) merged.push({ ...c, count: 1 });
  return merged;
}

function readingOrder(items) {
  // group into rows by Y band, then sort by X within a row
  const sorted = [...items].sort((a, b) => a.minY - b.minY);
  const rows = [];
  for (const item of sorted) {
    const cy = (item.minY + item.maxY) / 2;
    const row = rows.find((r) => Math.abs(r.cy - cy) < (item.maxY - item.minY) * 0.6 + 20);
    if (row) { row.items.push(item); row.cy = (row.cy + cy) / 2; }
    else rows.push({ cy, items: [item] });
  }
  const out = [];
  for (const row of rows) out.push(...row.items.sort((a, b) => a.minX - b.minX));
  return out;
}

async function extract() {
  fs.mkdirSync(COMPONENTS, { recursive: true });
  for (const old of fs.readdirSync(COMPONENTS)) fs.unlinkSync(path.join(COMPONENTS, old));

  const sheets = SHEETS.map((f) => path.join(RAW, f)).filter(fs.existsSync);
  if (!sheets.length) {
    console.log("\nNo sheets found in public/raw/. Expected:\n  " + SHEETS.join("\n  "));
    console.log("\nSave your 4 collage images there (as flowers-set1.png, flowers-set2.png,");
    console.log("stickers-set1.png, stickers-set2.png) and run this again.\n");
    process.exit(1);
  }

  const all = [];
  for (const file of sheets) {
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info;
    console.log(`\nsheet: ${path.basename(file)} (${w}x${h})`);
    const fg = buildMask(data, w, h);
    const { comps } = connectedComponents(fg, w, h);
    console.log(`  raw components: ${comps.length}`);
    const segments = segmentByGutters(fg, w, h, comps);
    console.log(`  sprite columns: ${segments.length}`);
    let merged = mergeWithinSegments(comps, segments, w);
    console.log(`  merged groups:  ${merged.length}`);
    merged = merged.filter((m) => m.area >= MIN_PIXELS);
    console.log(`  after speck filter: ${merged.length}`);
    for (const m of merged) all.push({ ...m, sheet: path.basename(file) });
  }

  const ordered = readingOrder(all);
  console.log(`\ntotal sprites to review: ${ordered.length}\n`);

  const names = {};
  const cell = 170;
  const cols = Math.max(4, Math.ceil(Math.sqrt(ordered.length)));
  const rows = Math.ceil(ordered.length / cols);
  const grid = Array.from({ length: rows * cell }, () => Array.from({ length: cols * cell }, () => [44, 32, 54]));

  for (let i = 0; i < ordered.length; i++) {
    const m = ordered[i];
    const n = i + 1;
    const sheetPath = path.join(RAW, m.sheet);
    const meta = await sharp(sheetPath).metadata();
    const left = Math.max(0, m.minX - PAD), top = Math.max(0, m.minY - PAD);
    const width = Math.min(meta.width - left, m.maxX - m.minX + 1 + PAD * 2);
    const height = Math.min(meta.height - top, m.maxY - m.minY + 1 + PAD * 2);

    // write cropped transparent component (original pixels, HARD alpha)
    const out = path.join(COMPONENTS, String(n).padStart(3, "0") + ".png");
    const rawSheet = await sharp(sheetPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const sw = rawSheet.info.width;
    const sd = rawSheet.data;
    const fgMask = buildMask(sd, sw, rawSheet.info.height);
    const crop = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const si = ((top + y) * sw + (left + x)) * 4;
        const di = (y * width + x) * 4;
        crop[di] = sd[si]; crop[di + 1] = sd[si + 1]; crop[di + 2] = sd[si + 2];
        crop[di + 3] = fgMask[(top + y) * sw + (left + x)] ? 255 : 0; // hard alpha, no feathering
      }
    await sharp(crop, { raw: { width, height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(out);

    // paste into preview grid (contain-fit, nearest)
    const fit = 120;
    const scale = Math.min(fit / width, fit / height);
    const nw = Math.max(1, Math.round(width * scale)), nh = Math.max(1, Math.round(height * scale));
    const thumb = await sharp(out).resize(nw, nh, { kernel: sharp.kernel.nearest }).raw().toBuffer({ resolveWithObject: true });
    const cx = (i % cols) * cell + ((cell - nw) >> 1);
    const cy = Math.floor(i / cols) * cell + 26;
    for (let y = 0; y < nh; y++)
      for (let x = 0; x < nw; x++)
        if (thumb.data[(y * nw + x) * 4 + 3] > 0) {
          const gx = cx + x, gy = cy + y;
          if (gy < grid.length && gx < grid[0].length) {
            const di = (gy * cols * cell + gx) * 3;
            grid[gy][gx] = [thumb.data[(y * nw + x) * 4], thumb.data[(y * nw + x) * 4 + 1], thumb.data[(y * nw + x) * 4 + 2]];
          }
        }
    names[n] = "";
  }

  const rawFlat = Buffer.alloc(cols * cell * rows * cell * 3);
  for (let y = 0; y < rows * cell; y++)
    for (let x = 0; x < cols * cell; x++) {
      const src = grid[y][x];
      const di = (y * cols * cell + x) * 3;
      rawFlat[di] = src[0]; rawFlat[di + 1] = src[1]; rawFlat[di + 2] = src[2];
    }
  // draw numbers as separate pass directly onto the flat buffer
  for (let i = 0; i < ordered.length; i++) {
    const n = i + 1;
    const s = String(n);
    let x = (i % cols) * cell + 6, y = Math.floor(i / cols) * cell + 6;
    for (const ch of s) {
      const g = DIGITS[ch];
      for (let r = 0; r < 5; r++)
        for (let cc = 0; cc < 3; cc++)
          if (g[r][cc] === "1")
            for (let dy = 0; dy < 3; dy++)
              for (let dx = 0; dx < 3; dx++) {
                const gx = x + cc * 3 + dx, gy = y + r * 3 + dy;
                if (gx < cols * cell && gy < rows * cell) {
                  const di = (gy * cols * cell + gx) * 3;
                  rawFlat[di] = 255; rawFlat[di + 1] = 255; rawFlat[di + 2] = 255;
                }
              }
      x += 12;
    }
  }
  await sharp(rawFlat, { raw: { width: cols * cell, height: rows * cell, channels: 3 } })
    .png({ compressionLevel: 9 })
    .toFile(PREVIEW);

  fs.writeFileSync(NAMES, JSON.stringify(names, null, 2));
  console.log(`\nPreview written to public/raw/_preview.png`);
  console.log(`Edit scripts/names.json: map component number -> asset id (or "" to skip)`);
  console.log(`Expected flower ids:  ${EXPECTED.flowers.join(", ")}`);
  console.log(`Expected greenery ids: ${EXPECTED.greenery.join(", ")}`);
  console.log(`Expected sticker ids: ${EXPECTED.stickers.join(", ")}`);
  console.log(`Then run: node scripts/cutout.js apply\n`);
}

async function applyMap() {
  if (!fs.existsSync(NAMES)) { console.error("scripts/names.json not found — run `node scripts/cutout.js` first."); process.exit(1); }
  const names = JSON.parse(fs.readFileSync(NAMES, "utf8"));
  const entries = Object.entries(names).filter(([, id]) => typeof id === "string" && id.trim());
  if (!entries.length) { console.error("names.json has no mappings yet. Fill it in (see public/raw/_preview.png)."); process.exit(1); }

  const groupOf = (id) => (EXPECTED.flowers.includes(id) ? "flowers" : EXPECTED.greenery.includes(id) ? "greenery" : EXPECTED.stickers.includes(id) ? "stickers" : null);
  const written = new Set();
  for (const [num, id] of entries) {
    const file = path.join(COMPONENTS, String(num).padStart(3, "0") + ".png");
    if (!fs.existsSync(file)) { console.warn(`skip ${num}: component file missing`); continue; }
    const dir = groupOf(id);
    if (!dir) { console.warn(`skip "${id}": not a known flower/sticker id`); continue; }
    const outDir = path.join(ROOT, "public", "assets", dir);
    fs.mkdirSync(outDir, { recursive: true });
    const img = sharp(file).trim({ threshold: 1 });
    await img.resize(TARGET, TARGET, { fit: "inside", withoutEnlargement: false, kernel: sharp.kernel.nearest })
      .png({ compressionLevel: 9 })
      .toFile(path.join(outDir, `${id}.png`));
    written.add(id);
    console.log(`wrote public/assets/${dir}/${id}.png`);
  }
  const missing = [...EXPECTED.flowers, ...EXPECTED.greenery, ...EXPECTED.stickers].filter((id) => !written.has(id));
  if (missing.length) console.log(`\nnote: these expected ids were not mapped (fine if intentional):\n  ${missing.join(", ")}`);
  console.log("\nDone. Run `npm run build` to verify check-assets passes.");
}

const mode = process.argv[2] || "extract";
if (mode === "apply") applyMap().catch((e) => { console.error(e); process.exit(1); });
else extract().catch((e) => { console.error(e); process.exit(1); });
