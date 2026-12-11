/** Master pixel-asset generator — runs every generator in order.
 *  Note: flowers & stickers written here are PLACEHOLDERS until you run the
 *  cutout pipeline on your collage sheets (node scripts/cutout.js). */
import { execFileSync } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const run = (f) => execFileSync(process.execPath, [path.join(ROOT, "scripts", "gen", f)], { stdio: "inherit" });

const skipHero = process.argv.includes("--no-hero");

run("placeholders.mjs");   // flower/sticker placeholders (replaced by cutout later)
run("greenery.mjs");       // 10 real greenery sprites
run("bouquets.mjs");       // 13 bouquet container layers
run("ribbons.mjs");        // 10 ribbon palettes
if (!skipHero) run("hero.mjs"); // hero.png + hero.svg

console.log("\nAll pixel assets generated. If you later run the cutout pipeline,");
console.log("re-run `node scripts/gen/hero.mjs` to refresh the hero from real flowers.");
