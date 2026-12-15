"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/*
 * A flowing band of fine particles (2D canvas). Particles stream along a
 * gently waving diagonal centre line; the cursor pushes them away and they
 * spring back. Pauses off-screen, draws a single still frame for
 * reduced-motion users, and scales particle count with width.
 */

const PALETTE = ["#2a5fd6", "#377AFF", "#66BDFF", "#d6ebff"];

type Props = {
  className?: string;
  /** Particles per 1000 CSS px of canvas width. */
  density?: number;
  maxCount?: number;
  /** Band half-thickness as a fraction of canvas height. */
  thickness?: number;
  /** Centre-line y at the left and right edges (0 = top, 1 = bottom). */
  from?: number;
  to?: number;
  /** Wave amplitude as a fraction of canvas height. */
  wave?: number;
  opacity?: number;
  repelRadius?: number;
  /** Thin particles out towards the edges on this axis (replaces a CSS mask, which is costly to recomposite every frame). */
  fade?: "x" | "y";
};

function gaussian(rand: () => number) {
  // Box–Muller, clamped to roughly ±2.2σ and scaled to ±1.
  const g = Math.sqrt(-2 * Math.log(rand() || 1e-6)) * Math.cos(2 * Math.PI * rand());
  return Math.max(-1, Math.min(1, g * 0.45));
}

export function ParticleBand({
  className,
  density = 2400,
  maxCount = 3600,
  thickness = 0.16,
  from = 0.85,
  to = 0.15,
  wave = 0.05,
  opacity = 0.7,
  repelRadius = 130,
  fade,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = Math.random;
    let W = 0;
    let H = 0;
    let n = 0;
    let u = new Float32Array(0);
    let v = new Float32Array(0);
    let speed = new Float32Array(0);
    let phase = new Float32Array(0);
    let big = new Uint8Array(0);
    let group = new Uint8Array(0);
    let keep = new Float32Array(0);
    let dx = new Float32Array(0);
    let dy = new Float32Array(0);
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    const mouse = { x: -1e4, y: -1e4 };

    const seed = () => {
      const small = W < 640;
      n = Math.min(small ? Math.round(maxCount * 0.4) : maxCount, Math.round((W / 1000) * density));
      u = new Float32Array(n);
      v = new Float32Array(n);
      speed = new Float32Array(n);
      phase = new Float32Array(n);
      big = new Uint8Array(n);
      group = new Uint8Array(n);
      keep = new Float32Array(n);
      dx = new Float32Array(n);
      dy = new Float32Array(n);
      px = new Float32Array(n);
      py = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        u[i] = rand();
        v[i] = gaussian(rand);
        speed[i] = 0.006 + rand() * 0.018;
        phase[i] = rand() * Math.PI * 2;
        big[i] = rand() < 0.12 ? 1 : 0;
        keep[i] = rand();
        const core = Math.abs(v[i]) < 0.2;
        group[i] = core && rand() < 0.35 ? 3 : rand() < 0.45 ? 2 : rand() < 0.6 ? 1 : 0;
      }
    };

    // The band's shape is laid out against the height measured at the last
    // width change. Height-only changes (e.g. a textarea being resized inside
    // the section) just extend the canvas: the band stays put, and particles
    // are only re-seeded when the width changes.
    let layoutW = -1;
    let layoutH = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (W !== layoutW) {
        layoutW = W;
        layoutH = H;
        seed();
      }
      draw(t, 0.016);
    };

    let t = 0;
    const draw = (time: number, dt: number) => {
      ctx.clearRect(0, 0, W, H);
      const LH = layoutH;
      const thick = thickness * LH;
      const R = repelRadius;
      const R2 = R * R;
      const ease = 1 - Math.pow(0.88, dt * 60);

      for (let i = 0; i < n; i++) {
        const uu = (u[i] + time * speed[i]) % 1;
        const x = uu * (W + 60) - 30;
        const fx = x / W;
        const cy = LH * (from + (to - from) * fx) + wave * LH * Math.sin(fx * Math.PI * 2.4 + time * 0.35);
        const th = thick * (0.75 + 0.25 * Math.sin(fx * 5 + time * 0.22 + 1.3));
        const y = cy + v[i] * th + Math.sin(time * 0.9 + phase[i]) * 3;
        const xx = x + Math.cos(time * 0.6 + phase[i]) * 2;

        let tx = 0;
        let ty = 0;
        const mx = xx - mouse.x;
        const my = y - mouse.y;
        const d2 = mx * mx + my * my;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) ** 2 * R * 0.55;
          tx = (mx / d) * f;
          ty = (my / d) * f;
        }
        dx[i] += (tx - dx[i]) * ease;
        dy[i] += (ty - dy[i]) * ease;
        px[i] = xx + dx[i];
        py[i] = y + dy[i];
      }

      // Always thin particles out near the canvas's top and bottom: the band
      // can wave past them, and the section clips overflow, which would
      // otherwise leave a hard, jagged line along the edge.
      const edgeBand = Math.max(1, Math.min(96, H * 0.15));

      for (let g = 0; g < PALETTE.length; g++) {
        ctx.fillStyle = PALETTE[g];
        ctx.globalAlpha = opacity * (g === 3 ? 0.95 : g === 0 ? 0.45 : 0.7);
        for (let i = 0; i < n; i++) {
          if (group[i] !== g) continue;
          let edge = Math.min(1, Math.max(0, Math.min(py[i], H - py[i]) / edgeBand));
          if (fade) {
            const f = fade === "x" ? px[i] / W : py[i] / LH;
            edge = Math.min(edge, 1, Math.max(0, f / 0.14), Math.max(0, (1 - f) / 0.2));
          }
          if (keep[i] > edge * edge * (3 - 2 * edge)) continue;
          const s = big[i] ? 1.6 : 1;
          ctx.fillRect(px[i], py[i], s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = 0;
    let running = false;
    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      t += dt;
      draw(t, dt);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = -1e4;
      mouse.y = -1e4;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [density, maxCount, thickness, from, to, wave, opacity, repelRadius, fade]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block h-full w-full", className)} />;
}
