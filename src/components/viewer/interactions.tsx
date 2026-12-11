"use client";

import { ALL_ASSETS } from "@/lib/catalog";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface StageProps {
  onDone: () => void;
  accent: string;
  dark: boolean;
  flowerAssets: string[]; // asset ids used in the bouquet
  photos: string[];
  recipient?: string;
}

const Hint = ({ children, dark }: { children: React.ReactNode; dark: boolean }) => (
  <div className={`mt-6 rounded-full px-4 py-2 text-sm font-semibold anim-fade-in ${dark ? "bg-white/15 text-white" : "bg-white/80 text-[#3b2a35]"} backdrop-blur`} style={{ ["--delay" as string]: "0.6s" }}>
    {children}
  </div>
);

/* ---------------- Gift box: tap 3 times ---------------- */
export function GiftBox({ onDone, accent, dark }: StageProps) {
  const [taps, setTaps] = useState(0);
  const [shake, setShake] = useState(false);
  const opened = taps >= 3;
  useEffect(() => {
    if (opened) {
      const t = setTimeout(onDone, 1900);
      return () => clearTimeout(t);
    }
  }, [opened, onDone]);
  const tap = () => {
    if (opened) return;
    setTaps((t) => t + 1);
    setShake(true);
    setTimeout(() => setShake(false), 500);
    if (navigator.vibrate) navigator.vibrate(30);
  };
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={tap} className={`relative perspective ${shake ? "anim-shake" : "anim-wobble"}`} style={{ width: 220, height: 240 }} aria-label="Gift box">
        {/* glow burst */}
        {opened && <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full anim-ring" style={{ background: `radial-gradient(circle, ${accent}66, transparent 70%)` }} />}
        {/* lid */}
        <div className="absolute left-1/2 top-[52px] -translate-x-1/2" style={{ width: 236, height: 52, animation: opened ? "lidOpen 1s cubic-bezier(.22,1,.36,1) forwards" : undefined, zIndex: 3 }}>
          <div className="h-full w-full rounded-lg" style={{ background: `linear-gradient(180deg, ${accent}, ${accent}cc)`, boxShadow: "0 10px 20px -8px rgba(0,0,0,0.35)" }} />
          <div className="absolute left-1/2 top-0 h-full w-10 -translate-x-1/2 bg-[#ffe6a3]" style={{ boxShadow: "inset 0 0 8px rgba(0,0,0,0.08)" }} />
          {/* bow */}
          <div className="absolute left-1/2 -top-9 -translate-x-1/2">
            <div className="relative h-10 w-24">
              <div className="absolute left-0 top-1 h-8 w-11 rounded-[50%] border-4 border-[#ffd97a] bg-[#ffe6a3]" style={{ transform: "rotate(-20deg)" }} />
              <div className="absolute right-0 top-1 h-8 w-11 rounded-[50%] border-4 border-[#ffd97a] bg-[#ffe6a3]" style={{ transform: "rotate(20deg)" }} />
              <div className="absolute left-1/2 top-3 h-5 w-5 -translate-x-1/2 rounded-full bg-[#ffcf5a]" />
            </div>
          </div>
        </div>
        {/* box body */}
        <div className="absolute left-1/2 top-[96px] -translate-x-1/2 overflow-hidden rounded-b-xl" style={{ width: 210, height: 140, background: `linear-gradient(180deg, ${accent}dd, ${accent})`, boxShadow: "0 30px 40px -20px rgba(0,0,0,0.45)" }}>
          <div className="absolute left-1/2 top-0 h-full w-10 -translate-x-1/2 bg-[#ffe6a3]/95" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/15 via-transparent to-black/20" />
          {opened && (
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              {["🎉", "✨", "🎈", "💖", "🌸"].map((e, i) => (
                <span key={i} className="absolute text-2xl anim-float-up" style={{ left: `${15 + i * 17}%`, ["--dur" as string]: "2.4s", ["--delay" as string]: `${i * 0.15}s` }}>
                  {e}
                </span>
              ))}
            </div>
          )}
        </div>
        {!opened && (
          <div className="absolute inset-x-0 -bottom-2 flex justify-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full transition ${i < taps ? "bg-white" : "bg-white/40"}`} />
            ))}
          </div>
        )}
      </button>
      <Hint dark={dark}>{opened ? "Opening… 🎁" : `Tap ${3 - taps} ${3 - taps === 1 ? "time" : "times"} to open your surprise`}</Hint>
    </div>
  );
}

/* ---------------- Cake & candle: swipe to blow ---------------- */
export function Candle({ onDone, dark }: StageProps) {
  const [out, setOut] = useState(false);
  const [lit, setLit] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setLit(true), 500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (out) {
      const t = setTimeout(onDone, 2200);
      return () => clearTimeout(t);
    }
  }, [out, onDone]);
  const blow = () => {
    if (out) return;
    setOut(true);
    if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
  };
  return (
    <div
      className="flex select-none flex-col items-center touch-none"
      onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
      onPointerMove={(e) => {
        if (!start.current) return;
        if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 55) {
          start.current = null;
          blow();
        }
      }}
      onPointerUp={() => (start.current = null)}
    >
      <div className="relative anim-pop" style={{ width: 240, height: 280 }}>
        {/* candle glow */}
        <div className={`absolute left-1/2 top-2 h-40 w-40 -translate-x-1/2 rounded-full transition-opacity duration-700 ${lit && !out ? "opacity-100 anim-glow" : "opacity-0"}`} style={{ background: "radial-gradient(circle,#ffd98a80 0%,transparent 65%)" }} />
        {/* flame */}
        <div className="absolute left-1/2 top-[38px] -translate-x-1/2">
          {lit && !out && (
            <svg width="26" height="40" viewBox="0 0 18 24" className="anim-flame">
              <path d="M9 0 C14 8 16 12 9 24 C2 12 4 8 9 0Z" fill="#ffb347" />
              <path d="M9 8 C11 12 12 14 9 20 C6 14 7 12 9 8Z" fill="#fff1b8" />
            </svg>
          )}
          {out && (
            <div className="relative h-10 w-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 rounded-full bg-gray-300/70 anim-smoke" style={{ animationDelay: `${i * 0.25}s` }} />
              ))}
            </div>
          )}
        </div>
        {/* candle */}
        <div className="absolute left-1/2 top-[76px] h-16 w-5 -translate-x-1/2 rounded-sm" style={{ background: "repeating-linear-gradient(135deg,#fff 0 6px,#ffb3c6 6px 12px)" }} />
        {/* cake */}
        <div className="absolute left-1/2 top-[132px] -translate-x-1/2" style={{ width: 220 }}>
          <div className="h-8 w-full rounded-[50%] bg-[#fff0f4]" style={{ boxShadow: "inset 0 -6px 10px rgba(0,0,0,0.05)" }} />
          <div className="-mt-4 h-24 w-full rounded-b-[28px]" style={{ background: "linear-gradient(180deg,#f9c7d6 0%,#f5a9c0 45%,#8b5a3c 46%,#a86f4f 100%)" }}>
            <div className="flex justify-around pt-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-6 w-5 rounded-b-full bg-[#f9c7d6]" style={{ marginTop: i % 2 ? 4 : 0 }} />
              ))}
            </div>
          </div>
          <div className="mx-auto -mt-2 h-4 w-[240px] rounded-[50%] bg-white/80 shadow" />
        </div>
        {/* strawberries */}
        <div className="absolute left-[34px] top-[122px] text-xl">🍓</div>
        <div className="absolute right-[34px] top-[122px] text-xl">🍓</div>
      </div>
      <Hint dark={dark}>
        {out ? (
          "Your wish is on its way ✨"
        ) : (
          <span className="flex items-center gap-2">
            <span className="anim-swipe-hint inline-block">👉</span> Make a wish & swipe to blow the candle
          </span>
        )}
      </Hint>
    </div>
  );
}

/* ---------------- Envelope ---------------- */
export function Envelope({ onDone, accent, dark, recipient }: StageProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) {
      const t = setTimeout(onDone, 2300);
      return () => clearTimeout(t);
    }
  }, [open, onDone]);
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => setOpen(true)} className={`relative perspective ${open ? "" : "anim-wobble"}`} style={{ width: 280, height: 200 }} aria-label="Open envelope">
        {/* letter */}
        <div className="absolute left-4 right-4 top-3 rounded-md bg-[#fffaf3] p-4 shadow-md" style={{ height: 170, zIndex: 1, animation: open ? "letterOut 1.4s cubic-bezier(.22,1,.36,1) 0.6s forwards" : undefined }}>
          <div className="font-hand text-2xl text-[#b0506b]">{recipient ? `Dear ${recipient},` : "Dear you,"}</div>
          <div className="mt-2 space-y-2">
            {[90, 75, 85, 60].map((w, i) => (
              <div key={i} className="h-2 rounded bg-[#e8d9d0]" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
        {/* body */}
        <div className="absolute inset-x-0 bottom-0 overflow-hidden rounded-b-xl" style={{ height: 150, zIndex: 2 }}>
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, #fdece9, #f6d5cf)` }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(115deg, #fff3ef 0%, #fff3ef 48%, transparent 49%), linear-gradient(-115deg, #fbe4de 0%, #fbe4de 48%, transparent 49%)" }} />
        </div>
        {/* flap */}
        <div className="envelope-flap absolute inset-x-0 top-[50px]" style={{ height: 100, zIndex: open ? 0 : 3, animation: open ? "flapOpen 0.9s ease forwards" : undefined }}>
          <div className="h-full w-full" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: "linear-gradient(180deg,#f9dcd6,#f3c8c0)" }} />
          <div className="absolute left-1/2 top-[52px] grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full text-white shadow-lg" style={{ background: accent }}>
            ♥
          </div>
        </div>
      </button>
      <Hint dark={dark}>{open ? "Unfolding your letter…" : "Tap the envelope to open"}</Hint>
    </div>
  );
}

/* ---------------- Heart gift ---------------- */
export function HeartGift({ onDone, accent, dark }: StageProps) {
  const [burst, setBurst] = useState(false);
  useEffect(() => {
    if (burst) {
      const t = setTimeout(onDone, 1800);
      return () => clearTimeout(t);
    }
  }, [burst, onDone]);
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => setBurst(true)} className="relative" style={{ width: 220, height: 220 }} aria-label="Tap the heart">
        {burst &&
          Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="absolute left-1/2 top-1/2 text-2xl anim-float-up" style={{ ["--dur" as string]: "1.8s", ["--sway" as string]: `${(i - 7) * 26}px`, animationDelay: `${i * 0.05}s` }}>
              {i % 3 === 0 ? "💗" : i % 3 === 1 ? "🌸" : "💕"}
            </span>
          ))}
        <svg viewBox="0 0 24 24" className={`h-full w-full drop-shadow-2xl ${burst ? "anim-pop" : "anim-heart"}`}>
          <defs>
            <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff8fb1" />
              <stop offset="100%" stopColor={accent} />
            </linearGradient>
          </defs>
          <path d="M12 21s-7-4.5-9.5-9C.5 8 3 4 6.5 4c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3C21 4 23.5 8 21.5 12 19 16.5 12 21 12 21z" fill="url(#hg)" />
          <ellipse cx="8" cy="8" rx="2" ry="1.2" fill="#fff" opacity="0.5" transform="rotate(-30 8 8)" />
        </svg>
      </button>
      <Hint dark={dark}>{burst ? "Blooming for you…" : "Tap the heart ❤"}</Hint>
    </div>
  );
}

/* ---------------- Auto blooms (Mother's Day) ---------------- */
export function Blooms({ onDone, flowerAssets, dark }: StageProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 4200);
    return () => clearTimeout(t);
  }, [onDone]);
  const pool = flowerAssets.length ? flowerAssets : ["peony-pink", "rose-coral", "tulip-lavender", "cherry-blossom"];
  const pos = [
    [50, 45, 0.5],
    [22, 30, 0.34],
    [78, 30, 0.34],
    [25, 68, 0.3],
    [75, 68, 0.3],
    [50, 15, 0.26],
  ];
  return (
    <div className="relative" style={{ width: "min(80vw,340px)", height: "min(80vw,340px)" }}>
      <div className="absolute inset-0 rounded-full anim-glow" style={{ background: "radial-gradient(circle,#fff6 0%,transparent 60%)" }} />
      {pos.map(([x, y, s], i) => (
        <div key={i} className="absolute anim-bloom" style={{ left: `${x}%`, top: `${y}%`, width: `${s * 100}%`, transform: "translate(-50%,-50%)", ["--delay" as string]: `${0.3 + i * 0.5}s` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ALL_ASSETS[pool[i % pool.length]]?.src} alt="" className="w-full item-glow pixel-img" />
        </div>
      ))}
      <div className={`absolute inset-x-0 -bottom-14 text-center font-hand text-3xl anim-fade-in ${dark ? "text-white" : "text-[#b0506b]"}`} style={{ ["--delay" as string]: "2.4s" }}>
        with all my love…
      </div>
    </div>
  );
}

/* ---------------- Elegant card (Father's Day) ---------------- */
export function FoldCard({ onDone, accent, dark, recipient }: StageProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) {
      const t = setTimeout(onDone, 1900);
      return () => clearTimeout(t);
    }
  }, [open, onDone]);
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => setOpen(true)} className="perspective relative" style={{ width: 240, height: 320 }} aria-label="Open card">
        <div className="absolute inset-0 rounded-xl bg-[#fffaf1] p-6 text-left shadow-2xl">
          <div className="font-serif-display text-xl text-[#6b4a2b]">{recipient ? `For ${recipient}` : "For you"}</div>
          <div className="mt-3 space-y-2">
            {[80, 95, 70, 88, 60].map((w, i) => (
              <div key={i} className="h-1.5 rounded bg-[#e6d8c3]" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
        <div className="absolute inset-0 rounded-xl shadow-2xl" style={{ transformOrigin: "left center", transformStyle: "preserve-3d", transition: "transform 1.6s cubic-bezier(.22,1,.36,1)", transform: open ? "rotateY(-160deg)" : "rotateY(0deg)", background: `linear-gradient(160deg, ${accent} 0%, #2b1d14 100%)` }}>
          <div className="absolute inset-3 rounded-lg border border-[#e8c98a]/50" />
          <div className="absolute inset-0 grid place-items-center text-center text-[#f6dfae]">
            <div>
              <div className="text-4xl">🕰️</div>
              <div className="font-serif-display mt-2 text-lg tracking-[0.2em]">WITH LOVE</div>
            </div>
          </div>
        </div>
      </button>
      <Hint dark={dark}>{open ? "Opening…" : "Tap the card to open"}</Hint>
    </div>
  );
}

/* ---------------- Book (Teachers' Day) ---------------- */
export function Book({ onDone, dark, recipient }: StageProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) {
      const t = setTimeout(onDone, 2400);
      return () => clearTimeout(t);
    }
  }, [open, onDone]);
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => setOpen(true)} className="perspective relative" style={{ width: 260, height: 300 }} aria-label="Open book">
        {/* pages */}
        <div className="absolute inset-0 rounded-r-xl bg-[#fffdf7] shadow-2xl" style={{ backgroundImage: "repeating-linear-gradient(180deg, transparent 0 22px, #e9e2d3 22px 23px)" }}>
          <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent" style={{ width: 24 }} />
          <div className="p-7 pt-9 text-left">
            <div className="font-hand text-2xl text-[#2f6b5e]">{recipient ? `Dear ${recipient},` : "Dear Teacher,"}</div>
            <div className="font-hand mt-1 text-xl text-[#5f6a58]">Thank you for everything…</div>
          </div>
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="absolute inset-0 rounded-r-xl bg-[#fffdf7]" style={{ transformOrigin: "left center", transition: `transform 1.2s cubic-bezier(.22,1,.36,1) ${0.35 + i * 0.25}s`, transform: open ? "rotateY(-175deg)" : "rotateY(0deg)", boxShadow: "0 2px 4px rgba(0,0,0,0.08)" }} />
        ))}
        {/* cover */}
        <div className="absolute inset-0 rounded-r-xl" style={{ transformOrigin: "left center", transformStyle: "preserve-3d", transition: "transform 1.4s cubic-bezier(.22,1,.36,1)", transform: open ? "rotateY(-175deg)" : "rotateY(0deg)", background: "linear-gradient(160deg,#2f6b5e 0%,#1f4a40 100%)", boxShadow: "0 30px 40px -20px rgba(0,0,0,0.5)" }}>
          <div className="absolute inset-3 rounded-lg border-2 border-[#d9b45a]/70" />
          <div className="absolute inset-0 grid place-items-center text-center text-[#f3e3ad]">
            <div>
              <div className="text-4xl">📖</div>
              <div className="font-serif-display mt-2 text-base tracking-[0.15em]">WITH GRATITUDE</div>
            </div>
          </div>
        </div>
        <div className="absolute inset-y-0 left-0 w-4 rounded-l-md bg-[#1a3e36]" />
      </button>
      <Hint dark={dark}>{open ? "Turning the pages…" : "Tap the book to open"}</Hint>
    </div>
  );
}

/* ---------------- Polaroid stack (Friendship) ---------------- */
export function PolaroidStack({ onDone, photos, dark, accent }: StageProps) {
  const [fanned, setFanned] = useState(false);
  const cards = photos.length ? photos : [];
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => setFanned(true)} className="relative" style={{ width: 260, height: 300 }} aria-label="Shuffle memories">
        {(cards.length ? cards : [null, null, null]).map((p, i, arr) => {
          const n = arr.length;
          const rot = fanned ? (i - (n - 1) / 2) * 22 : (i - 1) * 4;
          const dx = fanned ? (i - (n - 1) / 2) * 70 : 0;
          const dy = fanned ? Math.abs(i - (n - 1) / 2) * 16 : i * 3;
          return (
            <div key={i} className="polaroid absolute left-1/2 top-4 w-44" style={{ transform: `translateX(calc(-50% + ${dx}px)) translateY(${dy}px) rotate(${rot}deg)`, transition: `transform 1.1s cubic-bezier(.22,1,.36,1) ${i * 0.08}s`, zIndex: i }}>
              {p ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p} alt="" className="aspect-square w-full object-cover" />
              ) : (
                <div className="grid aspect-square w-full place-items-center text-4xl" style={{ background: `linear-gradient(135deg, ${accent}55, #ffe3ee)` }}>
                  {["🌈", "🤝", "💛"][i]}
                </div>
              )}
              <div className="font-hand mt-1 text-center text-lg text-[#5f4a57]">{["us ✨", "memories", "forever"][i % 3]}</div>
            </div>
          );
        })}
      </button>
      {fanned ? (
        <button type="button" onClick={onDone} className="btn-primary mt-8 rounded-full px-6 py-3 text-sm font-bold anim-fade-up" style={{ ["--delay" as string]: "0.8s" }}>
          Continue →
        </button>
      ) : (
        <Hint dark={dark}>Tap to shuffle the memories</Hint>
      )}
    </div>
  );
}

/* ---------------- Candles to light (Anniversary) ---------------- */
export function CandleRow({ onDone, dark }: StageProps) {
  const [lit, setLit] = useState(0);
  const total = 3;
  useEffect(() => {
    if (lit >= total) {
      const t = setTimeout(onDone, 1800);
      return () => clearTimeout(t);
    }
  }, [lit, onDone]);
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => setLit((l) => Math.min(total, l + 1))} className="flex items-end gap-8" aria-label="Light candle">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className="relative flex flex-col items-center">
            <div className={`absolute -top-16 h-32 w-32 rounded-full transition-opacity duration-1000 ${i < lit ? "opacity-100 anim-glow" : "opacity-0"}`} style={{ background: "radial-gradient(circle,#ffd98a80 0%,transparent 65%)" }} />
            <div className={`transition-opacity duration-700 ${i < lit ? "opacity-100" : "opacity-0"}`}>
              <svg width="22" height="34" viewBox="0 0 18 24" className="anim-flame">
                <path d="M9 0 C14 8 16 12 9 24 C2 12 4 8 9 0Z" fill="#ffb347" />
                <path d="M9 8 C11 12 12 14 9 20 C6 14 7 12 9 8Z" fill="#fff1b8" />
              </svg>
            </div>
            <div className="h-1.5 w-0.5 bg-[#333]" />
            <div className="rounded-sm" style={{ width: 28, height: 90 + (i === 1 ? 40 : 0), background: "linear-gradient(90deg,#efe2cc,#fff8ea 50%,#dccbb0)" }} />
            <div className="h-3 w-12 rounded-[50%] bg-[#c9a24c]" />
          </div>
        ))}
      </button>
      <Hint dark={dark}>{lit >= total ? "Beautiful ✨" : `Tap to light the candles (${lit}/${total})`}</Hint>
    </div>
  );
}

/* ---------------- Bud that blooms ---------------- */
export function Bud({ onDone, flowerAssets, dark }: StageProps) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const a = setTimeout(() => setPhase(1), 600);
    const b = setTimeout(() => setPhase(2), 2000);
    const c = setTimeout(onDone, 3800);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
      clearTimeout(c);
    };
  }, [onDone]);
  const hero = ALL_ASSETS[flowerAssets[0] || "rose-coral"];
  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: 240, height: 300 }}>
        <div className="absolute left-1/2 top-[140px] h-40 w-1.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#6c9d5f] to-[#3e6b37] transition-all duration-1000" style={{ transform: `translateX(-50%) scaleY(${phase > 0 ? 1 : 0})`, transformOrigin: "bottom" }} />
        <div className="absolute left-1/2 top-[150px] transition-all duration-700" style={{ transform: `translate(-50%,0) scale(${phase > 0 ? 1 : 0})` }}>
          <svg width="90" height="60" viewBox="0 0 90 60">
            <path d="M45 30 C20 30 10 50 5 58 C30 58 45 45 45 30Z" fill="#6c9d5f" />
            <path d="M45 30 C70 30 80 50 85 58 C60 58 45 45 45 30Z" fill="#7fb06f" />
          </svg>
        </div>
        <div className="absolute left-1/2 top-[40px] transition-all duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)]" style={{ width: 200, transform: `translate(-50%,0) scale(${phase === 0 ? 0 : phase === 1 ? 0.28 : 1}) rotate(${phase === 2 ? 0 : -40}deg)`, filter: phase < 2 ? "saturate(0.6) brightness(0.85)" : "none" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hero.src} alt="" className="w-full item-glow pixel-img" />
        </div>
      </div>
      <Hint dark={dark}>{phase < 2 ? "Something is blooming…" : "🌸"}</Hint>
    </div>
  );
}

/* ---------------- Diyas to light (Diwali) ---------------- */
export function Diyas({ onDone, dark }: StageProps) {
  const total = 5;
  const [lit, setLit] = useState<boolean[]>(Array(total).fill(false));
  const count = lit.filter(Boolean).length;
  useEffect(() => {
    if (count === total) {
      const t = setTimeout(onDone, 2000);
      return () => clearTimeout(t);
    }
  }, [count, onDone]);
  const light = (i: number) => setLit((l) => l.map((v, j) => (j === i ? true : v)));
  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-wrap items-end justify-center gap-4 px-4">
        {lit.map((on, i) => (
          <button key={i} type="button" onClick={() => light(i)} className="relative flex flex-col items-center active:scale-95" style={{ marginTop: i % 2 ? 0 : 28 }} aria-label={`Light diya ${i + 1}`}>
            <div className={`absolute -top-10 h-28 w-28 rounded-full transition-opacity duration-1000 ${on ? "opacity-100 anim-glow" : "opacity-0"}`} style={{ background: "radial-gradient(circle,#ffc25a99 0%,transparent 65%)" }} />
            <div className={`relative transition-all duration-700 ${on ? "scale-100 opacity-100" : "scale-0 opacity-0"}`}>
              <svg width="20" height="30" viewBox="0 0 18 24" className="anim-flame">
                <path d="M9 0 C14 8 16 12 9 24 C2 12 4 8 9 0Z" fill="#ffb347" />
                <path d="M9 8 C11 12 12 14 9 20 C6 14 7 12 9 8Z" fill="#fff1b8" />
              </svg>
            </div>
            <svg width="76" viewBox="0 0 60 26" className="relative -mt-1 drop-shadow-lg">
              <path d="M2 4 Q30 0 58 4 Q52 24 30 25 Q8 24 2 4Z" fill="#a8461a" />
              <path d="M6 5 Q30 2 54 5 Q48 12 30 13 Q12 12 6 5Z" fill="#e07a2f" />
              <ellipse cx="30" cy="6" rx="10" ry="2" fill="#ffd166" opacity={on ? 0.9 : 0.3} />
            </svg>
            {!on && <span className="absolute -bottom-1 h-3 w-3 rounded-full bg-white/70 anim-ring" />}
          </button>
        ))}
      </div>
      <Hint dark={dark}>{count === total ? "Shubh Deepavali ✨" : `Tap each diya to light it (${count}/${total})`}</Hint>
    </div>
  );
}

/* ---------------- Apology wilted rose: tap 3 times to revive ---------------- */
const ROSE_STAGE_TEXT = [
  "I hurt you… tap to give this rose a second chance (0/3)",
  "A little warmth… (1/3)",
  "Starting to heal… (2/3)",
  "Even what was hurt can bloom again 🌹",
];

export function ApologyRose({ onDone, accent, dark, recipient }: StageProps) {
  const [taps, setTaps] = useState(0);
  const [dropKey, setDropKey] = useState(0);
  const revived = taps >= 3;

  useEffect(() => {
    if (!revived) return;
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, [revived, onDone]);

  const nurture = () => {
    if (revived) return;
    setTaps((n) => Math.min(3, n + 1));
    setDropKey((k) => k + 1);
    if (navigator.vibrate) navigator.vibrate(taps === 2 ? [20, 35, 25] : 25);
  };

  const bendDeg = [38, 22, 8, 0][taps];
  const bloomScale = [0.84, 0.92, 1.0, 1.12][taps];
  const grayscale = [0.65, 0.35, 0.12, 0][taps];
  const brightness = [0.78, 0.88, 0.96, 1.04][taps];

  return (
    <div className="flex select-none flex-col items-center">
      <button
        type="button"
        onClick={nurture}
        disabled={revived}
        className={`relative flex flex-col items-center justify-center ${revived ? "cursor-default" : "cursor-pointer active:scale-95"}`}
        style={{ width: 260, height: 300 }}
        aria-label={revived ? "Revived rose" : `Revive the wilted rose (${taps}/3)`}
      >
        {/* Warm healing halo behind the rose */}
        <div
          className={`pointer-events-none absolute inset-4 rounded-full transition-all duration-1000 ${revived ? "opacity-100 anim-glow" : "opacity-35"}`}
          style={{
            background: `radial-gradient(circle, ${revived ? "#ffb3c6" : accent}66 0%, transparent 68%)`,
          }}
        />

        {/* Falling warm light droplet on every tap */}
        {dropKey > 0 && (
          <div key={dropKey} className="pointer-events-none absolute left-1/2 top-8 z-20 -translate-x-1/2 anim-droplet">
            <svg width="24" height="32" viewBox="0 0 24 32">
              <path d="M12 2 C12 2 22 14 22 21 A10 10 0 1 1 2 21 C2 14 12 2 12 2 Z" fill="#ffe6a3" opacity="0.95" />
              <ellipse cx="9" cy="19" rx="2.2" ry="4" fill="#ffffff" opacity="0.7" transform="rotate(-15 9 19)" />
            </svg>
          </div>
        )}

        {/* Expanding water/warmth ripple on tap */}
        {dropKey > 0 && (
          <div
            key={`ring-${dropKey}`}
            className="pointer-events-none absolute left-1/2 top-[115px] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#ffe6a3]/75 anim-ring"
          />
        )}

        {/* Rose SVG with animated bend, color revival, and fallen petals */}
        <svg viewBox="0 0 220 260" className="relative z-10 h-full w-full overflow-visible drop-shadow-xl">
          <defs>
            <linearGradient id="roseStem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#65a365" />
              <stop offset="100%" stopColor="#355e3b" />
            </linearGradient>
            <linearGradient id="roseHead" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff8fab" />
              <stop offset="100%" stopColor={accent} />
            </linearGradient>
          </defs>

          {/* Soft ground shadow */}
          <ellipse cx="110" cy="236" rx="54" ry="8" fill="rgba(0,0,0,0.22)" />

          {/* Lower upright base stem */}
          <path d="M110 232 Q108 185 110 148" stroke="url(#roseStem)" strokeWidth="6" strokeLinecap="round" fill="none" />

          {/* Leaves */}
          <path d="M108 192 C82 184 68 194 64 206 C84 208 98 202 108 192 Z" fill="#528a58" />
          <path d="M111 174 C136 164 152 172 158 184 C138 188 122 182 111 174 Z" fill="#639e67" />

          {/* Upper stem + rose head that straightens & blooms on each tap */}
          <g
            style={{
              transformOrigin: "110px 148px",
              transform: `rotate(${bendDeg}deg) scale(${bloomScale})`,
              filter: `grayscale(${grayscale}) brightness(${brightness})`,
              transition: "transform 0.85s cubic-bezier(0.22, 1, 0.36, 1), filter 0.85s ease",
            }}
          >
            <path d="M110 150 Q108 118 110 88" stroke="url(#roseStem)" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            {/* Sepals */}
            <path d="M110 96 C96 102 88 98 84 90 C96 90 104 92 110 96 Z" fill="#4f8554" />
            <path d="M110 96 C124 102 132 98 136 90 C124 90 116 92 110 96 Z" fill="#639e67" />
            {/* Outer & inner rose petals */}
            <path d="M110 96 C80 94 74 62 94 46 C100 42 106 44 110 48 C114 44 120 42 126 46 C146 62 140 94 110 96 Z" fill="url(#roseHead)" />
            <path d="M90 66 C92 50 108 42 118 52 C128 60 124 80 110 84 C96 84 88 76 90 66 Z" fill="#ff7597" opacity="0.9" />
            <path d="M100 64 C102 55 112 52 118 58 C122 64 116 74 108 74 C101 74 98 69 100 64 Z" fill="#ffb3c6" opacity="0.92" />
            <path d="M106 62 C108 58 113 58 114 62 C114 66 107 67 106 62 Z" fill="#ffe5ec" />
          </g>

          {/* Fallen petals that lift & fade back as the rose heals */}
          {[
            { cx: 74, cy: 232, r: -18, minTap: 1 },
            { cx: 146, cy: 230, r: 22, minTap: 2 },
            { cx: 124, cy: 238, r: 8, minTap: 3 },
          ].map((p, i) => {
            const lifted = taps >= p.minTap;
            return (
              <ellipse
                key={i}
                cx={p.cx}
                cy={p.cy}
                rx="10"
                ry="5"
                fill="#c96f89"
                style={{
                  transformOrigin: `${p.cx}px ${p.cy}px`,
                  transform: lifted ? `translateY(-44px) rotate(${p.r}deg) scale(0.4)` : `rotate(${p.r}deg)`,
                  opacity: lifted ? 0 : 0.85,
                  transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.7s ease",
                }}
              />
            );
          })}
        </svg>

        {/* Celebration sparkles & peace dove when fully revived */}
        {revived && (
          <>
            <div className="pointer-events-none absolute top-4 text-center font-hand text-2xl text-[#fff3e6] drop-shadow anim-fade-up">
              {recipient ? `For you, ${recipient} 🕊️` : "From the heart 🕊️"}
            </div>
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="pointer-events-none absolute text-xl anim-float-up"
                style={{
                  left: `${12 + i * 7}%`,
                  bottom: "16%",
                  ["--dur" as string]: "2s",
                  ["--sway" as string]: `${(i - 6) * 18}px`,
                  ["--delay" as string]: `${i * 0.06}s`,
                }}
              >
                {i % 3 === 0 ? "🌹" : i % 3 === 1 ? "✨" : "🤍"}
              </span>
            ))}
          </>
        )}
      </button>

      {/* 3-step progress dots */}
      <div className="mt-1 flex items-center gap-2">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              taps >= n ? "w-6 bg-[#ffe6a3] shadow-[0_0_8px_#ffe6a3]" : "w-2.5 bg-white/40"
            }`}
          />
        ))}
      </div>

      <Hint dark={dark}>{ROSE_STAGE_TEXT[taps]}</Hint>
    </div>
  );
}

/* ---------------- Full-screen Heart & Sad reaction overlays ---------------- */
const SCREEN_HEARTS = [
  { left: 8, top: 82, size: 28, delay: 0, dur: 1.8, r: -14, e: "💗" },
  { left: 16, top: 68, size: 36, delay: 0.12, dur: 2.0, r: 10, e: "💖" },
  { left: 24, top: 88, size: 26, delay: 0.05, dur: 1.7, r: -8, e: "💕" },
  { left: 32, top: 55, size: 40, delay: 0.18, dur: 2.1, r: 14, e: "💗" },
  { left: 42, top: 78, size: 32, delay: 0.08, dur: 1.9, r: -10, e: "🤍" },
  { left: 50, top: 62, size: 46, delay: 0.02, dur: 2.0, r: 4, e: "💖" },
  { left: 58, top: 84, size: 30, delay: 0.15, dur: 1.8, r: 16, e: "💕" },
  { left: 66, top: 52, size: 38, delay: 0.1, dur: 2.1, r: -12, e: "💗" },
  { left: 74, top: 76, size: 34, delay: 0.22, dur: 1.9, r: 8, e: "💖" },
  { left: 82, top: 64, size: 28, delay: 0.06, dur: 1.8, r: -16, e: "🤍" },
  { left: 90, top: 80, size: 32, delay: 0.14, dur: 2.0, r: 12, e: "💗" },
  { left: 12, top: 38, size: 30, delay: 0.2, dur: 1.9, r: 12, e: "💕" },
  { left: 28, top: 32, size: 34, delay: 0.09, dur: 2.0, r: -10, e: "💖" },
  { left: 46, top: 36, size: 38, delay: 0.16, dur: 1.8, r: 6, e: "💗" },
  { left: 64, top: 30, size: 32, delay: 0.11, dur: 2.1, r: -14, e: "💕" },
  { left: 80, top: 35, size: 36, delay: 0.24, dur: 1.9, r: 10, e: "💖" },
  { left: 20, top: 20, size: 24, delay: 0.28, dur: 1.7, r: -6, e: "✨" },
  { left: 54, top: 22, size: 26, delay: 0.22, dur: 1.8, r: 8, e: "✨" },
  { left: 86, top: 24, size: 24, delay: 0.19, dur: 1.7, r: -10, e: "✨" },
];

const SCREEN_TEARS = [
  { left: 10, delay: 0, dur: 1.7, e: "💧" },
  { left: 18, delay: 0.25, dur: 2.0, e: "💧" },
  { left: 27, delay: 0.1, dur: 1.8, e: "💔" },
  { left: 36, delay: 0.35, dur: 1.9, e: "💧" },
  { left: 46, delay: 0.05, dur: 2.1, e: "🥺" },
  { left: 55, delay: 0.2, dur: 1.7, e: "💧" },
  { left: 64, delay: 0.4, dur: 2.0, e: "💧" },
  { left: 73, delay: 0.15, dur: 1.8, e: "💔" },
  { left: 82, delay: 0.3, dur: 1.9, e: "💧" },
  { left: 90, delay: 0.08, dur: 2.0, e: "💧" },
];

function HeartScreenOverlay({ burstKey }: { burstKey: number }) {
  return (
    <div key={burstKey} className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 anim-fade-in"
        style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,143,177,0.34), transparent 72%)" }}
      />
      <div className="absolute left-1/2 top-1/2 anim-heart-wave">
        <svg width="160" height="160" viewBox="0 0 24 24">
          <path
            d="M12 21s-7-4.5-9.5-9C.5 8 3 4 6.5 4c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3C21 4 23.5 8 21.5 12 19 16.5 12 21 12 21z"
            fill="#ff8fb1"
            opacity="0.55"
          />
        </svg>
      </div>
      {SCREEN_HEARTS.map((h, i) => (
        <span
          key={i}
          className="absolute anim-heart-burst"
          style={{
            left: `${h.left}%`,
            top: `${h.top}%`,
            fontSize: h.size,
            ["--delay" as string]: `${h.delay}s`,
            ["--dur" as string]: `${h.dur}s`,
            ["--r" as string]: `${h.r}deg`,
          }}
        >
          {h.e}
        </span>
      ))}
    </div>
  );
}

function SadScreenOverlay({ sadKey }: { sadKey: number }) {
  return (
    <div key={sadKey} className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 anim-fade-in"
        style={{ background: "radial-gradient(circle at 50% 45%, rgba(30,41,59,0.38), rgba(15,23,42,0.45))" }}
      />
      {SCREEN_TEARS.map((t, i) => (
        <span
          key={i}
          className="absolute top-0 text-2xl anim-tear-fall"
          style={{
            left: `${t.left}%`,
            ["--delay" as string]: `${t.delay}s`,
            ["--dur" as string]: `${t.dur}s`,
          }}
        >
          {t.e}
        </span>
      ))}
    </div>
  );
}

/* ---------------- Apology stitched broken heart: 4 taps to mend ---------------- */
const HEART_STITCHES = [
  { y: 80, a: "M 106 72 L 152 88", b: "M 152 74 L 106 88", label: "First stitch… holding onto hope" },
  { y: 108, a: "M 108 100 L 150 116", b: "M 150 102 L 108 116", label: "Second stitch… mending every word" },
  { y: 136, a: "M 110 128 L 148 144", b: "M 148 130 L 110 144", label: "Third stitch… almost whole again" },
  { y: 164, a: "M 114 156 L 144 172", b: "M 144 158 L 114 172", label: "Healed with every stitch 🤍" },
];

export function HealHeart({
  accent,
  dark,
  sender,
  recipient,
  onReplay,
}: {
  accent: string;
  dark: boolean;
  sender?: string;
  recipient?: string;
  onReplay: () => void;
}) {
  const [taps, setTaps] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [qStep, setQStep] = useState<"q1" | "q2" | "done">("q1");
  const [q1Answer, setQ1Answer] = useState<"yes" | "no" | null>(null);
  const [q2Answer, setQ2Answer] = useState<"yes" | "no" | null>(null);
  const [overlay, setOverlay] = useState<{ kind: "heart" | "sad"; key: number } | null>(null);

  const senderName = sender?.trim() || "me";
  const healed = taps >= 4;
  // Pull the two halves progressively closer on each tap
  const shifts = [
    { x: 16, y: 3, rot: 6 },
    { x: 11, y: 2, rot: 4 },
    { x: 6, y: 1, rot: 2 },
    { x: 2.5, y: 0, rot: 0.8 },
    { x: 0, y: 0, rot: 0 },
  ];
  const s = shifts[Math.min(4, taps)];

  useEffect(() => {
    if (!healed) return;
    const t = setTimeout(() => setShowQuestion(true), 1050);
    return () => clearTimeout(t);
  }, [healed]);

  useEffect(() => {
    if (!overlay) return;
    const t = setTimeout(() => setOverlay(null), 2200);
    return () => clearTimeout(t);
  }, [overlay]);

  const triggerReaction = (kind: "heart" | "sad") => {
    setOverlay({ kind, key: Date.now() });
    if (navigator.vibrate) {
      navigator.vibrate(kind === "heart" ? [20, 30, 40] : [45, 25]);
    }
  };

  const stitchTap = () => {
    if (healed) return;
    setTaps((n) => Math.min(4, n + 1));
    setPulseKey((k) => k + 1);
    if (navigator.vibrate) navigator.vibrate(taps === 3 ? [25, 35, 35] : 25);
  };

  const answerQ1 = (choice: "yes" | "no") => {
    setQ1Answer(choice);
    triggerReaction(choice === "yes" ? "heart" : "sad");
    setTimeout(() => setQStep("q2"), 900);
  };

  const answerQ2 = (choice: "yes" | "no") => {
    setQ2Answer(choice);
    triggerReaction(choice === "yes" ? "heart" : "sad");
    setTimeout(() => setQStep("done"), 650);
  };

  const resetAndReplay = () => {
    setTaps(0);
    setShowQuestion(false);
    setQStep("q1");
    setQ1Answer(null);
    setQ2Answer(null);
    setOverlay(null);
    onReplay();
  };

  const isSadMoment = overlay?.kind === "sad" || (qStep === "done" && q2Answer === "no");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-5 pb-16 pt-14">
      {overlay?.kind === "heart" && <HeartScreenOverlay burstKey={overlay.key} />}
      {overlay?.kind === "sad" && <SadScreenOverlay sadKey={overlay.key} />}

      <button
        type="button"
        onClick={stitchTap}
        disabled={healed}
        className={`relative select-none transition-transform duration-300 ${
          healed ? "cursor-default" : "cursor-pointer active:scale-95"
        } ${isSadMoment ? "anim-shake" : ""}`}
        style={{ width: 260, height: 230 }}
        aria-label={healed ? "Healed heart" : `Stitch broken heart (${taps}/4)`}
      >
        {/* Warm aura behind heart */}
        <div
          className={`pointer-events-none absolute inset-0 rounded-full transition-all duration-1000 ${healed ? "opacity-100 anim-glow" : "opacity-35"}`}
          style={{
            background: `radial-gradient(circle, ${isSadMoment ? "#64748b" : q2Answer === "yes" ? "#ff9ec4" : accent}88 0%, transparent 68%)`,
          }}
        />

        {/* Subtle sparkle float when healed */}
        {healed && !isSadMoment &&
          Array.from({ length: q2Answer === "yes" ? 16 : 8 }).map((_, i) => (
            <span
              key={`${qStep}-${i}`}
              className="pointer-events-none absolute left-1/2 top-1/2 text-xl anim-float-up"
              style={{
                ["--dur" as string]: "2.2s",
                ["--sway" as string]: `${(i - 6) * 24}px`,
                animationDelay: `${i * 0.06}s`,
              }}
            >
              {i % 3 === 0 ? "🤍" : i % 3 === 1 ? "💗" : "✨"}
            </span>
          ))}

        <svg viewBox="0 0 260 230" className={`h-full w-full overflow-visible drop-shadow-2xl ${healed && !isSadMoment ? "anim-heart" : ""}`}>
          <defs>
            <linearGradient id="healHeartLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isSadMoment ? "#94a3b8" : healed ? "#ff8fb1" : "#d97a96"} />
              <stop offset="100%" stopColor={isSadMoment ? "#475569" : healed ? accent : "#7b3950"} />
            </linearGradient>
            <linearGradient id="healHeartRight" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isSadMoment ? "#8b9bb0" : healed ? "#ffa8c5" : "#c76885"} />
              <stop offset="100%" stopColor={isSadMoment ? "#334155" : healed ? accent : "#6c2e44"} />
            </linearGradient>
            <linearGradient id="goldSeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff4c4" />
              <stop offset="50%" stopColor="#ffd166" />
              <stop offset="100%" stopColor="#ffe8a3" />
            </linearGradient>
          </defs>

          {/* Left broken half */}
          <g
            style={{
              transformOrigin: "130px 140px",
              transform: `translate(${-s.x}px, ${-s.y}px) rotate(${-s.rot}deg)`,
              transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <path
              d="M 130 62 C 118 32, 72 22, 46 48 C 20 74, 24 120, 60 154 C 86 178, 114 196, 130 206 L 123 176 L 137 152 L 122 128 L 138 104 L 121 82 Z"
              fill="url(#healHeartLeft)"
            />
            <ellipse cx="76" cy="70" rx="14" ry="8" fill="#fff" opacity={healed ? 0.42 : 0.22} transform="rotate(-28 76 70)" />
          </g>

          {/* Right broken half */}
          <g
            style={{
              transformOrigin: "130px 140px",
              transform: `translate(${s.x}px, ${s.y}px) rotate(${s.rot}deg)`,
              transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <path
              d="M 130 62 L 121 82 L 138 104 L 122 128 L 137 152 L 123 176 L 130 206 C 146 196, 174 178, 200 154 C 236 120, 240 74, 214 48 C 188 22, 142 32, 130 62 Z"
              fill="url(#healHeartRight)"
            />
          </g>

          {/* Golden kintsugi glow along the sealed crack when fully mended */}
          {healed && (
            <path
              d="M 130 62 L 121 82 L 138 104 L 122 128 L 137 152 L 123 176 L 130 206"
              fill="none"
              stroke="url(#goldSeam)"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="anim-seam-flash"
            />
          )}

          {/* Animated thread stitches (1 per tap, 4 total) */}
          {HEART_STITCHES.slice(0, taps).map((st, idx) => (
            <g key={idx}>
              <circle cx={108 + idx * 2} cy={st.y - 6} r="2.2" fill="#ffe6a3" opacity="0.9" />
              <circle cx={150 - idx * 2} cy={st.y + 6} r="2.2" fill="#ffe6a3" opacity="0.9" />
              <path
                d={st.a}
                fill="none"
                stroke="#fff3cc"
                strokeWidth="3.2"
                strokeLinecap="round"
                className="anim-stitch"
                style={{ ["--len" as string]: "60" }}
              />
              <path
                d={st.b}
                fill="none"
                stroke="#ffd166"
                strokeWidth="3.2"
                strokeLinecap="round"
                className="anim-stitch"
                style={{ ["--len" as string]: "60", animationDelay: "0.18s" }}
              />
            </g>
          ))}

          {/* Animated sewing needle on the latest tap */}
          {taps > 0 && (
            <g key={`needle-${pulseKey}`} transform={`translate(130, ${HEART_STITCHES[taps - 1].y})`}>
              <g className="anim-needle">
                <path d="M 14 -14 Q 26 -24 38 -16" fill="none" stroke="#ffe8a3" strokeWidth="1.8" strokeDasharray="3 2" />
                <line x1="-16" y1="12" x2="14" y2="-14" stroke="#f8fafc" strokeWidth="3.4" strokeLinecap="round" />
                <line x1="-16" y1="12" x2="14" y2="-14" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
                <ellipse cx="11" cy="-11" rx="2.2" ry="1" fill="#475569" transform="rotate(-40 11 -11)" />
              </g>
            </g>
          )}
        </svg>
      </button>

      {/* 4-step stitch indicator dots */}
      {!showQuestion && (
        <div className="mt-2 flex flex-col items-center">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  taps >= n ? "w-6 bg-[#ffd166] shadow-[0_0_8px_#ffd166]" : "w-2.5 bg-white/40"
                }`}
              />
            ))}
          </div>
          <Hint dark={dark}>
            {taps === 0
              ? "Tap the broken heart to stitch it (0/4)"
              : `${HEART_STITCHES[taps - 1].label} (${taps}/4)`}
          </Hint>
        </div>
      )}

      {/* Question 1 -> Question 2 -> Final Card once all 4 stitches are complete */}
      {showQuestion && (
        <div className="mt-4 w-full anim-fade-up" key={qStep}>
          {qStep === "q1" && (
            <div className="rounded-[2rem] bg-white/95 p-6 text-center text-[#3b2a35] shadow-[0_30px_60px_-20px_rgba(40,15,30,0.45)] backdrop-blur">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Question 1 of 2</div>
              <h2 className="font-serif-display mt-2 text-2xl font-semibold leading-snug sm:text-3xl">
                Have you forgiven {senderName}?
              </h2>
              <p className="mt-1.5 text-xs text-[#6d5563]">
                {recipient ? `${recipient}, please answer from your heart` : "Please answer from your heart"}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => answerQ1("yes")}
                  className="btn-primary rounded-2xl py-3.5 text-base font-bold transition active:scale-95"
                >
                  Yes ♥
                </button>
                <button
                  type="button"
                  onClick={() => answerQ1("no")}
                  className="rounded-2xl bg-[#f7eef2] py-3.5 text-base font-bold text-[#5f4a57] ring-1 ring-pink-200/70 transition hover:bg-pink-50 active:scale-95"
                >
                  No
                </button>
              </div>
            </div>
          )}

          {qStep === "q2" && (
            <div className="anim-pop rounded-[2rem] bg-white/95 p-6 text-center text-[#3b2a35] shadow-[0_30px_60px_-20px_rgba(40,15,30,0.45)] backdrop-blur">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Question 2 of 2</div>
              <h2 className="font-serif-display mt-2 text-2xl font-semibold leading-snug sm:text-3xl">
                Do you love {senderName} the most in the world?
              </h2>
              <p className="mt-1.5 text-xs text-[#6d5563]">One last honest question…</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => answerQ2("yes")}
                  className="btn-primary rounded-2xl py-3.5 text-base font-bold transition active:scale-95"
                >
                  Yes ♥
                </button>
                <button
                  type="button"
                  onClick={() => answerQ2("no")}
                  className="rounded-2xl bg-[#f7eef2] py-3.5 text-base font-bold text-[#5f4a57] ring-1 ring-pink-200/70 transition hover:bg-pink-50 active:scale-95"
                >
                  No
                </button>
              </div>
            </div>
          )}

          {qStep === "done" && q2Answer === "yes" && (
            <div className="anim-pop rounded-[2rem] bg-white/95 p-6 text-center text-[#3b2a35] shadow-[0_30px_60px_-20px_rgba(40,15,30,0.45)] backdrop-blur">
              <div className="text-3xl">💖</div>
              <h2 className="font-serif-display mt-2 text-2xl font-semibold">
                {q1Answer === "yes" ? `Thank you for forgiving ${senderName}!` : `${senderName} will wait patiently for you`}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5f4a57]">
                {q1Answer === "yes"
                  ? "You mean the whole world — thank you for stitching this heart back together."
                  : `Even if you need a little time, knowing how much you love ${senderName} means everything.`}
              </p>
              {sender && <div className="font-hand mt-3 text-2xl text-[var(--accent)]">— always yours, {sender} ♥</div>}
            </div>
          )}

          {qStep === "done" && q2Answer === "no" && (
            <div className="anim-pop rounded-[2rem] bg-white/95 p-6 text-center text-[#3b2a35] shadow-[0_30px_60px_-20px_rgba(40,15,30,0.45)] backdrop-blur">
              <div className="text-3xl">🥺</div>
              <h2 className="font-serif-display mt-2 text-2xl font-semibold">That hurts a little…</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5f4a57]">
                Take all the time you need. {senderName === "me" ? "I'm" : `${senderName} is`} truly sorry and will keep trying to earn your smile back.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQ1Answer("yes");
                  setQ2Answer("yes");
                  triggerReaction("heart");
                }}
                className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#fae6ed] px-4 py-2 text-xs font-bold text-[var(--accent)] transition active:scale-95"
              >
                Actually, yes ♥
              </button>
            </div>
          )}

          {qStep === "done" && (
            <div className="mt-5 flex flex-col items-center gap-2 anim-fade-up" style={{ ["--delay" as string]: "0.4s" }}>
              <button
                type="button"
                onClick={resetAndReplay}
                className={`rounded-full px-6 py-3 text-sm font-bold backdrop-blur ${dark ? "bg-white/15 text-white" : "bg-white/80 text-[#3b2a35]"}`}
              >
                ↻ Replay the apology
              </button>
              <Link href="/" className="btn-primary rounded-full px-6 py-3 text-sm font-bold">
                Create your own 🕊️
              </Link>
              <div className={`mt-2 text-[11px] ${dark ? "text-white/60" : "text-[#8a6f80]"}`}>Made with Bloomly</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
