/** Pixel bow template x 10 palettes (Phase 3). Grid 32x18, upscaled x11. */
import path from "path";
import { fileURLToPath } from "url";
import { PixelCanvas, saveSprite } from "../lib/px.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = path.join(ROOT, "public", "assets", "ribbons");

const PALETTES = {
  "pink-satin": { O: "#571e33", B: "#f48fb1", L: "#ffc3d6", D: "#d86a95", W: "#ffffff" },
  "classic-red": { O: "#3d0a12", B: "#d7263d", L: "#ff7a86", D: "#a4162a", W: "#ffd9d9" },
  "gold": { O: "#4a3408", B: "#e6c26a", L: "#fff0b8", D: "#bf9a3c", W: "#fffbe0" },
  "cream": { O: "#4a4032", B: "#f6efe2", L: "#ffffff", D: "#d9ccb3", W: "#ffffff" },
  "dusty-blue": { O: "#1d2b4a", B: "#8fb2dc", L: "#d3e8ff", D: "#6b90bd", W: "#ffffff" },
  "sage": { O: "#1d3320", B: "#9fbf9a", L: "#d8ecd4", D: "#7c9f78", W: "#f4fff0" },
  "burgundy": { O: "#1f0410", B: "#7b1e3a", L: "#b05a7a", D: "#54122a", W: "#e8b9c9" },
  "lilac": { O: "#33204a", B: "#c3a6e6", L: "#e6d4ff", D: "#a184cc", W: "#ffffff" },
  "peach": { O: "#4a2412", B: "#ffb894", L: "#ffd9c4", D: "#e08e63", W: "#fff1e6" },
  "mint": { O: "#143a26", B: "#9fdcb8", L: "#d4f5e0", D: "#6fb48d", W: "#f2fffa" },
};

/** One long-tail bow: two loops, center knot, two notched tails. */
function drawBow() {
  const c = new PixelCanvas(32, 18);
  // tails first (behind knot/loops)
  c.tri(13, 6, 6, 17, 13, 11, "O"); c.tri(19, 6, 26, 17, 19, 11, "O");
  c.tri(14, 7, 8, 16, 14, 11, "B"); c.tri(18, 7, 24, 16, 18, 11, "B");
  // tail notch shading
  c.tri(8, 16, 11, 13, 12, 16, "D"); c.tri(24, 16, 21, 13, 20, 16, "D");
  // loops (outline then fill then shade)
  c.ellipse(9, 6, 7.5, 5.5, "O"); c.ellipse(23, 6, 7.5, 5.5, "O");
  c.ellipse(9, 6, 5.8, 3.8, "B"); c.ellipse(23, 6, 5.8, 3.8, "B");
  c.ellipse(7, 5, 2, 1.6, "L"); c.ellipse(21, 5, 2, 1.6, "L");   // loop highlights
  c.set(12, 7, "D"); c.set(20, 7, "D");                            // inner corners
  // knot
  c.ellipse(16, 6, 4.3, 3.6, "O");
  c.ellipse(16, 6, 3, 2.3, "D");
  c.set(15, 5, "L");
  // stray sparkle pixel
  c.set(2, 1, "W"); c.set(29, 1, "W");
  return c;
}

const c = drawBow();
const jobs = Object.keys(PALETTES).map(async (id) => {
  const r = await saveSprite(path.join(OUT, `${id}.png`), c.rows(), PALETTES[id], 11);
  console.log("ribbon", id, `${r.width}x${r.height}`);
});
await Promise.all(jobs);
console.log("ribbons done:", jobs.length);
