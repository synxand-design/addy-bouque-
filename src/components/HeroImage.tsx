"use client";

import { useState } from "react";

/** Hero image with an SVG fallback so a broken asset never shows a broken-image icon. */
export default function HeroImage() {
  const [src, setSrc] = useState("/images/hero.png");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="A digital bouquet with polaroids and a love letter"
      className="pixel-img aspect-square w-full rounded-[2rem] object-cover shadow-[0_30px_60px_-20px_rgba(190,60,110,0.45)] ring-4 ring-white"
      onError={() => {
        if (!src.endsWith("/images/hero.svg")) setSrc("/images/hero.svg");
      }}
    />
  );
}
