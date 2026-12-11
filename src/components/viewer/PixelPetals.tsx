"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Lightweight Three.js effect for the viewer's opening animation.
 * A few dozen floating pixel petals, hearts and sparkles as THREE.Sprites
 * with NearestFilter textures — no 3D models, no builder impact.
 */
export default function PixelPetals({ accent = "#e2588a", dark = false }: { accent?: string; dark?: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mount = mountRef.current;
    if (!mount) return;

    const isMobile = window.innerWidth < 640;
    const COUNT = isMobile ? 16 : 40;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0.4, 6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power", depth: false });
    } catch {
      return; // WebGL unavailable — render nothing
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;";
    mount.appendChild(renderer.domElement);

    /* ---------- pixel textures ---------- */
    const makeTexture = (draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture => {
      const c = document.createElement("canvas");
      c.width = 16;
      c.height = 16;
      const ctx = c.getContext("2d")!;
      ctx.clearRect(0, 0, 16, 16);
      draw(ctx);
      const tex = new THREE.CanvasTexture(c);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      return tex;
    };
    const hexToRgb = (hex: string): [number, number, number] => {
      const n = parseInt(hex.replace("#", ""), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const [ar, ag, ab] = hexToRgb(accent);
    const petalTex = makeTexture((ctx) => {
      // chunky petal: diamond with lighter core and white glint
      const cells: [number, number, string][] = [
        [6, 2, `rgb(${ar},${ag},${ab})`], [7, 2, "#fff"], [8, 2, `rgb(${ar},${ag},${ab})`],
        [5, 3, `rgb(${ar},${ag},${ab})`], [6, 3, `rgb(${Math.min(255, ar + 70)},${Math.min(255, ag + 70)},${Math.min(255, ab + 70)})`], [7, 3, `rgb(${ar},${ag},${ab})`], [8, 3, `rgb(${ar},${ag},${ab})`], [9, 3, `rgb(${ar},${ag},${ab})`],
        [4, 4, `rgb(${ar},${ag},${ab})`], [5, 4, `rgb(${ar},${ag},${ab})`], [6, 4, `rgb(${ar},${ag},${ab})`], [7, 4, `rgb(${Math.min(255, ar + 40)},${Math.min(255, ag + 40)},${Math.min(255, ab + 40)})`], [8, 4, `rgb(${ar},${ag},${ab})`], [9, 4, `rgb(${ar},${ag},${ab})`], [10, 4, `rgb(${ar},${ag},${ab})`],
        [5, 5, `rgb(${ar},${ag},${ab})`], [6, 5, `rgb(${ar},${ag},${ab})`], [7, 5, `rgb(${ar},${ag},${ab})`], [8, 5, `rgb(${ar},${ag},${ab})`], [9, 5, `rgb(${ar},${ag},${ab})`],
        [6, 6, `rgb(${ar},${ag},${ab})`], [7, 6, `rgb(${ar},${ag},${ab})`], [8, 6, `rgb(${ar},${ag},${ab})`],
        [7, 7, `rgb(${Math.max(0, ar - 40)},${Math.max(0, ag - 40)},${Math.max(0, ab - 40)})`],
      ];
      for (const [x, y, c] of cells) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    });
    const heartTex = makeTexture((ctx) => {
      const g = "#ff8fb1", w = "#fff";
      const cells: [number, number, string][] = [
        [4, 3, g], [5, 3, g], [9, 3, g], [10, 3, g],
        [3, 4, g], [4, 4, w], [5, 4, g], [6, 4, g], [8, 4, g], [9, 4, g], [10, 4, g], [11, 4, g],
        [2, 5, g], [3, 5, g], [4, 5, g], [5, 5, g], [6, 5, g], [7, 5, g], [8, 5, g], [9, 5, g], [10, 5, g], [11, 5, g], [12, 5, g],
        [3, 6, g], [4, 6, g], [5, 6, g], [6, 6, g], [7, 6, g], [8, 6, g], [9, 6, g], [10, 6, g], [11, 6, g],
        [4, 7, g], [5, 7, g], [6, 7, g], [7, 7, g], [8, 7, g], [9, 7, g], [10, 7, g],
        [5, 8, g], [6, 8, g], [7, 8, g], [8, 8, g], [9, 8, g],
        [6, 9, g], [7, 9, g], [8, 9, g],
        [7, 10, g],
      ];
      for (const [x, y, c] of cells) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    });
    const sparkleTex = makeTexture((ctx) => {
      ctx.fillStyle = "#ffe9a8";
      for (let i = -4; i <= 4; i++) ctx.fillRect(8 + i, 8, 1, 1);
      for (let i = -4; i <= 4; i++) ctx.fillRect(8, 8 + i, 1, 1);
      ctx.fillStyle = "#fff";
      ctx.fillRect(7, 7, 2, 2);
    });
    const textures = [petalTex, heartTex, sparkleTex];

    /* ---------- sprites ---------- */
    interface Particle {
      sprite: THREE.Sprite;
      kind: "petal" | "heart" | "sparkle";
      baseScale: number;
      phase: number;
      swayAmp: number;
      swaySpeed: number;
      fallSpeed: number;
    }
    const particles: Particle[] = [];
    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    for (let i = 0; i < COUNT; i++) {
      const roll = Math.random();
      const kind: Particle["kind"] = roll < 0.55 ? "petal" : roll < 0.8 ? "heart" : "sparkle";
      const tex = kind === "petal" ? petalTex : kind === "heart" ? heartTex : sparkleTex;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, opacity: dark ? 0.95 : 0.9 });
      const sprite = new THREE.Sprite(mat);
      const baseScale = kind === "heart" ? rand(0.28, 0.5) : kind === "sparkle" ? rand(0.12, 0.24) : rand(0.3, 0.55);
      sprite.scale.set(baseScale, baseScale, 1);
      sprite.position.set(rand(-4, 4), rand(-3.2, 4.5), rand(-2, 2));
      scene.add(sprite);
      particles.push({
        sprite,
        kind,
        baseScale,
        phase: rand(0, Math.PI * 2),
        swayAmp: rand(0.2, 0.7),
        swaySpeed: rand(0.4, 1.1),
        fallSpeed: kind === "heart" ? -rand(0.25, 0.5) : rand(0.35, 0.75),
      });
    }

    /* ---------- animation loop ---------- */
    const clock = new THREE.Clock();
    let raf = 0;
    let running = true;

    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      for (const p of particles) {
        const s = p.sprite;
        s.position.y -= p.fallSpeed * 0.016;
        s.position.x += Math.sin(t * p.swaySpeed + p.phase) * 0.0035 * p.swayAmp * 8;
        if (p.kind === "sparkle") {
          const tw = 0.75 + Math.sin(t * 2.6 + p.phase) * 0.45;
          s.scale.set(p.baseScale * tw, p.baseScale * tw, 1);
          (s.material as THREE.SpriteMaterial).opacity = 0.5 + Math.sin(t * 2.6 + p.phase) * 0.45;
        }
        if (p.kind === "petal") s.material.rotation = Math.sin(t * p.swaySpeed + p.phase) * 0.9;
        // wrap around the scene
        if (s.position.y < -3.6) { s.position.y = 4.2; s.position.x = rand(-4, 4); }
        if (s.position.y > 4.6) { s.position.y = -3.4; s.position.x = rand(-4, 4); }
      }
      camera.position.x = Math.sin(t * 0.25) * 0.35;
      camera.lookAt(0, 0.4, 0);
      renderer.render(scene, camera);
    };
    tick();

    const onVisibility = () => {
      running = !document.hidden;
      if (running) tick();
    };
    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      for (const p of particles) {
        scene.remove(p.sprite);
        p.sprite.material.map = null;
        p.sprite.material.dispose();
      }
      for (const t of textures) t.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accent, dark]);

  return <div ref={mountRef} aria-hidden className="pointer-events-none absolute inset-0 z-0" />;
}
