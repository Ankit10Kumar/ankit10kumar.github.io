"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Geometry: thousands of closed lines threaded through a (2,3) knot  */
/* ------------------------------------------------------------------ */

class KnotCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private p = 2, private q = 3, private radius = 1.25) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const u = t * Math.PI * 2 * this.p;
    const qu = (this.q / this.p) * u;
    const cs = Math.cos(qu);
    return target.set(this.radius * (2 + cs) * 0.5 * Math.cos(u), this.radius * (2 + cs) * 0.5 * Math.sin(u), this.radius * Math.sin(qu) * 0.5);
  }
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildKnotLines(lineCount: number, segments: number, tube = 0.42) {
  const curve = new KnotCurve();
  const frames = curve.computeFrenetFrames(segments, true);
  const centers = Array.from({ length: segments }, (_, s) => curve.getPointAt(s / segments));
  const rand = mulberry32(7);

  const verts = lineCount * segments;
  const position = new Float32Array(verts * 3);
  const aT = new Float32Array(verts);
  const aSeed = new Float32Array(verts);
  const index = new Uint32Array(verts * 2);

  const tmp = new THREE.Vector3();
  for (let l = 0; l < lineCount; l++) {
    const theta0 = rand() * Math.PI * 2;
    // Bias radii towards the surface so the knot reads clearly, with some inner volume.
    const r0 = tube * (0.25 + 0.75 * Math.pow(rand(), 0.45));
    const twist = (rand() < 0.5 ? -1 : 1) * (1 + Math.floor(rand() * 3));
    const wobbleK = 3 + Math.floor(rand() * 6);
    const wobbleA = 0.04 + rand() * 0.1;
    const phase = rand() * Math.PI * 2;
    const seed = rand();

    for (let s = 0; s < segments; s++) {
      const t = s / segments;
      const theta = theta0 + t * twist * Math.PI * 2;
      const r = r0 * (1 + wobbleA * Math.sin(t * Math.PI * 2 * wobbleK + phase));
      const n = frames.normals[s];
      const b = frames.binormals[s];
      tmp.copy(centers[s]).addScaledVector(n, Math.cos(theta) * r).addScaledVector(b, Math.sin(theta) * r);

      const v = l * segments + s;
      position[v * 3] = tmp.x;
      position[v * 3 + 1] = tmp.y;
      position[v * 3 + 2] = tmp.z;
      aT[v] = t;
      aSeed[v] = seed;
      index[v * 2] = v;
      index[v * 2 + 1] = l * segments + ((s + 1) % segments);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geo.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(aSeed, 1));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.computeBoundingSphere();
  return geo;
}

const lineVertex = /* glsl */ `
  attribute float aT;
  attribute float aSeed;
  varying float vT;
  varying float vSeed;
  varying float vDepth;
  void main() {
    vT = aT;
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const lineFragment = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform vec3 uDeep;
  uniform vec3 uBlue;
  uniform vec3 uCyan;
  uniform vec2 uRes;
  varying float vT;
  varying float vSeed;
  varying float vDepth;
  void main() {
    // Radial fade to transparent near the canvas edge (was a CSS mask).
    vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
    float vignette = smoothstep(0.5, 0.31, length(p));
    float speed = 0.035 + vSeed * 0.05;
    float f = fract(vT * 2.0 - uTime * speed + vSeed * 13.0);
    float trail = pow(smoothstep(0.62, 1.0, f), 3.0);
    float near = smoothstep(8.2, 4.6, vDepth);

    vec3 base = mix(uDeep, uBlue, vSeed * 0.7 + near * 0.3);
    vec3 col = mix(base, uCyan, trail);
    col = mix(col, vec3(0.92, 0.97, 1.0), pow(trail, 8.0) * 0.7);

    float alpha = (0.05 + 0.06 * vSeed + trail * 0.75) * mix(0.35, 1.0, near);

    // Intro: each line traces itself along the knot behind a bright head,
    // fading in as it goes. Lines start staggered, so the knot builds up.
    float delay = vSeed * 0.35;
    float prog = clamp((uReveal - delay) / (1.0 - 0.35), 0.0, 1.0);
    prog = 1.0 - pow(1.0 - prog, 3.0);
    if (prog < 1.0) {
      float along = fract(vT - vSeed * 0.08);
      float drawn = 1.0 - smoothstep(prog - 0.015, prog, along);
      float head = drawn * smoothstep(prog - 0.08, prog, along);
      col = mix(col, mix(uCyan, vec3(0.92, 0.97, 1.0), head), head);
      alpha = (alpha + head * 0.35 * mix(0.35, 1.0, near)) * drawn * smoothstep(0.0, 0.3, prog);
    }
    gl_FragColor = vec4(col, alpha * vignette);
  }
`;

/* ------------------------------------------------------------------ */

/** How long the intro takes for the whole knot to finish drawing itself. */
const REVEAL_SECONDS = 3.2;

function Knot({ lineCount, animate }: { lineCount: number; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const motion = useRef({ spin: 0, px: 0, py: 0 });
  const geometry = useMemo(() => buildKnotLines(lineCount, 200), [lineCount]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: lineVertex,
        fragmentShader: lineFragment,
        uniforms: {
          uTime: { value: 8 },
          // Reduced motion skips the intro and shows the finished knot.
          uReveal: { value: animate ? 0 : 1 },
          uDeep: { value: new THREE.Color("#1a3f9e") },
          uBlue: { value: new THREE.Color("#377aff") },
          uCyan: { value: new THREE.Color("#66bdff") },
          uRes: { value: new THREE.Vector2(1, 1) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    // `animate` only seeds the intro's starting point; it never changes mid-life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    const mat = lines.current?.material as THREE.ShaderMaterial | undefined;
    if (!g || !mat) return;
    // Everything below is time-based, so motion stays identical at 30, 60 or 120 fps.
    const dt = Math.min(delta, 1 / 30);
    const m = motion.current;
    if (animate) {
      mat.uniforms.uReveal.value = Math.min(1, mat.uniforms.uReveal.value + dt / REVEAL_SECONDS);
      mat.uniforms.uTime.value += dt;
      m.spin += dt * 0.12; // constant spin, never lerped (lerping a moving target is what felt laggy)
    }
    const t = mat.uniforms.uTime.value;
    // Exponential smoothing for the mouse: ~90% of the way there in ~0.9s regardless of frame rate.
    const k = 1 - Math.exp(-dt * 2.6);
    m.px += (pointer.current.x - m.px) * k;
    m.py += (pointer.current.y - m.py) * k;
    g.rotation.y = m.spin + m.px * 0.45;
    g.rotation.x = 0.35 + Math.sin(t * 0.11) * 0.15 + m.py * 0.3;
    g.rotation.z = Math.sin(t * 0.05) * 0.2;
    state.gl.getDrawingBufferSize(mat.uniforms.uRes.value);
  });

  return (
    <group ref={group}>
      <lineSegments ref={lines} geometry={geometry} material={material} />
    </group>
  );
}

function AdaptiveDpr() {
  const setDpr = useThree((s) => s.setDpr);
  const stats = useRef({ frames: 0, time: 0, dropped: false });
  useFrame((_, delta) => {
    const s = stats.current;
    if (s.dropped) return;
    s.frames++;
    s.time += delta;
    if (s.frames === 90) {
      if (s.time / s.frames > 1 / 45) {
        setDpr(1);
        s.dropped = true;
      }
      s.frames = 0;
      s.time = 0;
    }
  });
  return null;
}

export default function TorusKnotScene({ reducedMotion }: { reducedMotion: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [lineCount] = useState(() => {
    if (typeof window === "undefined") return 1200;
    const small = window.matchMedia("(max-width: 768px)").matches;
    const cores = navigator.hardwareConcurrency ?? 4;
    return small ? 480 : cores <= 4 ? 850 : 1300;
  });

  // Stop rendering entirely when the hero is scrolled out of view.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={!visible ? "never" : reducedMotion ? "demand" : "always"}
        aria-hidden="true"
      >
        <Knot lineCount={lineCount} animate={!reducedMotion} />
        {!reducedMotion && <AdaptiveDpr />}
      </Canvas>
    </div>
  );
}
