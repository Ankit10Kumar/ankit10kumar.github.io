"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/*
 * A drifting field of space dust (WebGL points).
 *
 * - Every speck floats slowly around its home and a faint current flows
 *   through the field, so it's never quite still.
 * - Specks have depth: near ones are larger, brighter and react more; far
 *   ones are dim and barely move, which reads as parallax.
 * - The cursor ploughs through the dust like a passing body: specks in its
 *   path are pushed aside and dragged along with it, glow while they move,
 *   then float back home on a soft spring.
 *
 * Points are drawn by the GPU at sub-pixel positions with a soft round
 * falloff, so even very slow motion is smooth. Physics runs on the CPU (a few
 * multiply-adds per speck). Pauses off-screen; a single still frame for
 * reduced-motion users; touch input doesn't disturb it.
 */

const SPRING = 3.2; // pull back home (1/s²): soft, so displaced dust floats
const DRAG = 2.5; // velocity decay (1/s): slightly underdamped, a gentle settle
const HIT_RADIUS = 70; // px around the cursor
const MAX_SPEED = 320; // px/s

const VERT = `
attribute vec3 a_pos;     // x, y (CSS px), heat 0..1
attribute vec2 a_look;    // depth 0..1, tint 0..1
uniform vec2 u_res;
uniform float u_dpr;
varying float v_alpha;
varying vec3 v_color;
void main() {
  vec2 clip = (a_pos.xy / u_res) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  float depth = a_look.x;
  float heat = a_pos.z;
  gl_PointSize = (1.3 + 1.9 * depth + heat * 1.2) * u_dpr;
  vec3 deep = mix(vec3(0.23, 0.43, 0.90), vec3(0.62, 0.74, 0.95), a_look.y);
  v_color = mix(deep, vec3(0.93, 0.96, 1.0), heat);
  v_alpha = (0.42 + 0.48 * depth) + heat * 0.6;
}`;

const FRAG = `
precision mediump float;
uniform float u_opacity;
varying float v_alpha;
varying vec3 v_color;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d2 = dot(p, p) * 4.0;             // 0 at the centre, 1 at the edge
  float a = exp(-d2 * 3.2) * (1.0 - d2);  // soft round falloff
  if (a <= 0.0) discard;
  float alpha = a * v_alpha * u_opacity;
  gl_FragColor = vec4(v_color * alpha, alpha); // premultiplied
}`;

type Props = {
  className?: string;
  /** Average CSS px² of visible area per speck (lower = denser). */
  spacing?: number;
  maxCount?: number;
  opacity?: number;
  /** Thin the dust out over this fraction of the height at top and bottom. */
  edgeFade?: number;
  /** Don't place dust under elements matching this selector (it would never be seen). */
  avoid?: string;
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

export function ParticleImpact({ className, spacing = 36, maxCount = 26000, opacity = 1, edgeFade = 0, avoid }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!canvas || !gl) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    const aLook = gl.getAttribLocation(prog, "a_look");
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uDpr = gl.getUniformLocation(prog, "u_dpr");
    const uOpacity = gl.getUniformLocation(prog, "u_opacity");
    const posBuf = gl.createBuffer();
    const lookBuf = gl.createBuffer();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = Math.random;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let n = 0;
    let hx = new Float32Array(0); // home
    let hy = new Float32Array(0);
    let ox = new Float32Array(0); // displacement from the drifting home
    let oy = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let depth = new Float32Array(0);
    let amp = new Float32Array(0); // drift radius
    let w1 = new Float32Array(0); // drift angular speeds
    let w2 = new Float32Array(0);
    let p1 = new Float32Array(0); // drift phases
    let p2 = new Float32Array(0);
    let swirl = new Float32Array(0); // which way a speck spins off when hit
    let heat = new Float32Array(0);
    let out = new Float32Array(0); // x, y, heat per speck, uploaded each frame

    // Smoothed pointer: raw mousemove events arrive unevenly, so the force
    // follows an eased position/velocity instead of jumping between events.
    const ptr = { x: 0, y: 0, sx: 0, sy: 0, svx: 0, svy: 0, inside: false, entered: false };

    /** Layout boxes (ignoring transforms such as reveal animations) of elements to keep clear. */
    const blockedRects = () => {
      const host = canvas.offsetParent;
      if (!avoid || !host) return [];
      const inset = 22; // drift and hits can carry dust a little way under the edges
      return [...host.querySelectorAll<HTMLElement>(avoid)].map((el) => {
        let x = 0;
        let y = 0;
        for (let e: HTMLElement | null = el; e && e !== host; e = e.offsetParent as HTMLElement | null) {
          x += e.offsetLeft;
          y += e.offsetTop;
        }
        return { l: x + inset, t: y + inset, r: x + el.offsetWidth - inset, b: y + el.offsetHeight - inset };
      });
    };

    const seed = () => {
      const blocked = blockedRects();
      const freeArea = Math.max(0, W * H - blocked.reduce((a, r) => a + Math.max(0, r.r - r.l) * Math.max(0, r.b - r.t), 0));
      n = Math.min(W < 640 ? Math.round(maxCount * 0.45) : maxCount, Math.round(freeArea / spacing));
      hx = new Float32Array(n);
      hy = new Float32Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      depth = new Float32Array(n);
      amp = new Float32Array(n);
      w1 = new Float32Array(n);
      w2 = new Float32Array(n);
      p1 = new Float32Array(n);
      p2 = new Float32Array(n);
      swirl = new Float32Array(n);
      heat = new Float32Array(n);
      out = new Float32Array(n * 3);
      const look = new Float32Array(n * 2);
      const clumps = Array.from({ length: 4 }, () => ({ x: rand() * W, y: rand() * H, r: (0.25 + rand() * 0.3) * Math.max(W, H) }));
      for (let i = 0; i < n; i++) {
        let x = 0;
        let y = 0;
        // Rejection-sample: thin out towards the top and bottom, skip covered areas.
        for (let tries = 0; tries < 12; tries++) {
          x = rand() * W;
          y = rand() * H;
          if (rand() < 0.35) {
            const c = clumps[(rand() * clumps.length) | 0];
            const a = rand() * Math.PI * 2;
            const d = Math.sqrt(rand()) * c.r * 0.6;
            x = c.x + Math.cos(a) * d;
            y = c.y + Math.sin(a) * d;
          }
          if (blocked.some((r) => x > r.l && x < r.r && y > r.t && y < r.b)) continue;
          if (!edgeFade) break;
          const e = Math.min(1, Math.max(0, Math.min(y, H - y) / (edgeFade * H)));
          if (rand() < e * e * (3 - 2 * e)) break;
        }
        hx[i] = x;
        hy[i] = y;
        const z = rand() ** 1.8; // most dust is far away
        depth[i] = z;
        amp[i] = 2 + 7 * z;
        w1[i] = (0.12 + rand() * 0.22) * (rand() < 0.5 ? -1 : 1);
        w2[i] = (0.2 + rand() * 0.3) * (rand() < 0.5 ? -1 : 1);
        p1[i] = rand() * Math.PI * 2;
        p2[i] = rand() * Math.PI * 2;
        swirl[i] = (rand() - 0.5) * 0.9;
        look[i * 2] = z;
        look[i * 2 + 1] = rand();
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, lookBuf);
      gl.bufferData(gl.ARRAY_BUFFER, look, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, out.byteLength, gl.DYNAMIC_DRAW);
    };

    let t = rand() * 100;
    const step = (dt: number) => {
      t += dt;

      // Ease the pointer towards the latest event and derive a smooth velocity.
      let active = false;
      if (ptr.inside) {
        if (ptr.entered) {
          ptr.sx = ptr.x;
          ptr.sy = ptr.y;
          ptr.svx = ptr.svy = 0;
          ptr.entered = false;
        }
        const k = 1 - Math.exp(-dt * 18);
        const nx = ptr.sx + (ptr.x - ptr.sx) * k;
        const ny = ptr.sy + (ptr.y - ptr.sy) * k;
        const kv = 1 - Math.exp(-dt * 10);
        ptr.svx += ((nx - ptr.sx) / dt - ptr.svx) * kv;
        ptr.svy += ((ny - ptr.sy) / dt - ptr.svy) * kv;
        ptr.sx = nx;
        ptr.sy = ny;
        active = true;
      } else {
        ptr.svx *= Math.exp(-dt * 6);
        ptr.svy *= Math.exp(-dt * 6);
      }
      const speed = Math.min(Math.hypot(ptr.svx, ptr.svy), 1800);
      const R = HIT_RADIUS;
      const R2 = R * R;
      // A barely-moving cursor only nudges; a faster one shoves.
      const push = 60 + speed * 1.1;
      const carry = 1.6;
      const hitting = active && speed > 4;

      const decay = Math.exp(-DRAG * dt);
      // Glow flares quickly when hit and fades out slowly as the speck coasts.
      const heatUp = 1 - Math.exp(-dt * 22);
      const heatDown = 1 - Math.exp(-dt * 2.5);
      for (let i = 0; i < n; i++) {
        const z = depth[i];
        // Slow wander around home plus a broad current through the field.
        const a = amp[i];
        const fx = hx[i] + a * Math.sin(t * w1[i] + p1[i]) + a * 0.45 * Math.sin(t * w2[i] + p2[i]) + 5 * z * Math.sin(hy[i] * 0.006 + t * 0.12);
        const fy = hy[i] + a * Math.cos(t * w1[i] * 0.8 + p1[i]) + a * 0.45 * Math.cos(t * w2[i] + p2[i]) + 3 * z * Math.cos(hx[i] * 0.005 + t * 0.09);

        let ax = -SPRING * ox[i];
        let ay = -SPRING * oy[i];
        if (hitting) {
          const dx = fx + ox[i] - ptr.sx;
          const dy = fy + oy[i] - ptr.sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) || 1;
            const f = 1 - d2 / R2;
            const ff = f * f * (0.35 + 0.65 * z); // near dust reacts more: parallax
            const nxd = dx / d;
            const nyd = dy / d;
            ax += (nxd * push + ptr.svx * carry - nyd * push * swirl[i]) * ff;
            ay += (nyd * push + ptr.svy * carry + nxd * push * swirl[i]) * ff;
          }
        }

        vx[i] = (vx[i] + ax * dt) * decay;
        vy[i] = (vy[i] + ay * dt) * decay;
        const v = Math.abs(vx[i]) + Math.abs(vy[i]);
        if (v > MAX_SPEED) {
          vx[i] *= MAX_SPEED / v;
          vy[i] *= MAX_SPEED / v;
        }
        ox[i] += vx[i] * dt;
        oy[i] += vy[i] * dt;

        const target = Math.min(1, v / 140);
        heat[i] += (target - heat[i]) * (target > heat[i] ? heatUp : heatDown);
        out[i * 3] = fx + ox[i];
        out[i * 3 + 1] = fy + oy[i];
        out[i * 3 + 2] = heat[i];
      }
    };

    const draw = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!n) return;
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uOpacity, opacity);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, out);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, lookBuf);
      gl.enableVertexAttribArray(aLook);
      gl.vertexAttribPointer(aLook, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      seed();
      step(1 / 60);
      draw();
    };

    let raf = 0;
    let last = 0;
    let running = false;
    const loop = (now: number) => {
      // Clamp long gaps (tab switch, jank) so nothing lurches.
      const dt = last ? Math.min((now - last) / 1000, 1 / 24) : 1 / 60;
      last = now;
      step(dt);
      draw();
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
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      ptr.x = ((e.clientX - r.left) / r.width) * W;
      ptr.y = ((e.clientY - r.top) / r.height) * H;
      if (inside && !ptr.inside) ptr.entered = true;
      ptr.inside = inside;
    };
    const onLeave = () => {
      ptr.inside = false;
    };
    // Scrolling moves the canvas under a still cursor: re-anchor on the next move.
    const onScroll = () => {
      ptr.inside = false;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(canvas);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(lookBuf);
      gl.deleteProgram(prog);
    };
  }, [spacing, maxCount, opacity, edgeFade, avoid]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block h-full w-full", className)} />;
}
