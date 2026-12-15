import type { ReactNode } from "react";
import type { IllustrationKind } from "@/lib/content";
import { cn } from "@/lib/cn";

/* Hand-drawn architecture sketches, one per project. Pure SVG, no JS. */

const C = { blue: "#377AFF", bright: "#579AFF", cyan: "#66BDFF", green: "#48DFA0", warn: "#FF9F43", line: "#2E3749", fg: "#F6F8FF", muted: "#ABB3C4" };

function Box({ x, y, w, h, label, sub, accent = C.bright, glow }: { x: number; y: number; w: number; h: number; label: string; sub?: string; accent?: string; glow?: boolean }) {
  return (
    <g>
      {glow && <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={12} fill={accent} opacity={0.08} />}
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#0D111A" stroke={accent} strokeOpacity={0.55} />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -2 : 4)} textAnchor="middle" fontSize={11} fontFamily="var(--font-dm-mono)" fill={C.fg}>
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 11} textAnchor="middle" fontSize={8.5} fontFamily="var(--font-dm-mono)" fill={C.muted} opacity={0.8}>
          {sub}
        </text>
      )}
    </g>
  );
}

function Edge({ d, color = C.cyan, flow = true }: { d: string; color?: string; flow?: boolean }) {
  return (
    <g fill="none">
      <path d={d} stroke={C.line} strokeWidth={1.25} />
      {flow && <path d={d} stroke={color} strokeWidth={1.5} className="flow-line" strokeLinecap="round" />}
    </g>
  );
}

function Dot({ cx, cy, r = 3, color = C.cyan }: { cx: number; cy: number; r?: number; color?: string }) {
  return <circle cx={cx} cy={cy} r={r} fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />;
}

const scenes: Record<IllustrationKind, ReactNode> = {
  gateway: (
    <>
      {[50, 90, 130, 170].map((y) => (
        <Dot key={y} cx={28} cy={y} r={4} color={C.bright} />
      ))}
      {[50, 90, 130, 170].map((y) => (
        <Edge key={y} d={`M32 ${y} C 60 ${y}, 60 110, 82 110`} />
      ))}
      <Box x={82} y={92} w={58} h={36} label="LB" sub="L4" accent={C.muted} />
      {[44, 110, 176].map((y, i) => (
        <g key={y}>
          <Edge d={`M140 110 C 160 110, 160 ${y}, 180 ${y}`} />
          <Box x={180} y={y - 18} w={86} h={36} label={`ws-pod-${i + 1}`} sub="3.4K conns" glow={i === 1} />
          <Edge d={`M266 ${y} C 286 ${y}, 286 110, 300 110`} color={C.green} />
        </g>
      ))}
      <Box x={300} y={82} w={80} h={56} label="Redis" sub="pub/sub fan-out" accent={C.green} glow />
    </>
  ),
  queue: (
    <>
      <Box x={18} y={92} w={64} h={36} label="API" sub="enqueue" />
      <Edge d="M82 110 H 112" />
      <rect x={112} y={86} width={112} height={48} rx={8} fill="#0D111A" stroke={C.cyan} strokeOpacity={0.5} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={120 + i * 16.5} y={96} width={12} height={28} rx={3} fill={i < 4 ? C.blue : C.line} opacity={i < 4 ? 0.35 + i * 0.15 : 1} />
      ))}
      <text x={168} y={150} textAnchor="middle" fontSize={9} fontFamily="var(--font-dm-mono)" fill={C.muted}>
        rabbitmq · priority queues
      </text>
      {[50, 110, 170].map((y, i) => (
        <g key={y}>
          <Edge d={`M224 110 C 244 110, 244 ${y}, 264 ${y}`} color={C.green} />
          <Box x={264} y={y - 16} w={74} h={32} label={`worker-${i + 1}`} accent={C.green} />
          <Edge d={`M338 ${y} C 350 ${y}, 350 110, 360 110`} flow={false} />
        </g>
      ))}
      <Dot cx={366} cy={110} r={6} color={C.green} />
      <Edge d="M168 134 V 190 H 220" color={C.warn} />
      <Box x={220} y={176} w={56} h={28} label="DLQ" accent={C.warn} />
    </>
  ),
  pipeline: (
    <>
      {[
        { x: 14, l: "event", s: "consult.done" },
        { x: 106, l: "STT", s: "transcribe" },
        { x: 198, l: "LLM", s: "review" },
        { x: 290, l: "findings", s: "schema v3" },
      ].map((b, i) => (
        <g key={b.l}>
          <Box x={b.x} y={88} w={78} h={44} label={b.l} sub={b.s} accent={i === 2 ? C.cyan : C.bright} glow={i === 2} />
          {i < 3 && <Edge d={`M${b.x + 78} 110 H ${b.x + 92}`} />}
        </g>
      ))}
      {/* waveform into STT */}
      <path d="M110 60 l6 -10 l6 20 l6 -26 l6 30 l6 -18 l6 12 l6 -8 l6 4 l6 -2" fill="none" stroke={C.cyan} strokeWidth={1.4} opacity={0.7} />
      <Edge d="M329 132 V 170 H 260" color={C.green} />
      <Box x={196} y={158} w={64} h={28} label="review" accent={C.green} />
      <Edge d="M329 132 V 170 H 334" color={C.bright} flow={false} />
      <Box x={334} y={158} w={58} h={28} label="olap" accent={C.muted} />
    </>
  ),
};

export function ProjectIllustration({ kind, className }: { kind: IllustrationKind; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-bg", className)}>
      <div className="grid-bg absolute inset-0 opacity-50 [background-size:24px_24px]" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgb(55_122_255/0.16),transparent_70%)]" aria-hidden="true" />
      <svg viewBox="0 0 400 220" className="relative h-full w-full" role="img" aria-label={`Architecture sketch: ${kind}`}>
        {scenes[kind]}
      </svg>
    </div>
  );
}
