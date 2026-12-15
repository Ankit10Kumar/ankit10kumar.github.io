import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/content";

/*
 * Shared pieces for the generated social-share images (opengraph-image /
 * twitter-image). Rendered by next/og (Satori): flexbox only, inline styles,
 * and fonts must be TTF/OTF/WOFF, so the site's display faces are vendored
 * here as TTF.
 */

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  bg: "#06080D",
  surface: "#0D111A",
  line: "#222938",
  primary: "#377AFF",
  bright: "#579AFF",
  cyan: "#66BDFF",
  fg: "#F6F8FF",
  muted: "#ABB3C4",
  subtle: "#6B7387",
  success: "#48DFA0",
};

const dir = join(process.cwd(), "src/app/_og");
const [grotesk500, grotesk700, mono400] = await Promise.all([
  readFile(join(dir, "SpaceGrotesk-Medium.ttf")),
  readFile(join(dir, "SpaceGrotesk-Bold.ttf")),
  readFile(join(dir, "DMMono-Regular.ttf")),
]);

export const ogFonts = [
  { name: "Space Grotesk", data: grotesk500, weight: 500 as const, style: "normal" as const },
  { name: "Space Grotesk", data: grotesk700, weight: 700 as const, style: "normal" as const },
  { name: "DM Mono", data: mono400, weight: 400 as const, style: "normal" as const },
];

export const siteHost = new URL(siteUrl).host;

/* ---------- Torus-knot line art (echoes the hero's WebGL knot) ---------- */

type V3 = [number, number, number];
const knot = (t: number): V3 => {
  // (2,3) torus knot
  const r = 2 + Math.cos(3 * t);
  return [r * Math.cos(2 * t), r * Math.sin(2 * t), -Math.sin(3 * t)];
};
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/**
 * SVG of the knot drawn as a tube of thin strands, like the hero's line
 * field, returned as a data URI for an <img>.
 */
function knotSvg(px: number, strands: number, opacity: number) {
  const steps = 260;
  const tube = 0.42;
  const rotX = 0.55;
  const rotY = -0.35;
  const cx = Math.cos(rotX), sx = Math.sin(rotX), cy = Math.cos(rotY), sy = Math.sin(rotY);
  const project = ([x, y, z]: V3) => {
    // rotate around Y, then X, then orthographic projection
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cx - z1 * sx;
    return [px / 2 + x1 * (px / 7.4), px / 2 + y2 * (px / 7.4)];
  };

  const paths: string[] = [];
  for (let k = 0; k < strands; k++) {
    const phi = (k / strands) * Math.PI * 2;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const p = knot(t);
      const tangent = norm(sub(knot(t + 0.001), knot(t - 0.001)));
      // A stable frame around the tube: binormal from tangent × Z.
      const b = norm(cross(tangent, [0, 0, 1]));
      const n = cross(b, tangent);
      const q: V3 = [
        p[0] + tube * (Math.cos(phi) * n[0] + Math.sin(phi) * b[0]),
        p[1] + tube * (Math.cos(phi) * n[1] + Math.sin(phi) * b[1]),
        p[2] + tube * (Math.cos(phi) * n[2] + Math.sin(phi) * b[2]),
      ];
      const [X, Y] = project(q);
      d += `${i ? "L" : "M"}${X.toFixed(1)} ${Y.toFixed(1)}`;
    }
    paths.push(`<path d="${d}"/>`);
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${C.cyan}"/><stop offset="0.55" stop-color="${C.bright}"/><stop offset="1" stop-color="${C.primary}"/>` +
    `</linearGradient></defs>` +
    `<g fill="none" stroke="url(#g)" stroke-width="1" stroke-opacity="${opacity}">${paths.join("")}</g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/* ---------- Deterministic dust specks ---------- */

function dust(count: number, seed: number) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: count }, () => ({
    x: rand() * OG_SIZE.width,
    y: rand() * OG_SIZE.height,
    size: rand() < 0.15 ? 3 : 2,
    opacity: 0.15 + rand() * 0.45,
    white: rand() < 0.35,
  }));
}

/* ---------- Frame ---------- */

export function OgFrame({ children, knotSize = 640, knotOpacity = 0.5 }: { children: ReactNode; knotSize?: number; knotOpacity?: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: C.bg,
        // Glows painted on the frame itself (separate rounded divs get clipped by Satori).
        backgroundImage: "radial-gradient(circle at 80% 40%, rgba(55,122,255,0.28) 0%, rgba(55,122,255,0) 48%), radial-gradient(circle at 0% 100%, rgba(102,189,255,0.10) 0%, rgba(102,189,255,0) 40%)",
        fontFamily: "Space Grotesk",
        color: C.fg,
        overflow: "hidden",
      }}
    >
      {/* Dust */}
      {dust(110, 7).map((d, i) => (
        <div key={i} style={{ position: "absolute", left: d.x, top: d.y, width: d.size, height: d.size, borderRadius: 9999, background: d.white ? "#DCE8FF" : C.bright, opacity: d.opacity, display: "flex" }} />
      ))}
      {/* Knot */}
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og, not shown in a browser */}
      <img src={knotSvg(knotSize, 34, knotOpacity)} width={knotSize} height={knotSize} alt="" style={{ position: "absolute", right: -70, top: (OG_SIZE.height - knotSize) / 2 }} />
      {/* Bottom hairline */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: `linear-gradient(90deg, ${C.primary}, ${C.cyan}, rgba(102,189,255,0))`, display: "flex" }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "64px 72px 60px" }}>{children}</div>
    </div>
  );
}

/** "AK." mark + site host, top row of every card. */
export function OgHeader({ right }: { right?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "flex-end", fontSize: 34, fontWeight: 700, letterSpacing: -2 }}>
        AK
        <div style={{ width: 11, height: 11, borderRadius: 9999, marginLeft: 2, marginBottom: 8, background: `linear-gradient(135deg, ${C.primary}, ${C.cyan})`, display: "flex" }} />
      </div>
      {right ?? <div style={{ display: "flex", fontFamily: "DM Mono", fontSize: 22, color: C.muted }}>{siteHost}</div>}
    </div>
  );
}
