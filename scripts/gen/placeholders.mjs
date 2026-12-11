/** Placeholder pixel sprites for flowers & stickers.
 *  These are MARKERS only — replace them with the cut-outs from your collage
 *  sheets (public/raw/*.png) by running `node scripts/cutout.js`. */
import path from "path";
import { fileURLToPath } from "url";
import { saveSprite, drawFlower, drawBlob, drawHeart } from "../lib/px.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = (...p) => path.join(ROOT, "public", ...p);

const FLOWER_STYLE = {
  "cherry-blossom": { petal: "#ffb3c8", center: "#ff8fa3", petals: 5 },
  "crocus-blue": { petal: "#8fb8ff", center: "#ffd166", petals: 6 },
  "tulip-lavender": { petal: "#c9a6f2", center: "#a678dd", petals: 6 },
  "daisy-yellow": { petal: "#fff6d8", center: "#f2b134", petals: 10 },
  "rose-coral": { petal: "#ff8f6b", center: "#d95b43", petals: 5 },
  "lily-of-the-valley": { petal: "#f4fff4", center: "#7dc98a", petals: 6 },
  "sunflower": { petal: "#ffc93c", center: "#7a4a12", petals: 12 },
  "lavender-sprig": { petal: "#b48cf2", center: "#7a5cc9", petals: 6 },
  "peony-pink": { petal: "#ffa3c2", center: "#e2639a", petals: 7 },
  "forget-me-not": { petal: "#7ec8ff", center: "#fff3a3", petals: 5 },
};

const STICKER_STYLE = {
  "bunny-tulip": { type: "heart", base: "#ffd9ec" },
  "teddy-heart": { type: "heart", base: "#d9a05f" },
  "kitten-peek": { type: "blob", base: "#f5f0e6" },
  "love-letter": { type: "heart", base: "#ffa6c1" },
  "golden-rings": { type: "blob", base: "#f5c542" },
  "red-lips": { type: "heart", base: "#d7263d" },
  "gift-box": { type: "blob", base: "#ffb3c8" },
  "cherries": { type: "heart", base: "#e23636" },
  "bubble-tea": { type: "blob", base: "#e8c39a" },
  "butterfly": { type: "blob", base: "#8fc7ff" },
};

generatePlaceholders().catch((e) => { console.error(e); process.exit(1); });

export async function generatePlaceholders() {
  for (const [id, s] of Object.entries(FLOWER_STYLE)) {
    const { rows, palette } = drawFlower(34, s.petal, s.center, s.petals);
    await saveSprite(OUT("assets", "flowers", `${id}.png`), rows, palette, 10);
    console.log("placeholder flower", id);
  }
  for (const [id, s] of Object.entries(STICKER_STYLE)) {
    const art = s.type === "heart" ? drawHeart(30, s.base) : drawBlob(30, s.base);
    await saveSprite(OUT("assets", "stickers", `${id}.png`), art.rows, art.palette, 10);
    console.log("placeholder sticker", id);
  }
}
