#!/usr/bin/env node
/**
 * Fails the build if any asset referenced in src/lib/catalog.ts (or the hero image)
 * is missing from public/. Run automatically via the `prebuild` npm script.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src", "lib", "catalog.ts");
const PUBLIC = path.join(ROOT, "public");

const src = fs.readFileSync(SRC, "utf8");
const srcs = new Set([...src.matchAll(/\/assets\/[a-z0-9\-\/]+\.png/g)].map((m) => m[0]));

// assets built via the a() helper: a("flowers", "sunflower", ...)
for (const m of src.matchAll(/a\(\s*"([a-z]+)",\s*"([a-z0-9-]+)"/g)) {
  srcs.add(`/assets/${m[1]}/${m[2]}.png`);
}

// bouquet back layers are referenced implicitly via BOUQUET_STYLES.hasBack
const backs = [...src.matchAll(/id: "([a-z-]+)", name: "[^"]+", thumb:[^,]*, hasBack: true/g)].map((m) => `/assets/bouquets/${m[1]}-back.png`);
for (const b of backs) srcs.add(b);

const required = [...srcs];
required.push("/images/hero.png");

const missing = required.filter((p) => !fs.existsSync(path.join(PUBLIC, p)));

if (missing.length) {
  console.error(`\n✗ check-assets: ${missing.length} asset(s) missing from public/:\n`);
  for (const m of missing) console.error(`   ${m}`);
  console.error("\nAdd the files or regenerate them, then rebuild.\n");
  process.exit(1);
}
console.log(`✓ check-assets: all ${required.length} referenced assets exist in public/`);
