/* eslint-disable */
/**
 * Cut out single full-frame assets (bouquet container layers, ribbons).
 *
 *   node scripts/cutout-single.js <input> <output> <targetW> <targetH>
 *
 * - flood-fills the near-white background from the image EDGES only
 * - trims to the content bounding box
 * - scales the content to FIT inside the target canvas (no distortion)
 *   and centres it on a fully transparent canvas of the exact target size
 */
const sharp = require("sharp");
const path = require("path");

const THRESH = 235;

async function cutoutSingle(input, output, targetW, targetH) {
  const img = sharp(input);
  const { width, height } = await img.metadata();
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const idx = (x, y) => (y * w + x) * 4;

  // 1 = near-white background pixel (edge-connected flood fill)
  const bg = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) {
    stack.push([x, 0], [x, h - 1]);
  }
  for (let y = 0; y < h; y++) {
    stack.push([0, y], [w - 1, y]);
  }
  while (stack.length) {
    const [x, y] = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const p = y * w + x;
    if (bg[p]) continue;
    const i = idx(x, y);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    if (min < THRESH) continue;
    bg[p] = 1;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }

  // content bounding box
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (bg[y * w + x]) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) throw new Error(`no content found in ${input}`);
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  // build trimmed RGBA
  const trimmed = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = idx(minX + x, minY + y);
      const di = (y * cw + x) * 4;
      trimmed[di] = data[si];
      trimmed[di + 1] = data[si + 1];
      trimmed[di + 2] = data[si + 2];
      trimmed[di + 3] = bg[(minY + y) * w + (minX + x)] ? 0 : data[si + 3];
    }
  }

  // scale to fit target canvas (or optional max box), anchor it
  const maxW = parseInt(process.argv[7] || targetW, 10);
  const maxH = parseInt(process.argv[8] || targetH, 10);
  const scale = Math.min(maxW / cw, maxH / ch);
  const outW = Math.max(1, Math.round(cw * scale));
  const outH = Math.max(1, Math.round(ch * scale));
  const resized = await sharp(trimmed, { raw: { width: cw, height: ch, channels: 4 } })
    .resize(outW, outH, { kernel: "nearest" })
    .png()
    .toBuffer();

  const anchor = process.argv[6] || "center";
  const left = Math.round((targetW - outW) / 2);
  const top = anchor === "bottom" ? targetH - outH : Math.round((targetH - outH) / 2);
  await sharp({
    create: { width: targetW, height: targetH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: resized, left, top }])
    .png()
    .toFile(output);

  console.log(`✔ ${path.basename(output)}  (${outW}x${outH} content on ${targetW}x${targetH}, ${anchor})`);
}

(async () => {
  const [input, output, tw, th, anchor] = process.argv.slice(2);
  if (!input || !output) {
    console.error("usage: node scripts/cutout-single.js <input> <output> <targetW> <targetH> [center|bottom]");
    process.exit(1);
  }
  await cutoutSingle(input, output, parseInt(tw || "750", 10), parseInt(th || "1000", 10), anchor);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
