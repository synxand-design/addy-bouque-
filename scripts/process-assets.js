/* eslint-disable */
/**
 * Process all freshly generated assets in public/raw into public/assets:
 *   - raw/singles/*            -> flowers & stickers        (fit 560x560, centred)
 *   - raw/containers/*         -> bouquet container layers  (750x1000 canvas, bottom-anchored)
 *   - raw/ribbons/*            -> ribbon bows               (fit 300x300, centred)
 * Run `node scripts/convert-raw.js` first if any sources are still .webp.
 */
const { execFileSync } = require("child_process");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const RAW = path.join(ROOT, "public", "raw");
const ASSETS = path.join(ROOT, "public", "assets");

const run = (args) => execFileSync(process.execPath, [path.join(__dirname, "cutout-single.js"), ...args], { stdio: "inherit" });

const FLOWERS = ["cherry-blossom", "crocus-blue", "tulip-lavender", "daisy-yellow", "rose-coral", "lily-of-the-valley", "sunflower", "lavender-sprig", "peony-pink", "forget-me-not"];

// per-container max content height on the 1000px canvas — keeps the wrap rim
// around the middle of the canvas so the flower dome lines up with it
const CONTAINER_MAXW = {
  "teacup-front": 560,
};

const CONTAINER_MAXH = {
  "paper-wrap-front": 560,
  "paper-wrap-back": 620,
  "blush-wrap-front": 560,
  "blush-wrap-back": 620,
  "gift-box-front": 560,
  "gift-box-back": 620,
  "terracotta-pot-front": 500,
  "white-pot-front": 500,
  "glass-vase-front": 520,
  "mason-jar-front": 500,
  "watering-can-front": 520,
  "woven-basket-front": 500,
  "teacup-front": 480,
};

(async () => {
  const fs = require("fs");

  // 1) singles -> flowers & stickers
  const singlesDir = path.join(RAW, "singles");
  if (fs.existsSync(singlesDir)) {
    for (const f of fs.readdirSync(singlesDir)) {
      if (!f.endsWith(".png")) continue;
      const id = path.basename(f, ".png");
      const group = FLOWERS.includes(id) ? "flowers" : "stickers";
      run([path.join(singlesDir, f), path.join(ASSETS, group, `${id}.png`), "760", "760", "center"]);
    }
  }

  // 2) containers
  const containersDir = path.join(RAW, "containers");
  if (fs.existsSync(containersDir)) {
    for (const f of fs.readdirSync(containersDir)) {
      if (!f.endsWith(".png")) continue;
      const id = path.basename(f, ".png");
      const maxH = CONTAINER_MAXH[id] || 560;
      const maxW = CONTAINER_MAXW[id] || 720;
      run([path.join(containersDir, f), path.join(ASSETS, "bouquets", `${id}.png`), "750", "1000", "bottom", String(maxW), String(maxH)]);
    }
  }

  // 3) ribbons
  const ribbonsDir = path.join(RAW, "ribbons");
  if (fs.existsSync(ribbonsDir)) {
    for (const f of fs.readdirSync(ribbonsDir)) {
      if (!f.endsWith(".png")) continue;
      run([path.join(ribbonsDir, f), path.join(ASSETS, "ribbons", f), "300", "300", "center"]);
    }
  }

  console.log("\nAll raw assets processed.");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
