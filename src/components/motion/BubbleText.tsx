"use client";

import { useEffect, useRef } from "react";
import { clock, paletteAt, rgb } from "@/lib/heroPalette";

/** the pointer nudges dots within this radius (px), this far at most */
const PUSH_R = 90;
const PUSH = 24;

type Dot = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  r: number;
  a: number;
  tone: number;
  phase: number;
  ox: number;
  oy: number;
};

/**
 * Text drawn in bubbles, as the home page's opening (Think, Build, Launch):
 * the lines are laid out in the site's own face as large as the box allows
 * and spelled in small, even, softly glowing dots on a fine grid (close
 * enough that the letters read crisply), which gather out of a scatter the
 * first time the box comes into view. The dots cycle through the home hero
 * ring's colours (lib/heroPalette), breathe a little, and part round the
 * pointer as it passes.
 *
 * It fills its (positioned) parent; the real words belong in the page as text
 * too (an sr-only heading), since this is drawn. Holds still under reduced
 * motion.
 */
export function BubbleText({
  lines,
  align = "center",
  maxSize = 220,
  className = "",
}: {
  lines: string[];
  align?: "center" | "left";
  /** the largest the type may be (px) */
  maxSize?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = lines.join("\n");

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const text = key.split("\n");

    let w = 1;
    let h = 1;
    let dpr = 1;
    let dots: Dot[] = [];
    // a page opened in the background shows the words already formed (the
    // gathering needs frames, which a hidden tab doesn't get)
    let gathered = reduce || document.hidden;
    const pointer = { x: -1e4, y: -1e4 };

    const layout = () => {
      const box = cv.getBoundingClientRect();
      w = Math.max(1, Math.round(box.width));
      h = Math.max(1, Math.round(box.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);

      // the type as large as fits the box, every line on one line
      const family = getComputedStyle(document.body).fontFamily;
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const o = off.getContext("2d")!;
      o.font = `700 100px ${family}`;
      const widest = Math.max(...text.map((l) => o.measureText(l).width));
      const lead = 1.0;
      const size = Math.min(
        maxSize,
        ((w * 0.97) / widest) * 100,
        h / (text.length * lead),
      );
      o.font = `700 ${size}px ${family}`;
      o.fillStyle = "#fff";
      o.textBaseline = "middle";
      o.textAlign = align === "left" ? "left" : "center";
      const x0 = align === "left" ? 0 : w / 2;
      const top = (h - text.length * size * lead) / 2 + (size * lead) / 2;
      text.forEach((l, i) => o.fillText(l, x0, top + i * size * lead));

      // a fine grid, so the letters keep their shape; each dot just a touch
      // off it, so it reads as bubbles rather than a screen
      const step = Math.min(7, Math.max(2.6, size / 26));
      const data = o.getImageData(0, 0, w, h).data;
      const pts: [number, number][] = [];
      for (let y = 0; y < h; y += step)
        for (let x = 0; x < w; x += step)
          if (data[(Math.round(y) * w + Math.round(x)) * 4 + 3] > 140)
            pts.push([
              x + (Math.random() - 0.5) * step * 0.35,
              y + (Math.random() - 0.5) * step * 0.35,
            ]);
      const r0 = step * 0.36;
      dots = pts.map(([x, y]) => ({
        x: gathered ? x : Math.random() * w,
        y: gathered ? y : Math.random() * h,
        tx: x,
        ty: y,
        r: r0 * (0.85 + Math.random() * 0.3),
        a: 0.85 + Math.random() * 0.15,
        tone: Math.floor(Math.random() * 4),
        phase: Math.random() * Math.PI * 2,
        ox: 0,
        oy: 0,
      }));
    };

    const draw = (dt: number) => {
      const t = clock();
      const pal = paletteAt(t);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const pull = gathered ? Math.min(1, dt * 5) : 0;
      const ease = Math.min(1, dt * 8);
      for (const d of dots) {
        d.x += (d.tx - d.x) * pull;
        d.y += (d.ty - d.y) * pull;
        let tx = 0;
        let ty = 0;
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < PUSH_R * PUSH_R) {
          const dist = Math.sqrt(d2) || 1;
          const f = (1 - dist / PUSH_R) * PUSH;
          tx = (dx / dist) * f;
          ty = (dy / dist) * f;
        }
        d.ox += (tx - d.ox) * ease;
        d.oy += (ty - d.oy) * ease;
        const wob = reduce ? 0 : 0.35;
        const x = d.x + d.ox + Math.sin(t * 2.4 + d.phase) * wob;
        const y = d.y + d.oy + Math.cos(t * 2 + d.phase) * wob;
        const c = rgb(pal[d.tone]);
        // a faint halo, then the bubble itself
        ctx.fillStyle = `rgba(${c},${d.a * 0.16})`;
        ctx.beginPath();
        ctx.arc(x, y, d.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${c},${d.a})`;
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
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
    let cancelled = false;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      // the first time it shows, the scatter gathers into the words
      if (onScreen) gathered = true;
      if (onScreen && document.hidden) {
        dots.forEach((d) => {
          d.x = d.tx;
          d.y = d.ty;
        });
        draw(0);
      }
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

    // drawn in the site's own face, so wait for it
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      layout();
      draw(0);
      io.observe(cv);
      ro.observe(cv);
      document.addEventListener("visibilitychange", onVis);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    });

    return () => {
      cancelled = true;
      setRunning(false);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [key, align, maxSize]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none block size-full ${className}`}
    />
  );
}
