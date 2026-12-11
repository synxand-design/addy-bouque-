/* eslint-disable */
// Convert any .webp sheets in public/raw (and raw/containers) to .png so the
// cutout pipelines can read them, then remove the .webp original.
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const RAW = path.join(__dirname, "..", "public", "raw");

async function convert(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext !== ".webp") return;
  const out = file.replace(/\.webp$/i, ".png");
  await sharp(file).png().toFile(out);
  for (let i = 0; i < 3; i++) {
    try {
      fs.unlinkSync(file);
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  console.log(`✔ ${path.basename(out)}`);
}

(async () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
  for (const f of walk(RAW)) await convert(f);
})();
