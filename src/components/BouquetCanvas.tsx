"use client";

import { ALL_ASSETS, BOUQUET_STYLES, DEFAULT_BOUQUET_STYLE, DEFAULT_RIBBON, RIBBON_OPTIONS } from "@/lib/catalog";
import type { BouquetStyleId, PlacedItem, RibbonId } from "@/lib/types";
import { CSSProperties, useCallback, useEffect, useId, useRef, useState } from "react";

interface ContainerDepthSpec {
  /** Front lip & lower body clip path (objectBoundingBox 0..1) drawn OVER flower stems. */
  frontLip: string;
  /** Allowed area for flowers & greenery (full canvas above lip + interior of pot below lip). */
  inside: string;
  /** Transparent glass containers show stems inside the body. */
  glass?: boolean;
  /** Optional thin crisp front rim clip for glass containers. */
  glassRim?: string;
}

const CONTAINER_DEPTH: Record<BouquetStyleId, ContainerDepthSpec> = {
  "paper-wrap": {
    frontLip: "M 0,0.605 L 0.24,0.605 L 0.5,0.595 L 0.76,0.595 L 1,0.595 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.595 L 0.76,0.595 L 0.50,0.97 L 0.24,0.605 L 0,0.605 Z",
  },
  "blush-wrap": {
    frontLip: "M 0,0.50 L 0.27,0.50 Q 0.50,0.565 0.73,0.50 L 1,0.50 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.50 L 0.73,0.50 L 0.50,0.97 L 0.27,0.50 L 0,0.50 Z",
  },
  "terracotta-pot": {
    frontLip: "M 0,0.535 L 0.22,0.535 Q 0.50,0.558 0.78,0.535 L 1,0.535 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.535 L 0.78,0.535 L 0.80,0.72 L 0.70,0.94 L 0.30,0.94 L 0.20,0.72 L 0.22,0.535 L 0,0.535 Z",
  },
  "white-pot": {
    frontLip: "M 0,0.54 L 0.21,0.54 Q 0.50,0.568 0.79,0.54 L 1,0.54 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.54 L 0.79,0.54 L 0.78,0.74 L 0.68,0.95 L 0.32,0.95 L 0.22,0.74 L 0.21,0.54 L 0,0.54 Z",
  },
  "glass-vase": {
    frontLip: "M 0,0.505 L 0.40,0.505 Q 0.50,0.518 0.60,0.505 L 1,0.505 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.505 L 0.58,0.505 L 0.55,0.58 L 0.65,0.68 L 0.65,0.84 L 0.59,0.96 L 0.41,0.96 L 0.35,0.84 L 0.35,0.68 L 0.45,0.58 L 0.42,0.505 L 0,0.505 Z",
    glass: true,
    glassRim: "M 0.39,0.50 L 0.61,0.50 L 0.61,0.535 L 0.39,0.535 Z",
  },
  "woven-basket": {
    frontLip: "M 0,0.575 L 1,0.575 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.575 L 0.65,0.575 L 0.74,0.70 L 0.74,0.85 L 0.63,0.96 L 0.37,0.96 L 0.26,0.85 L 0.26,0.70 L 0.35,0.575 L 0,0.575 Z",
  },
  "mason-jar": {
    frontLip: "M 0,0.535 L 0.35,0.535 Q 0.50,0.55 0.65,0.535 L 1,0.535 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.535 L 0.64,0.535 L 0.66,0.65 L 0.66,0.92 L 0.60,0.97 L 0.40,0.97 L 0.34,0.92 L 0.34,0.65 L 0.36,0.535 L 0,0.535 Z",
    glass: true,
    glassRim: "M 0.34,0.53 L 0.66,0.53 L 0.66,0.575 L 0.34,0.575 Z",
  },
  "watering-can": {
    frontLip: "M 0,0.635 L 0.26,0.635 Q 0.42,0.655 0.62,0.635 L 1,0.635 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.635 L 0.61,0.635 L 0.67,0.96 L 0.23,0.96 L 0.27,0.635 L 0,0.635 Z",
  },
  teacup: {
    frontLip: "M 0,0.61 L 0.23,0.61 Q 0.49,0.642 0.74,0.61 L 1,0.61 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.61 L 0.73,0.61 L 0.70,0.82 L 0.59,0.91 L 0.38,0.91 L 0.27,0.82 L 0.24,0.61 L 0,0.61 Z",
  },
  "gift-box": {
    frontLip: "M 0,0.648 L 1,0.648 L 1,1 L 0,1 Z",
    inside: "M 0,0 L 1,0 L 1,0.648 L 0.73,0.648 L 0.73,0.96 L 0.27,0.96 L 0.27,0.648 L 0,0.648 Z",
  },
};

interface Props {
  items: PlacedItem[];
  bouquetStyle?: BouquetStyleId;
  ribbon?: RibbonId;
  interactive?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onChange?: (item: PlacedItem) => void;
  onDelete?: (id: string) => void;
  animate?: boolean; // staggered bloom (viewer)
  baseDelay?: number;
  showWrap?: boolean;
  className?: string;
}

type Gesture =
  | { type: "drag"; id: string; startX: number; startY: number; itemX: number; itemY: number }
  | { type: "drag"; id: string; startX: number; startY: number; itemX: number; itemY: number }
  | { type: "rotate"; id: string; cx: number; cy: number; startAngle: number; itemRot: number }
  | { type: "resize"; id: string; cx: number; cy: number; startDist: number; itemScale: number }
  | { type: "pinch"; id: string; startDist: number; startAngle: number; itemScale: number; itemRot: number; itemX: number; itemY: number; startCx: number; startCy: number };

export default function BouquetCanvas({
  items,
  bouquetStyle = DEFAULT_BOUQUET_STYLE,
  ribbon = DEFAULT_RIBBON,
  interactive = false,
  selectedId = null,
  onSelect,
  onChange,
  onDelete,
  animate = false,
  baseDelay = 0,
  showWrap = true,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<Gesture | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const [, force] = useState(0);

  const getRect = () => ref.current?.getBoundingClientRect() || ({ left: 0, top: 0, width: 1, height: 1 } as DOMRect);
  const centerOf = (item: PlacedItem) => {
    const r = getRect();
    return { cx: r.left + (item.x / 100) * r.width, cy: r.top + (item.y / 100) * r.height };
  };

  const onPointerDown = (e: React.PointerEvent, item: PlacedItem, handle?: "rotate" | "resize") => {
    if (!interactive) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    onSelect?.(item.id);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const { cx, cy } = centerOf(item);
    if (handle === "rotate") {
      gesture.current = { type: "rotate", id: item.id, cx, cy, startAngle: Math.atan2(e.clientY - cy, e.clientX - cx), itemRot: item.rotation };
    } else if (handle === "resize") {
      gesture.current = { type: "resize", id: item.id, cx, cy, startDist: Math.hypot(e.clientX - cx, e.clientY - cy), itemScale: item.scale };
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = {
        type: "pinch",
        id: item.id,
        startDist: Math.hypot(b.x - a.x, b.y - a.y),
        startAngle: Math.atan2(b.y - a.y, b.x - a.x),
        itemScale: item.scale,
        itemRot: item.rotation,
        itemX: item.x,
        itemY: item.y,
        startCx: (a.x + b.x) / 2,
        startCy: (a.y + b.y) / 2,
      };
    } else {
      gesture.current = { type: "drag", id: item.id, startX: e.clientX, startY: e.clientY, itemX: item.x, itemY: item.y };
    }
  };

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || !pointers.current.has(e.pointerId)) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const item = itemsRef.current.find((i) => i.id === g.id);
      if (!item) return;
      const rect = getRect();
      e.preventDefault();
      if (g.type === "drag") {
        const nx = g.itemX + ((e.clientX - g.startX) / rect.width) * 100;
        const ny = g.itemY + ((e.clientY - g.startY) / rect.height) * 100;
        // keep items inside the visible canvas so they never get lost off-screen
        onChange?.({ ...item, x: Math.max(4, Math.min(96, nx)), y: Math.max(4, Math.min(96, ny)) });
      } else if (g.type === "rotate") {
        const ang = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
        onChange?.({ ...item, rotation: g.itemRot + ((ang - g.startAngle) * 180) / Math.PI });
      } else if (g.type === "resize") {
        const d = Math.hypot(e.clientX - g.cx, e.clientY - g.cy);
        onChange?.({ ...item, scale: Math.max(0.06, Math.min(1.2, g.itemScale * (d / Math.max(1, g.startDist)))) });
      } else if (g.type === "pinch" && pointers.current.size >= 2) {
        const [a, b] = [...pointers.current.values()];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const cx = (a.x + b.x) / 2;
        const cy = (a.y + b.y) / 2;
        onChange?.({
          ...item,
          scale: Math.max(0.06, Math.min(1.2, g.itemScale * (dist / Math.max(1, g.startDist)))),
          rotation: g.itemRot + ((ang - g.startAngle) * 180) / Math.PI,
          x: Math.max(4, Math.min(96, g.itemX + ((cx - g.startCx) / rect.width) * 100)),
          y: Math.max(4, Math.min(96, g.itemY + ((cy - g.startCy) / rect.height) * 100)),
        });
      }
    },
    [onChange],
  );

  const onPointerUp = useCallback((e: PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) gesture.current = null;
    else if (gesture.current?.type === "pinch") {
      // fall back to drag with remaining pointer
      const [p] = [...pointers.current.values()];
      const item = itemsRef.current.find((i) => i.id === gesture.current!.id);
      if (item) gesture.current = { type: "drag", id: item.id, startX: p.x, startY: p.y, itemX: item.x, itemY: item.y };
    }
    force((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!interactive) return;
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [interactive, onPointerMove, onPointerUp]);

  const style = BOUQUET_STYLES[bouquetStyle] ?? BOUQUET_STYLES[DEFAULT_BOUQUET_STYLE];
  const depth = CONTAINER_DEPTH[style.id] ?? CONTAINER_DEPTH[DEFAULT_BOUQUET_STYLE];
  const uid = useId().replace(/:/g, "");
  const frontClipId = `front-lip-${uid}`;
  const insideClipId = `inside-pot-${uid}`;
  const glassRimClipId = `glass-rim-${uid}`;
  const ribbonSrc = RIBBON_OPTIONS.find((r) => r.id === ribbon)?.src ?? RIBBON_OPTIONS[0].src;
  const ribbonAnchor = style.ribbonAnchor;

  const sorted = [...items].sort((a, b) => a.z - b.z);
  const bouquetItems = sorted.filter((i) => i.kind !== "sticker");
  const stickerItems = sorted.filter((i) => i.kind === "sticker");
  const flowersFirst = animate ? [...sorted].sort((a, b) => (a.kind === "greenery" ? -1 : 0) - (b.kind === "greenery" ? -1 : 0)) : sorted;
  const delayOf = (id: string) => baseDelay + 0.4 + flowersFirst.findIndex((i) => i.id === id) * 0.16;
  const selectedItem = interactive && selectedId ? sorted.find((i) => i.id === selectedId) || null : null;

  const renderItem = (item: PlacedItem, zIndex: number) => {
    const asset = ALL_ASSETS[item.asset];
    if (!asset) return null;
    const selected = interactive && selectedId === item.id;
    const itemStyle: CSSProperties = {
      left: `${item.x}%`,
      top: `${item.y}%`,
      width: `${item.scale * 100}%`,
      transform: `translate(-50%,-50%) rotate(${item.rotation}deg)`,
      zIndex,
    };
    return (
      <div
        key={item.id}
        className={`absolute ${interactive ? "cursor-grab active:cursor-grabbing" : ""}`}
        style={itemStyle}
        onPointerDown={(e) => onPointerDown(e, item)}
      >
        <div
          className={`${animate ? "anim-bloom" : ""} ${selected ? "selection-ring" : ""}`}
          style={{ ["--delay" as string]: `${delayOf(item.id)}s` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset.src}
            alt={asset.name}
            draggable={false}
            className={`block h-auto w-full pointer-events-none pixel-img ${item.kind === "sticker" ? "sticker-glow" : "item-glow"}`}
            style={{ transform: item.flip ? "scaleX(-1)" : undefined }}
          />
        </div>
      </div>
    );
  };

  return (
    <div
      ref={ref}
      className={`relative w-full select-none ${interactive ? "touch-none" : ""} ${className}`}
      style={{ aspectRatio: "3 / 4" }}
      onPointerDown={(e) => {
        if (!interactive) return;
        const g = gesture.current;
        // A second finger anywhere on the canvas joins the current gesture as a pinch.
        if (g && g.type === "drag" && pointers.current.size === 1) {
          const item = itemsRef.current.find((i) => i.id === g.id);
          if (!item) return;
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const [a, b] = [...pointers.current.values()];
          gesture.current = {
            type: "pinch",
            id: item.id,
            startDist: Math.hypot(b.x - a.x, b.y - a.y),
            startAngle: Math.atan2(b.y - a.y, b.x - a.x),
            itemScale: item.scale,
            itemRot: item.rotation,
            itemX: item.x,
            itemY: item.y,
            startCx: (a.x + b.x) / 2,
            startCy: (a.y + b.y) / 2,
          };
          return;
        }
        if (pointers.current.size === 0) onSelect?.(null);
      }}
    >
      {/* 3D container clipping paths: separates back rim/interior from front lip */}
      {showWrap && (
        <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden>
          <defs>
            <clipPath id={frontClipId} clipPathUnits="objectBoundingBox">
              <path d={depth.frontLip} />
            </clipPath>
            <clipPath id={insideClipId} clipPathUnits="objectBoundingBox">
              <path d={depth.inside} />
            </clipPath>
            {depth.glassRim && (
              <clipPath id={glassRimClipId} clipPathUnits="objectBoundingBox">
                <path d={depth.glassRim} />
              </clipPath>
            )}
          </defs>
        </svg>
      )}

      {/* container back layer + back rim/interior — behind greenery & flowers */}
      {showWrap && style.hasBack && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/assets/bouquets/${style.id}-back.png`} alt="" aria-hidden draggable={false} className="pixel-img pointer-events-none absolute inset-0 h-full w-full object-fill" style={{ zIndex: 4 }} />
      )}
      {showWrap && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={style.thumb}
          alt=""
          aria-hidden
          draggable={false}
          className="pixel-img pointer-events-none absolute inset-0 h-full w-full object-fill"
          style={{ zIndex: 5, opacity: depth.glass ? 0.65 : 1 }}
        />
      )}

      {/* flowers & greenery layer — sits *inside* the container between back rim and front lip */}
      <div
        className="absolute inset-0"
        style={{
          zIndex: 10,
          clipPath: showWrap ? `url(#${insideClipId})` : undefined,
        }}
      >
        {bouquetItems.map((item) => renderItem(item, 10 + item.z))}
      </div>

      {/* container front lip & body — over the lower stems so flowers sit inside in 3D */}
      {showWrap && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={style.thumb}
          alt=""
          aria-hidden
          draggable={false}
          className="pixel-img pointer-events-none absolute inset-0 h-full w-full object-fill"
          style={{
            zIndex: 500,
            clipPath: `url(#${frontClipId})`,
            opacity: depth.glass ? 0.45 : 1,
          }}
        />
      )}
      {showWrap && depth.glass && depth.glassRim && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={style.thumb}
          alt=""
          aria-hidden
          draggable={false}
          className="pixel-img pointer-events-none absolute inset-0 h-full w-full object-fill"
          style={{
            zIndex: 505,
            clipPath: `url(#${glassRimClipId})`,
            opacity: 0.92,
          }}
        />
      )}

      {/* ribbon bow at the style's anchor point */}
      {showWrap && ribbonAnchor && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ribbonSrc}
          alt=""
          aria-hidden
          draggable={false}
          className="pixel-img ribbon-glow pointer-events-none absolute"
          style={{ zIndex: 550, left: `${ribbonAnchor.x}%`, top: `${ribbonAnchor.y}%`, width: `${ribbonAnchor.width}%`, transform: "translate(-50%,-50%)" }}
        />
      )}

      {/* stickers sit on the outside of the bouquet */}
      {stickerItems.map((item) => renderItem(item, 600 + item.z))}

      {/* selection handles float above the container so they stay easy to grab */}
      {selectedItem && ALL_ASSETS[selectedItem.asset] && (
        <div
          className="pointer-events-none absolute"
          style={{
            left: `${selectedItem.x}%`,
            top: `${selectedItem.y}%`,
            width: `${selectedItem.scale * 100}%`,
            aspectRatio: `${1 / (ALL_ASSETS[selectedItem.asset].aspect ?? 1)}`,
            transform: `translate(-50%,-50%) rotate(${selectedItem.rotation}deg)`,
            zIndex: 650,
          }}
        >
          <div className="selection-ring pointer-events-none h-full w-full" />
          <button
            type="button"
            className="handle pointer-events-auto"
            style={{ left: -17, top: -17 }}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onDelete?.(selectedItem.id);
            }}
            aria-label="Delete"
          >
            ✕
          </button>
          <button
            type="button"
            className="handle pointer-events-auto"
            style={{ right: -17, top: -17 }}
            onPointerDown={(e) => onPointerDown(e, selectedItem, "rotate")}
            aria-label="Rotate"
          >
            ↻
          </button>
          <button
            type="button"
            className="handle pointer-events-auto"
            style={{ right: -17, bottom: -17 }}
            onPointerDown={(e) => onPointerDown(e, selectedItem, "resize")}
            aria-label="Resize"
          >
            ⤡
          </button>
        </div>
      )}
    </div>
  );
}
