import type { BouquetStyleId, ItemKind, RibbonId } from "./types";

export type StickerGroup = "animals" | "love" | "decor";

export interface Asset {
  id: string;
  name: string;
  kind: ItemKind;
  group: "flower" | "greenery" | StickerGroup;
  src: string;
  base: number; // default width as fraction of canvas width
  /** image height ÷ width — lets the arranger tuck stems into a container */
  aspect?: number;
  /** where the bloom sits within the artwork (0 = top, 1 = bottom) */
  bloom?: [number, number];
  tags?: string[];
}

const a = (
  folder: "flowers" | "greenery" | "stickers",
  id: string,
  name: string,
  kind: ItemKind,
  group: Asset["group"],
  base = 0.3,
  tags: string[] = [],
  shape?: { aspect: number; bloom?: [number, number] },
): Asset => ({ id, name, kind, group, src: `/assets/${folder}/${id}.png`, base, tags, ...shape });

/* ------------------------------ Flowers (10) ------------------------------ */
export const FLOWERS: Asset[] = [
  a("flowers", "cherry-blossom", "Cherry Blossom", "flower", "flower", 0.3, ["soft", "pink", "spring"], { aspect: 1, bloom: [0, 0.63] }),
  a("flowers", "crocus-blue", "Blue Crocus", "flower", "flower", 0.3, ["blue", "spring"], { aspect: 1, bloom: [0, 0.52] }),
  a("flowers", "tulip-lavender", "Lavender Tulip", "flower", "flower", 0.26, ["purple", "spring"], { aspect: 2.88, bloom: [0, 0.31] }),
  a("flowers", "daisy-yellow", "Sunny Daisy", "flower", "flower", 0.3, ["yellow", "cheerful"], { aspect: 2.15, bloom: [0, 0.46] }),
  a("flowers", "rose-coral", "Coral Rose", "flower", "flower", 0.3, ["coral", "romantic"], { aspect: 1.81, bloom: [0, 0.39] }),
  a("flowers", "lily-of-the-valley", "Lily of the Valley", "flower", "flower", 0.28, ["white", "delicate"], { aspect: 1.47, bloom: [0, 0.46] }),
  a("flowers", "sunflower", "Sunflower", "flower", "flower", 0.32, ["yellow", "sunny"], { aspect: 1.53, bloom: [0, 0.46] }),
  a("flowers", "lavender-sprig", "Lavender Sprig", "flower", "flower", 0.26, ["purple", "filler"], { aspect: 1, bloom: [0, 0.43] }),
  a("flowers", "peony-pink", "Pink Peony", "flower", "flower", 0.34, ["pink", "lush"], { aspect: 1, bloom: [0, 0.63] }),
  a("flowers", "forget-me-not", "Forget-me-not", "flower", "flower", 0.3, ["blue", "tiny"], { aspect: 1.64, bloom: [0, 0.47] }),
];

/* ------------------------------ Greenery (10) ----------------------------- */
export const GREENERY: Asset[] = [
  a("greenery", "pixel-eucalyptus", "Pixel Eucalyptus", "greenery", "greenery", 0.2),
  a("greenery", "pixel-fern", "Pixel Fern", "greenery", "greenery", 0.24),
  a("greenery", "leaf-sprig", "Leaf Sprig", "greenery", "greenery", 0.22),
  a("greenery", "babys-breath", "Baby's Breath", "greenery", "greenery", 0.26),
  a("greenery", "olive-branch", "Olive Branch", "greenery", "greenery", 0.2),
  a("greenery", "ivy-vine", "Ivy Vine", "greenery", "greenery", 0.22),
  a("greenery", "clover-leaves", "Clover Leaves", "greenery", "greenery", 0.2),
  a("greenery", "pampas-tuft", "Pampas Tuft", "greenery", "greenery", 0.2),
  a("greenery", "ruscus-sprig", "Ruscus Sprig", "greenery", "greenery", 0.22),
  a("greenery", "monstera-leaf", "Monstera Leaf", "greenery", "greenery", 0.26),
];

/* ------------------------------ Stickers (10) ----------------------------- */
export const STICKERS: Asset[] = [
  // animals
  a("stickers", "bunny-tulip", "Bunny with Tulip", "sticker", "animals", 0.24),
  a("stickers", "teddy-heart", "Teddy with Heart", "sticker", "animals", 0.26),
  a("stickers", "kitten-peek", "Peeking Kitten", "sticker", "animals", 0.24),
  // love
  a("stickers", "love-letter", "Love Letter", "sticker", "love", 0.22),
  a("stickers", "golden-rings", "Golden Rings", "sticker", "love", 0.18),
  a("stickers", "red-lips", "Red Lips", "sticker", "love", 0.2),
  // decor
  a("stickers", "gift-box", "Gift Box", "sticker", "decor", 0.22),
  a("stickers", "cherries", "Cherry Pair", "sticker", "decor", 0.2),
  a("stickers", "bubble-tea", "Bubble Tea", "sticker", "decor", 0.22),
  a("stickers", "butterfly", "Blue Butterfly", "sticker", "decor", 0.18),
];

export const ALL_ASSETS: Record<string, Asset> = Object.fromEntries(
  [...FLOWERS, ...GREENERY, ...STICKERS].map((x) => [x.id, x]),
);

export const STICKER_GROUPS: { id: StickerGroup; label: string }[] = [
  { id: "animals", label: "🐰 Cute animals" },
  { id: "love", label: "💌 Love & romance" },
  { id: "decor", label: "🎀 Decor & treats" },
];

/* --------------------------- Bouquet styles (10) -------------------------- */
export interface BouquetStyle {
  id: BouquetStyleId;
  name: string;
  /** front-layer image; used as the picker thumbnail */
  thumb: string;
  /** whether /assets/bouquets/<id>-back.png exists (rendered behind the flowers) */
  hasBack: boolean;
  /**
   * The container opening (percent of canvas). Flower stems are tucked behind
   * this line so the bouquet reads as sitting *inside* the pot/vase.
   */
  mouth: { cx: number; cy: number; rx: number; ry: number };
  /** where the ribbon PNG is anchored on the front layer; null hides the ribbon */
  ribbonAnchor: { x: number; y: number; width: number } | null;
}

export const BOUQUET_STYLE_LIST: BouquetStyle[] = [
  { id: "paper-wrap", name: "Kraft Wrap", thumb: "/assets/bouquets/paper-wrap-front.png", hasBack: true, mouth: { cx: 50, cy: 55, rx: 19, ry: 5 }, ribbonAnchor: { x: 50, y: 71, width: 26 } },
  { id: "blush-wrap", name: "Blush Wrap", thumb: "/assets/bouquets/blush-wrap-front.png", hasBack: true, mouth: { cx: 50, cy: 50, rx: 19, ry: 5 }, ribbonAnchor: { x: 50, y: 71, width: 26 } },
  { id: "terracotta-pot", name: "Terracotta Pot", thumb: "/assets/bouquets/terracotta-pot-front.png", hasBack: false, mouth: { cx: 50, cy: 52.5, rx: 24, ry: 5.5 }, ribbonAnchor: { x: 50, y: 63, width: 24 } },
  { id: "white-pot", name: "White Heart Pot", thumb: "/assets/bouquets/white-pot-front.png", hasBack: false, mouth: { cx: 50, cy: 53, rx: 25, ry: 5.5 }, ribbonAnchor: { x: 50, y: 63, width: 24 } },
  { id: "glass-vase", name: "Glass Vase", thumb: "/assets/bouquets/glass-vase-front.png", hasBack: false, mouth: { cx: 50, cy: 49.5, rx: 13, ry: 3.5 }, ribbonAnchor: { x: 50, y: 66, width: 22 } },
  { id: "woven-basket", name: "Woven Basket", thumb: "/assets/bouquets/woven-basket-front.png", hasBack: false, mouth: { cx: 50, cy: 56, rx: 17, ry: 4 }, ribbonAnchor: { x: 50, y: 66, width: 26 } },
  { id: "mason-jar", name: "Mason Jar", thumb: "/assets/bouquets/mason-jar-front.png", hasBack: false, mouth: { cx: 50, cy: 52, rx: 15, ry: 4 }, ribbonAnchor: { x: 50, y: 66, width: 20 } },
  { id: "watering-can", name: "Watering Can", thumb: "/assets/bouquets/watering-can-front.png", hasBack: false, mouth: { cx: 39, cy: 61, rx: 15, ry: 4 }, ribbonAnchor: { x: 50, y: 66, width: 22 } },
  { id: "teacup", name: "Tea Cup", thumb: "/assets/bouquets/teacup-front.png", hasBack: false, mouth: { cx: 49, cy: 58.5, rx: 23, ry: 4.5 }, ribbonAnchor: null }, // ribbon hidden: too tiny a canvas for a bow on the rim
  { id: "gift-box", name: "Gift Box", thumb: "/assets/bouquets/gift-box-front.png", hasBack: true, mouth: { cx: 50, cy: 59, rx: 24, ry: 5 }, ribbonAnchor: { x: 50, y: 68, width: 28 } },
];

export const BOUQUET_STYLES: Record<BouquetStyleId, BouquetStyle> = Object.fromEntries(
  BOUQUET_STYLE_LIST.map((s) => [s.id, s]),
) as Record<BouquetStyleId, BouquetStyle>;

export const BOUQUET_STYLE_IDS = BOUQUET_STYLE_LIST.map((s) => s.id);
export const DEFAULT_BOUQUET_STYLE: BouquetStyleId = "paper-wrap";

/* ------------------------------ Ribbons (10) ------------------------------ */
export interface RibbonOption {
  id: RibbonId;
  name: string;
  src: string;
  color: string;
  dark: string;
}

export const RIBBON_OPTIONS: RibbonOption[] = [
  { id: "pink-satin", name: "Pink Satin", src: "/assets/ribbons/pink-satin.png", color: "#f48fb1", dark: "#d86a95" },
  { id: "classic-red", name: "Classic Red", src: "/assets/ribbons/classic-red.png", color: "#d7263d", dark: "#a4162a" },
  { id: "gold", name: "Gold", src: "/assets/ribbons/gold.png", color: "#e6c26a", dark: "#bf9a3c" },
  { id: "cream", name: "Cream", src: "/assets/ribbons/cream.png", color: "#f6efe2", dark: "#d9ccb3" },
  { id: "dusty-blue", name: "Dusty Blue", src: "/assets/ribbons/dusty-blue.png", color: "#8fb2dc", dark: "#6b90bd" },
  { id: "sage", name: "Sage", src: "/assets/ribbons/sage.png", color: "#9fbf9a", dark: "#7c9f78" },
  { id: "burgundy", name: "Burgundy", src: "/assets/ribbons/burgundy.png", color: "#7b1e3a", dark: "#54122a" },
  { id: "lilac", name: "Lilac", src: "/assets/ribbons/lilac.png", color: "#c3a6e6", dark: "#a184cc" },
  { id: "peach", name: "Peach", src: "/assets/ribbons/peach.png", color: "#ffb894", dark: "#e08e63" },
  { id: "mint", name: "Mint", src: "/assets/ribbons/mint.png", color: "#9fdcb8", dark: "#6fb48d" },
];

export const RIBBON_IDS = RIBBON_OPTIONS.map((r) => r.id);
export const DEFAULT_RIBBON: RibbonId = "pink-satin";
