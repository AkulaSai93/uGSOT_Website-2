"use client";

import { useEffect, useRef } from "react";
import { clock, paletteAt, type RGB } from "@/lib/heroPalette";

/** how many glass ribs run across the panel (fewer on a phone) */
const ribsFor = (w: number) => (w < 768 ? 22 : 48);
/** how much each rib magnifies the light behind it */
const LENS = 1.35;

/** the sparkles, as on the reference: where (%), how big (px) */
const STARS = [
  { x: 64, y: 24, s: 14 },
  { x: 45, y: 32, s: 10 },
  { x: 57, y: 36, s: 9 },
  { x: 70, y: 58, s: 7 },
  { x: 30, y: 64, s: 8 },
];

/** a palette colour made deep and rich, as the reference's indigo: same
 *  hue, saturation pushed up, lightness set */
function deep([r, g, b]: RGB, light: number): string {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  h = (h * 60 + 360) % 360;
  return `hsl(${h.toFixed(1)} 88% ${(light * 100).toFixed(1)}%`;
}

/**
 * The university hero's ground, after the Chainwise shot: a deep, saturated
 * light seen through fluted (reeded) glass. The light is painted once a frame
 * on a hidden canvas; the visible canvas then draws it rib by rib, each rib
 * a slice of the light magnified about its own centre, so the glow breaks
 * into vertical bands as behind real reeded glass. One shading layer over it
 * darkens one edge of every rib and lights the other, so the ribs read even
 * where the light is gone.
 *
 * Its colours follow the home hero's bubble cycle (lib/heroPalette), made
 * deep (same hue, richer), and blend set to set; the light drifts slowly.
 * All on one canvas, so nothing flickers. Reduced motion: still, first
 * colours. Runs only while on screen.
 */
export function GlassGlow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const light = document.createElement("canvas");
    const lc = light.getContext("2d")!;

    let w = 1;
    let h = 1;
    let dpr = 1;
    const layout = () => {
      const box = cv.getBoundingClientRect();
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      // the light is soft, so half resolution is plenty
      light.width = Math.max(1, Math.round(w / 2));
      light.height = Math.max(1, Math.round(h / 2));
    };

    /** a soft elliptical glow on the light canvas (all in 0…1 of its size) */
    const blob = (
      x: number,
      y: number,
      rx: number,
      ry: number,
      stops: [number, string][],
    ) => {
      const W = light.width;
      const H = light.height;
      lc.save();
      lc.translate(x * W, y * H);
      lc.scale(rx * W, ry * H);
      const g = lc.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [o, c] of stops) g.addColorStop(o, c);
      lc.fillStyle = g;
      lc.fillRect(-1, -1, 2, 2);
      lc.restore();
    };
    const a = (c: string, al: number) => `${c} / ${al})`;

    const draw = () => {
      const t = reduce ? 0 : clock();
      const p = paletteAt(t);
      const phone = w < 768;
      // a slow drift
      const dx = reduce ? 0 : Math.sin(t * 0.35) * 0.025;
      const dy = reduce ? 0 : Math.cos(t * 0.28) * 0.02;
      const cx = (phone ? 0.5 : 0.43) + dx;

      lc.clearRect(0, 0, light.width, light.height);
      lc.globalCompositeOperation = "lighter";
      const band = deep(p[0], 0.42);
      const core = deep(p[0], 0.55);
      const lift = deep(p[1], 0.5);
      // the wide haze
      blob(cx + 0.03, 0.52 + dy, phone ? 0.7 : 0.42, 0.58, [
        [0, a(band, 0.4)],
        [1, a(band, 0)],
      ]);
      // the body of the light
      blob(cx + 0.01, 0.6 + dy, phone ? 0.5 : 0.27, 0.48, [
        [0, a(band, 0.7)],
        [0.5, a(band, 0.32)],
        [1, a(band, 0)],
      ]);
      // its bright core
      blob(cx, 0.64 + dy, phone ? 0.3 : 0.14, 0.32, [
        [0, a(core, 0.5)],
        [0.45, a(core, 0.22)],
        [1, a(core, 0)],
      ]);
      // the lift at the top
      blob(cx + 0.08, 0.04, phone ? 0.3 : 0.13, 0.3, [
        [0, a(lift, 0.95)],
        [0.5, a(lift, 0.35)],
        [1, a(lift, 0)],
      ]);
      lc.globalCompositeOperation = "source-over";

      // the glass: each rib shows its slice of the light, magnified
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const n = ribsFor(w);
      const rw = w / n;
      const sx = light.width / w;
      for (let i = 0; i < n; i++) {
        const mid = (i + 0.5) * rw;
        const src = rw / LENS;
        ctx.drawImage(
          light,
          (mid - src / 2) * sx,
          0,
          src * sx,
          light.height,
          i * rw,
          0,
          rw + 0.5,
          h,
        );
      }
    };

    let raf = 0;
    let lastPaint = 0;
    const loop = (now: number) => {
      // ~30 frames a second is plenty for a slow light
      if (now - lastPaint > 33) {
        lastPaint = now;
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    let running = false;
    const setRunning = (on: boolean) => {
      if (on && !running) raf = requestAnimationFrame(loop);
      else if (!on && running) cancelAnimationFrame(raf);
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
      draw();
    });

    layout();
    draw();
    io.observe(cv);
    ro.observe(cv);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      setRunning(false);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <canvas ref={ref} className="absolute inset-0 size-full" />

      {/* the ribs' shading, one layer: shadow at each rib's left edge, a
          sheen toward its right */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0.08)_22%,rgba(255,255,255,0.035)_55%,rgba(255,255,255,0.09)_80%,rgba(0,0,0,0.32)_100%)] [background-size:calc(100%/22)_100%] md:[background-size:calc(100%/48)_100%]" />

      {/* two faint panes in the glass */}
      <span className="absolute left-[60%] top-[30%] h-[9%] w-[6%] bg-white/[0.025]" />
      <span className="absolute left-[29%] top-[50%] h-[12%] w-[5%] bg-white/[0.02]" />

      {/* the sparkles, still */}
      {STARS.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="absolute"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s }}
        >
          <path
            d="M12 0 C12.6 8 16 11.4 24 12 C16 12.6 12.6 16 12 24 C11.4 16 8 12.6 0 12 C8 11.4 11.4 8 12 0Z"
            fill="rgba(255,255,255,0.85)"
          />
        </svg>
      ))}

      {/* edges darken, the foot fades into the page */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_45%,transparent_50%,rgba(5,4,10,0.6)_100%)]" />
      <div className="scene-grain absolute inset-0 !opacity-[0.12] mix-blend-overlay" />
      <div className="absolute inset-x-0 -bottom-1 h-[22%] bg-[linear-gradient(to_bottom,rgba(5,4,10,0)_0%,#05040a_100%)]" />
    </div>
  );
}
