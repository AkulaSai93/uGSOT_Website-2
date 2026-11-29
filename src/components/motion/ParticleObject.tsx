"use client";

import { useEffect, useRef } from "react";
import { clock, paletteAt, rgb } from "@/lib/heroPalette";

type P3 = {
  x: number;
  y: number;
  z: number;
  tone: number;
  r: number;
  /** the pointer's push on screen, eased in and out */
  ox?: number;
  oy?: number;
};

/** points on and in a ball: a bright shell and a softer core */
function sphere(n: number): P3[] {
  const pts: P3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const shell = i < n * 0.62;
    let x: number, y: number, z: number;
    if (shell) {
      // spread evenly over the surface (a Fibonacci sphere)
      const k = i / (n * 0.62);
      y = 1 - 2 * k;
      const rr = Math.sqrt(1 - y * y);
      const th = golden * i;
      const rad = 0.86 + Math.random() * 0.12;
      x = Math.cos(th) * rr * rad;
      z = Math.sin(th) * rr * rad;
      y *= rad;
    } else {
      // the core, thicker toward the middle
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const rad = Math.pow(Math.random(), 0.6) * 0.8;
      const rr = Math.sqrt(1 - u * u);
      x = Math.cos(th) * rr * rad;
      y = u * rad;
      z = Math.sin(th) * rr * rad;
    }
    pts.push({
      x,
      y,
      z,
      tone: Math.floor(Math.random() * 4),
      r: 0.7 + Math.random() * 0.7,
    });
  }
  return pts;
}

/** a flat drawing (on a square canvas of side S) turned into a solid of
 *  points: its filled pixels sampled, given a little depth so it turns like
 *  an object */
function fromDrawing(
  draw: (o: CanvasRenderingContext2D, S: number) => void,
  n: number,
): P3[] {
  const S = 400;
  const off = document.createElement("canvas");
  off.width = S;
  off.height = S;
  const o = off.getContext("2d")!;
  o.fillStyle = "#fff";
  draw(o, S);
  const data = o.getImageData(0, 0, S, S).data;
  const inside: [number, number][] = [];
  for (let y = 0; y < S; y += 2)
    for (let x = 0; x < S; x += 2)
      if (data[(y * S + x) * 4 + 3] > 128) inside.push([x, y]);
  const pts: P3[] = [];
  for (let i = 0; i < n && inside.length; i++) {
    const [x, y] = inside[Math.floor(Math.random() * inside.length)];
    pts.push({
      x: (x / S - 0.5) * 2,
      y: (y / S - 0.5) * 2,
      z: (Math.random() - 0.5) * 0.3,
      tone: Math.floor(Math.random() * 4),
      r: 0.7 + Math.random() * 0.7,
    });
  }
  return pts;
}

/** a character, standing as a solid */
const glyph = (ch: string, n: number, family: string) =>
  fromDrawing((o, S) => {
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.font = `800 ${S * 0.92}px ${family}`;
    o.fillText(ch, S / 2, S / 2 + S * 0.04);
  }, n);

/**
 * A 3D object made of particles, drawn on one 2D canvas: a glowing ball
 * (shape "sphere", as the Get in Touch hero's), a character standing as a
 * solid (shape "glyph", the FAQs hero's question mark). It turns slowly,
 * and either tilts toward the pointer or, with interaction "repel", stays put
 * while its bubbles part round the pointer; it shades its dots by depth (nearer ones larger
 * and brighter), in the home hero ring's colours, cycling with it
 * (lib/heroPalette). Fills its (positioned) parent; holds still under reduced
 * motion and runs only while on screen.
 */
export function ParticleObject({
  shape,
  char = "?",
  count = 2600,
  interaction = "tilt",
  className = "",
}: {
  shape: "sphere" | "glyph";
  char?: string;
  count?: number;
  /** "tilt": the object leans toward the pointer; "repel": it stays put and
   *  its bubbles part round the pointer as it passes over them, as the home
   *  hero's ring does */
  interaction?: "tilt" | "repel";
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
    let pts: P3[] = [];
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const pointer = { x: -1e4, y: -1e4 };

    const layout = () => {
      const box = cv.getBoundingClientRect();
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    };

    let spin = 0;
    const draw = (dt: number) => {
      const t = clock();
      const pal = paletteAt(t);
      if (!reduce) spin += dt * (shape === "sphere" ? 0.18 : 0.4);
      tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 3);
      tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 3);

      // the glyph swings to and fro rather than spinning all the way round,
      // so it always reads
      const ay =
        shape === "sphere" ? spin + tilt.x : Math.sin(spin) * 0.3 + tilt.x;
      const ax = tilt.y * 0.6;
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const R = Math.min(w, h) * (shape === "sphere" ? 0.42 : 0.48);
      const ox = w / 2;
      const oy = h / 2;
      const base = Math.max(0.9, R / 180);
      const pushR = R * 0.32;
      const push = R * 0.12;
      const ease = Math.min(1, dt * 7);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of pts) {
        // turn round y, then tilt round x
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const persp = 2.6 / (2.6 - z2);
        let X = ox + x1 * R * persp;
        let Y = oy + y2 * R * persp;
        if (interaction === "repel") {
          // bubbles under the pointer part, then settle back
          let tx = 0;
          let ty = 0;
          const dx = X - pointer.x;
          const dy = Y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < pushR * pushR) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / pushR) * push;
            tx = (dx / d) * f;
            ty = (dy / d) * f;
          }
          p.ox = (p.ox ?? 0) + (tx - (p.ox ?? 0)) * ease;
          p.oy = (p.oy ?? 0) + (ty - (p.oy ?? 0)) * ease;
          X += p.ox;
          Y += p.oy;
        }
        const near = (z2 + 1) / 2; // 0 far … 1 near
        const a = 0.25 + near * 0.75;
        const r = p.r * base * (0.6 + near * 0.8);
        const c = rgb(pal[p.tone]);
        ctx.fillStyle = `rgba(${c},${a * 0.18})`;
        ctx.beginPath();
        ctx.arc(X, Y, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${c},${a})`;
        ctx.beginPath();
        ctx.arc(X, Y, r, 0, Math.PI * 2);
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
      setRunning(onScreen && !document.hidden && !reduce);
    });
    const onVis = () => setRunning(onScreen && !document.hidden && !reduce);
    const ro = new ResizeObserver(() => {
      layout();
      draw(0);
    });
    // tilt toward the pointer, wherever it is on the screen
    const onMove = (e: PointerEvent) => {
      if (interaction === "tilt") {
        tilt.tx = (e.clientX / window.innerWidth - 0.5) * 0.9;
        tilt.ty = (e.clientY / window.innerHeight - 0.5) * 0.9;
      } else {
        const box = cv.getBoundingClientRect();
        pointer.x = e.clientX - box.left;
        pointer.y = e.clientY - box.top;
      }
    };

    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      const n = window.innerWidth < 768 ? Math.round(count * 0.6) : count;
      const family = getComputedStyle(document.body).fontFamily;
      pts = shape === "sphere" ? sphere(n) : glyph(char, n, family);
      layout();
      draw(0);
      io.observe(cv);
      ro.observe(cv);
      document.addEventListener("visibilitychange", onVis);
      window.addEventListener("pointermove", onMove, { passive: true });
    });

    return () => {
      cancelled = true;
      setRunning(false);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
    };
  }, [shape, char, count, interaction]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none block size-full ${className}`}
    />
  );
}
