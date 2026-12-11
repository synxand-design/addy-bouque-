export type OccasionId =
  | "bouquet"
  | "love-letter"
  | "apology"
  | "birthday"
  | "valentine"
  | "mothers-day"
  | "fathers-day"
  | "teachers-day"
  | "friendship"
  | "anniversary"
  | "thank-you"
  | "surprise"
  | "diwali";

export type ItemKind = "flower" | "greenery" | "sticker";

/** The 10 bouquet container types. */
export type BouquetStyleId =
  | "paper-wrap"
  | "blush-wrap"
  | "terracotta-pot"
  | "white-pot"
  | "glass-vase"
  | "woven-basket"
  | "mason-jar"
  | "watering-can"
  | "teacup"
  | "gift-box";

/** The 10 ribbon palettes. */
export type RibbonId =
  | "pink-satin"
  | "classic-red"
  | "gold"
  | "cream"
  | "dusty-blue"
  | "sage"
  | "burgundy"
  | "lilac"
  | "peach"
  | "mint";

export interface PlacedItem {
  id: string;
  asset: string; // catalog asset id
  kind: ItemKind;
  x: number; // center x, percentage of canvas width (0-100)
  y: number; // center y, percentage of canvas height (0-100)
  scale: number; // width as fraction of canvas width (e.g. 0.3)
  rotation: number; // degrees
  z: number;
  flip?: boolean;
}

export interface CreationData {
  occasion: OccasionId;
  title: string;
  recipient: string;
  sender: string;
  message: string;
  background: string;
  /** @deprecated legacy field — kept for old saved creations. Use bouquetStyle. */
  wrap?: string;
  bouquetStyle: BouquetStyleId;
  ribbon: RibbonId;
  items: PlacedItem[];
  photos: string[]; // data URLs (max 3)
  music: string | null; // data URL
  musicName?: string | null;
}

export interface SavedCreation extends CreationData {
  id: string;
  createdAt: string;
}
