"use client";

import { useEffect, useRef } from "react";
import { clock, paletteAt } from "@/lib/heroPalette";

/** the grid: spacing between dots (px), and their resting look */
const GAP = 22;
const GAP_PHONE = 18;
const DOT = 1.05;
const REST = 0.08;

/** the ripple: how long one ring takes to cross the screen (s), the pause
 *  before the next, and how wide its lit band is (px) */
const SWEEP = 4.2;
const PAUSE = 0.9;
const BAND = 70;

/** the pointer's glow: its reach (px) and how fast its trail fades (per
 *  second). The colours (the ring's and the pointer's) follow the home
 *  hero's cycle (lib/heroPalette), so they change together with it. */
const REACH = 150;
const FADE = 2.4;
/** how bright the lit dots get, kept low so the field stays dark */
const RING_GLOW = 0.5;
const POINTER_GLOW = 0.62;

/**
 * A field of tiny dots over the whole of its (positioned) parent, as on the
 * Mercury landing page: faint at rest; every few seconds a ring of light
 * spreads out from the origin and lights the dots it passes, fading as it
 * travels; and the dots near the pointer glow, a trail that cools as the
 * pointer moves on. Both glows take the home hero's colours (lib/heroPalette)
 * and change with them, and stay dim, so the field reads dark.
 *
 * All on one canvas, each dot's brightness worked out per frame from its
 * distance to the ring and its warmth from the pointer, so nothing flickers.
 * Runs only while on screen; under reduced motion it is the still grid.
 */
export function DotRipple({
  originX = 0.5,
  originY = 0.45,
  className = "",
}: {
  /** where the ripples start, as a fraction of the box */
  originX?: number;
  originY?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let w = 1;
    let h = 1;
    let dpr = 1;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let heat = new Float32Array(0);
    const pointer = { x: -1e4, y: -1e4 };

    const layout = () => {
      const box = cv.getBoundingClientRect();
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      // the grid, centred in the box
      const gap = w < 768 ? GAP_PHONE : GAP;
      const cols = Math.floor(w / gap);
      const rows = Math.floor(h / gap);
      const x0 = (w - (cols - 1) * gap) / 2;
      const y0 = (h - (rows - 1) * gap) / 2;
      const n = cols * rows;
      xs = new Float32Array(n);
      ys = new Float32Array(n);
      heat = new Float32Array(n);
      for (let r = 0, i = 0; r < rows; r++)
        for (let c = 0; c < cols; c++, i++) {
          xs[i] = x0 + c * gap;
          ys[i] = y0 + r * gap;
        }
    };

    const start = performance.now();
    const draw = (dt: number) => {
      const t = (performance.now() - start) / 1000;
      const ox = w * originX;
      const oy = h * originY;
      // the ring reaches the farthest corner, then rests, then starts again
      const far = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
      const k = (t % (SWEEP + PAUSE)) / SWEEP;
      const on = !reduce && k <= 1;
      const eased = 1 - Math.pow(1 - Math.min(k, 1), 1.6);
      const ring = eased * (far + BAND);
      const ringFade = 1 - Math.min(k, 1) * 0.55;
      const cool = Math.exp(-FADE * dt);
      // this moment's colours: the ring in the set's lit side, the pointer
      // in its band colour
      const pal = paletteAt(clock());
      const RC = pal[1];
      const PC = pal[0];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i];
        const y = ys[i];
        // the ring
        let lit = 0;
        if (on) {
          const d = Math.hypot(x - ox, y - oy) - ring;
          if (d > -BAND * 2 && d < BAND * 2)
            lit = Math.exp(-((d / BAND) ** 2)) * ringFade;
        }
        // the pointer's warmth, and its cooling trail
        const pd = Math.hypot(x - pointer.x, y - pointer.y);
        const near = pd < REACH ? (1 - pd / REACH) ** 2 : 0;
        heat[i] = Math.max(heat[i] * cool, near);
        const warm = heat[i];

        const a = Math.min(1, REST + lit * RING_GLOW + warm * POINTER_GLOW);
        const r = DOT * (1 + lit * 0.5 + warm * 0.7);
        // at rest a cool grey; where the ring is, its colour; where the
        // pointer has been, the pointer's
        const glow = lit + warm;
        const m = warm / (glow + 1e-6);
        const tint = Math.min(1, glow * 1.6);
        const gr = RC[0] + (PC[0] - RC[0]) * m;
        const gg = RC[1] + (PC[1] - RC[1]) * m;
        const gb = RC[2] + (PC[2] - RC[2]) * m;
        const R = Math.round(150 + (gr - 150) * tint);
        const G = Math.round(155 + (gg - 155) * tint);
        const B = Math.round(170 + (gb - 170) * tint);
        ctx.fillStyle = `rgba(${R},${G},${B},${a})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    let running = false;
    const setRunning = (on: boolean) => {
      if (on && !running) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!on && running) cancelAnimationFrame(raf);
      running = on;
    };
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      setRunning(onScreen && !document.hidden && !reduce);
    });
    const onVis = () => setRunning(onScreen && !document.hidden && !reduce);
    const ro = new ResizeObserver(() => {
      layout();
      draw(0);
    });
    const onMove = (e: PointerEvent) => {
      const box = cv.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const onLeave = () => {
      pointer.x = -1e4;
      pointer.y = -1e4;
    };

    layout();
    draw(0);
    io.observe(cv);
    ro.observe(cv);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      setRunning(false);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [originX, originY]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none block size-full ${className}`}
    />
  );
}
