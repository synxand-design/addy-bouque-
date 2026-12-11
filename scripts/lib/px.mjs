/** Shared pixel-art helpers: grid -> nearest-neighbour upscaled PNG. */
import sharp from "sharp";
import fs from "fs";
import path from "path";

export function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

/** Darken/lighten a hex colour by a percentage (-100..100). */
export function shade(hex, pct) {
  const { r, g, b } = hexToRgb(hex);
  const t = pct < 0 ? 0 : 255;
  const p = Math.abs(pct) / 100;
  return rgbToHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
}

/** Standard 3-shade + outline + white-highlight ramp for one base colour. */
export function ramp(base, outlinePct = -55) {
  return {
    hi: shade(base, 28),
    base,
    lo: shade(base, -22),
    deep: shade(base, -38),
    out: shade(base, outlinePct),
    white: "#ffffff",
  };
}

/** Rasterise a string grid + palette to raw RGBA. */
export function spriteFromGrid(rows, palette) {
  const h = rows.length;
  const w = rows[0].length;
  const data = Buffer.alloc(w * h * 4);
  const unknown = new Set();
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const key = row[x] || ".";
      const i = (y * w + x) * 4;
      if (key === ".") { data[i + 3] = 0; continue; }
      let c = palette[key];
      if (!c) { unknown.add(key); data[i + 3] = 0; continue; }
      const n = parseInt(c.replace("#", ""), 16);
      if (c.replace("#", "").length === 8) {
        data[i] = (n >>> 24) & 255;
        data[i + 1] = (n >>> 16) & 255;
        data[i + 2] = (n >>> 8) & 255;
        data[i + 3] = n & 255;
      } else {
        data[i] = (n >> 16) & 255;
        data[i + 1] = (n >> 8) & 255;
        data[i + 2] = n & 255;
        data[i + 3] = 255;
      }
    }
  }
  if (unknown.size) console.warn("[px] unknown palette keys:", [...unknown].join(" "));
  return { data, width: w, height: h };
}

/** Write rows upscaled with nearest neighbour (crisp pixels, hard alpha). */
export async function saveSprite(filePath, rows, palette, scale = 8) {
  const { data, width, height } = spriteFromGrid(rows, palette);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  await sharp(data, { raw: { width, height, channels: 4 } })
    .resize(width * scale, height * scale, { kernel: sharp.kernel.nearest })
    .png({ compressionLevel: 9 })
    .toFile(filePath);
  return { filePath, width: width * scale, height: height * scale };
}

/** Minimal raster canvas for composing pixel sprites programmatically. */
export class PixelCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.grid = Array.from({ length: h }, () => Array.from({ length: w }, () => "."));
  }
  set(x, y, ch) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    if (ch !== null) this.grid[y][x] = ch;
  }
  rect(x, y, w, h, ch) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, ch);
  }
  line(x0, y0, x1, y1, ch, brush = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, x = x0, y = y0;
    const half = (brush - 1) / 2;
    for (;;) {
      for (let by = -half; by <= half; by += 1) for (let bx = -half; bx <= half; bx += 1) this.set(x + bx, y + by, ch);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  /** filled ellipse, hard pixels */
  ellipse(cx, cy, rx, ry, ch) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, ch);
      }
  }
  ellipseOutline(cx, cy, rx, ry, ch, thickness = 1) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        const d = dx * dx + dy * dy;
        const drx = (x + 0.5 - cx) / (rx - thickness), dry = (y + 0.5 - cy) / (ry - thickness);
        if (d <= 1 && drx * drx + dry * dry > 1) this.set(x, y, ch);
      }
  }
  /** filled triangle via edge functions */
  tri(x0, y0, x1, y1, x2, y2, ch) {
    const minX = Math.floor(Math.min(x0, x1, x2)), maxX = Math.ceil(Math.max(x0, x1, x2));
    const minY = Math.floor(Math.min(y0, y1, y2)), maxY = Math.ceil(Math.max(y0, y1, y2));
    const edge = (ax, ay, bx, by, px, py) => (px - ax) * (by - ay) - (py - ay) * (bx - ax);
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const d1 = edge(x0, y0, x1, y1, px, py);
        const d2 = edge(x1, y1, x2, y2, px, py);
        const d3 = edge(x2, y2, x0, y0, px, py);
        const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
        const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
        if (!(hasNeg && hasPos)) this.set(x, y, ch);
      }
  }
  /** filled trapezoid: top edge from (lTop..rTop), bottom edge (lBot..rBot) */
  trap(lTop, rTop, lBot, rBot, yTop, yBot, ch) {
    for (let y = yTop; y <= yBot; y++) {
      const t = (y - yTop) / Math.max(1, yBot - yTop);
      const l = Math.round(lTop + (lBot - lTop) * t);
      const r = Math.round(rTop + (rBot - rTop) * t);
      for (let x = l; x <= r; x++) this.set(x, y, ch);
    }
  }
  rows() {
    return this.grid.map((r) => r.join(""));
  }
}

/** Circle-ish blob generator (placeholder sprites): outline + fill + shade + sparkle. */
export function drawBlob(size, baseHex, opts = {}) {
  const outline = shade(baseHex, -45);
  const hi = shade(baseHex, 30);
  const lo = shade(baseHex, -18);
  const rows = [];
  const R = size / 2;
  const rOut = R - 0.5;
  const rFill = R - 2.2;
  for (let y = 0; y < size; y++) {
    let row = "";
    for (let x = 0; x < size; x++) {
      const dx = x - R + 0.5, dy = y - R + 0.5;
      const d = Math.hypot(dx, dy);
      if (d > rOut) row += ".";
      else if (d > rFill) row += "O";
      else if (dy > rFill * 0.45 && dx > -rFill * 0.2) row += "L";
      else if (dx < -rFill * 0.35 && dy < -rFill * 0.35) row += "H";
      else row += "B";
    }
    rows.push(row);
  }
  return { rows, palette: { O: outline, H: hi, B: baseHex, L: lo } };
}

/** Simple 5/6-petal placeholder flower. */
export function drawFlower(size, petalHex, centerHex, petals = 6) {
  const outline = shade(petalHex, -45);
  const hi = shade(petalHex, 28);
  const lo = shade(petalHex, -20);
  const cOut = shade(centerHex, -45);
  const cHi = shade(centerHex, 30);
  const rows = [];
  const C = size / 2;
  const petalR = size * 0.24;
  const orbit = size * 0.26;
  const centers = [];
  for (let i = 0; i < petals; i++) {
    const ang = (i / petals) * Math.PI * 2 - Math.PI / 2;
    centers.push([C + Math.cos(ang) * orbit, C + Math.sin(ang) * orbit]);
  }
  for (let y = 0; y < size; y++) {
    let row = "";
    for (let x = 0; x < size; x++) {
      const px = x + 0.5, py = y + 0.5;
      const dc = Math.hypot(px - C, py - C);
      let petal = false, petalHi = false, petalLo = false;
      for (const [cx, cy] of centers) {
        const d = Math.hypot(px - cx, py - cy);
        if (d < petalR) {
          petal = true;
          if (px < cx - petalR * 0.25 && py < cy - petalR * 0.25) petalHi = true;
          else if (px > cx && py > cy) petalLo = true;
          break;
        }
      }
      const outlineZone = centers.some(([cx, cy]) => Math.hypot(px - cx, py - cy) < petalR + 1.6);
      if (dc < size * 0.19) {
        row += dc < size * 0.13 ? "c" : "C";
      } else if (petal) {
        row += petalHi ? "P" : petalLo ? "p" : "B";
      } else if (outlineZone) {
        row += "O";
      } else {
        row += ".";
      }
    }
    rows.push(row);
  }
  return {
    rows,
    palette: { O: outline, P: hi, B: petalHex, p: lo, C: cOut, c: shade(centerHex, 0), W: cHi },
  };
}

/** Heart placeholder (sticker stand-in). */
export function drawHeart(size, baseHex) {
  const outline = shade(baseHex, -45);
  const hi = shade(baseHex, 30);
  const lo = shade(baseHex, -22);
  const rows = [];
  for (let y = 0; y < size; y++) {
    let row = "";
    for (let x = 0; x < size; x++) {
      const nx = (x - size / 2 + 0.5) / (size / 2.6);
      const ny = -(y - size / 2 + 0.5) / (size / 2.6) + 0.25;
      const f = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * Math.pow(ny, 3);
      const fOut = Math.pow(nx * nx * 0.86 + ny * ny * 0.86 - 1, 3) - nx * nx * 0.86 * Math.pow(ny, 3);
      if (f <= 0) row += (ny > 0.45 && nx < -0.25 && nx > -0.75) ? "H" : ny < -0.35 ? "L" : "B";
      else if (fOut <= 0) row += "O";
      else row += ".";
    }
    rows.push(row);
  }
  return { rows, palette: { O: outline, H: hi, B: baseHex, L: lo } };
}
