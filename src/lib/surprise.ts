import { ALL_ASSETS, BOUQUET_STYLES, GREENERY } from "./catalog";
import type { OccasionDef } from "./occasions";
import type { BouquetStyleId, PlacedItem, RibbonId } from "./types";

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

let counter = 0;
export const uid = () => `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Builds a layered bouquet around the chosen container.
 *
 * The key to making the flowers look like they sit *inside* the pot is that all
 * blooms are anchored by their flower head and their stems are aimed at the
 * container mouth. The container's front artwork is drawn over the stems, so
 * the lower blooms get gently clipped by the rim — the same way a real bouquet
 * disappears into a vase.
 */
export function generateSurprise(occasion: OccasionDef): {
  items: PlacedItem[];
  background: string;
  bouquetStyle: BouquetStyleId;
  ribbon: RibbonId;
} {
  const items: PlacedItem[] = [];
  let z = 1;
  const bouquetStyle = pick(occasion.bouquetPool);
  const style = BOUQUET_STYLES[bouquetStyle] ?? BOUQUET_STYLES["paper-wrap"];
  const mouth = style.mouth;

  // Half-width of the bloom cluster; slightly narrower than the rim so the
  // outer blooms still have room to overhang the edge.
  const spread = mouth.rx * 0.82;

  const pool = shuffle(occasion.flowerPool.filter((f) => ALL_ASSETS[f]?.kind === "flower"));
  if (pool.length === 0) pool.push("peony-pink");
  let poolIndex = 0;
  const nextFlower = () => ALL_ASSETS[pool[poolIndex++ % pool.length]];

  /** Place a bloom so its centre lands on (bx, by) and its stem points at the mouth. */
  const bloom = (bx: number, by: number, size: number, extraTurn = 0) => {
    const asset = nextFlower();
    const aspect = asset.aspect ?? 1;
    const [bloomTop, bloomBottom] = asset.bloom ?? [0, 0.55];
    const itemHeight = size * aspect * 75; // % of canvas height (canvas is 3:4)
    const bloomMid = (bloomTop + bloomBottom) / 2;
    const y = by - (bloomMid - 0.5) * itemHeight;

    // Aim the stem (bottom of the artwork) at the bundle point in the mouth.
    const towardMouth = (-Math.atan2(mouth.cx - bx, mouth.cy - by) * 180) / Math.PI;
    const rotation = clamp(towardMouth, -34, 34) + extraTurn;

    items.push({
      id: uid(),
      asset: asset.id,
      kind: "flower",
      x: clamp(bx, 7, 93),
      y: clamp(y, 4, 96),
      scale: size,
      rotation,
      z: z++,
    });
  };

  /* ------------------------------- greenery -------------------------------- */
  // A fan of sprigs behind the blooms, stems running down into the container.
  const greens = shuffle(GREENERY).slice(0, 6);
  const fan = mouth.rx * 1.02;
  [
    { x: -1.12, dy: 8.5, turn: -30 },
    { x: -0.68, dy: 11, turn: -18 },
    { x: -0.24, dy: 12.5, turn: -7 },
    { x: 0.24, dy: 12.5, turn: 7 },
    { x: 0.68, dy: 11, turn: 18 },
    { x: 1.12, dy: 8.5, turn: 30 },
  ].forEach((pos, i) => {
    const g = greens[i % greens.length];
    items.push({
      id: uid(),
      asset: g.id,
      kind: "greenery",
      x: clamp(mouth.cx + pos.x * fan, 5, 95),
      y: mouth.cy - pos.dy + rand(-0.8, 0.8),
      scale: g.base * rand(0.72, 0.88),
      rotation: pos.turn + rand(-6, 6),
      z: z++,
      flip: pos.x > 0,
    });
  });

  /* -------------------------------- flowers -------------------------------- */
  // Three overlapping tiers, back to front. The front tier is the largest and
  // sits lowest, so the rim slices through it and sells the depth.
  const rows: { count: number; lift: number; width: number; size: [number, number] }[] = [
    { count: 3, lift: 13.5, width: 0.55, size: [0.155, 0.175] }, // back
    { count: 5, lift: 9, width: 1, size: [0.17, 0.195] }, // middle
    { count: 4, lift: 3.6, width: 0.82, size: [0.19, 0.215] }, // front
  ];
  rows.forEach((row) => {
    for (let i = 0; i < row.count; i++) {
      const t = row.count === 1 ? 0 : -1 + (2 * i) / (row.count - 1);
      const bx = mouth.cx + t * spread * row.width + rand(-1.2, 1.2);
      const by = mouth.cy - row.lift + rand(-0.8, 0.8);
      bloom(bx, by, rand(row.size[0], row.size[1]), rand(-5, 5));
    }
  });

  // Hero bloom, front and centre.
  const heroSize = rand(0.215, 0.24);
  bloom(mouth.cx + rand(-1.2, 1.2), mouth.cy - 6.4, heroSize, rand(-4, 4));

  // Soft fillers at the shoulders.
  const filler = pick(["babys-breath", "cherry-blossom", "lavender-sprig", "forget-me-not"]);
  const fillerAsset = ALL_ASSETS[filler];
  if (fillerAsset) {
    [-1, 1].forEach((side) => {
      items.push({
        id: uid(),
        asset: fillerAsset.id,
        kind: fillerAsset.kind,
        x: clamp(mouth.cx + side * (spread + 3.5) + rand(-0.8, 0.8), 6, 94),
        y: mouth.cy - 5.5 + rand(-0.8, 0.8),
        scale: fillerAsset.base * rand(0.5, 0.58),
        rotation: side * 26 + rand(-5, 5),
        z: z++,
        flip: side > 0,
      });
    });
  }

  /* -------------------------------- stickers ------------------------------- */
  const stickers = shuffle(occasion.stickerPool).slice(0, Math.random() > 0.5 ? 2 : 1);
  stickers.forEach((sid, i) => {
    const asset = ALL_ASSETS[sid];
    if (!asset) return;
    const side = i === 0 ? -1 : 1;
    items.push({
      id: uid(),
      asset: asset.id,
      kind: "sticker",
      x: clamp(mouth.cx + side * (mouth.rx + 13), 9, 91),
      y: i === 0 ? mouth.cy + 3 : mouth.cy - mouth.ry - 16,
      scale: Math.min(0.16, asset.base * 0.6),
      rotation: side * 10,
      z: z++,
    });
  });

  return {
    items,
    background: pick(occasion.backgrounds).id,
    bouquetStyle,
    ribbon: pick(occasion.ribbonPool),
  };
}
