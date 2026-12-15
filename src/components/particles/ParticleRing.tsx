"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { cn } from "@/lib/cn";

/*
 * A wavy ring of particles for the rate-limiter playground.
 * - `level` (0..1) controls how much of the ring is lit: it thins out as the
 *   bucket drains and fills back in as tokens refill.
 * - `pulse("ok")` sends a soft green ripple outward.
 * - `pulse("limited")` makes the ring shudder orange.
 */

export type ParticleRingHandle = { pulse: (kind: "ok" | "limited") => void };

const BASE = [
  [42, 95, 214],
  [55, 122, 255],
  [102, 189, 255],
  [214, 235, 255],
] as const;
const GREEN = [72, 223, 160] as const;
const ORANGE = [255, 159, 67] as const;

function mix(a: readonly number[], b: readonly number[], k: number) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
}
const BASE_STYLES = BASE.map((c) => mix(c, c, 0));

export function ParticleRing({ level, className, ref }: { level: number; className?: string; ref?: Ref<ParticleRingHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const levelRef = useRef(level);
  const energy = useRef({ ok: 0, bad: 0 });

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useImperativeHandle(ref, () => ({
    pulse(kind) {
      // A new pulse overrides the other colour so 429s read clearly orange mid-burst.
      if (kind === "ok") {
        energy.current.ok = 1;
        energy.current.bad *= 0.3;
      } else {
        energy.current.bad = 1;
        energy.current.ok = 0;
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let n = 0;
    let ang = new Float32Array(0);
    let rad = new Float32Array(0);
    let spin = new Float32Array(0);
    let order = new Float32Array(0);
    let group = new Uint8Array(0);
    let shown = levelRef.current;

    const seed = () => {
      n = W < 420 ? 1000 : 1600;
      ang = new Float32Array(n);
      rad = new Float32Array(n);
      spin = new Float32Array(n);
      order = new Float32Array(n);
      group = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        ang[i] = Math.random() * Math.PI * 2;
        const g = Math.sqrt(-2 * Math.log(Math.random() || 1e-6)) * Math.cos(2 * Math.PI * Math.random());
        rad[i] = Math.max(-1, Math.min(1, g * 0.4));
        spin[i] = (0.04 + Math.random() * 0.08) * (Math.random() < 0.5 ? -1 : 1);
        order[i] = Math.random();
        group[i] = Math.abs(rad[i]) < 0.15 && Math.random() < 0.3 ? 3 : Math.random() < 0.45 ? 2 : Math.random() < 0.6 ? 1 : 0;
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduce) draw(0, 0.016);
    };

    const draw = (time: number, dt: number) => {
      const e = energy.current;
      e.ok *= Math.exp(-dt * 2.6);
      e.bad *= Math.exp(-dt * 3.2);
      shown += (levelRef.current - shown) * (1 - Math.exp(-dt * 6));

      ctx.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const R0 = Math.min(W, H) * 0.4 * (0.88 + 0.12 * shown);
      const thick = R0 * 0.2;
      const lit = 0.25 + 0.75 * shown;
      const ripple = 1 - e.ok; // 0 → 1 as the ripple travels outward

      const tint = e.bad > e.ok ? ORANGE : GREEN;
      const tintK = Math.min(1, Math.max(e.ok, e.bad) * 1.2);
      // Rather than blending blue → orange (which passes through grey), a share
      // of particles switches fully to the tint colour and that share shrinks
      // as the pulse fades. Group 4 = tinted particles.
      const tintStyles = [mix(tint, [255, 255, 255], 0.25), mix(tint, tint, 0)];

      for (let g = 0; g < BASE.length + 1; g++) {
        const tinted = g === BASE.length;
        if (!tinted) ctx.fillStyle = BASE_STYLES[g];
        for (let i = 0; i < n; i++) {
          const isTint = (order[i] * 7.31) % 1 < tintK;
          if (tinted ? !isTint : isTint || group[i] !== g) continue;
          if (tinted) ctx.fillStyle = tintStyles[group[i] === 3 ? 0 : 1];
          const on = order[i] < lit;
          // Tinted particles are always lit so the colour reads even when the bucket is empty.
          ctx.globalAlpha = tinted ? 0.95 : (on ? 0.9 : 0.18) * (g === 0 ? 0.65 : 1);
          const a = ang[i] + time * spin[i];
          const wobble = 1 + 0.05 * Math.sin(3 * a + time * 0.7) + 0.035 * Math.sin(5 * a - time * 0.45);
          let r = R0 * wobble + rad[i] * thick;
          // Green ripple: a band of extra radius that travels outward through the ring.
          if (e.ok > 0.01) r += e.ok * 18 * Math.exp(-(((rad[i] + 1) / 2 - ripple) ** 2) * 12);
          // Orange shudder: random jitter that dies down quickly.
          if (e.bad > 0.01) r += (Math.random() - 0.5) * 26 * e.bad;
          const jitterA = e.bad > 0.01 ? (Math.random() - 0.5) * 0.04 * e.bad : 0;
          const x = cx + Math.cos(a + jitterA) * r;
          const y = cy + Math.sin(a + jitterA) * r * 0.92;
          const s = group[i] === 3 ? 1.5 : 1.1;
          ctx.fillRect(x, y, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = 0;
    let t = 0;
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

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()));
    io.observe(canvas);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block h-full w-full", className)} />;
}
