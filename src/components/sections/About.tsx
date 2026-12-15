import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { profile } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Counter } from "@/components/ui/Counter";

/* One accent per stat so the four numbers don't read as a single block. */
const ACCENTS = {
  blue: { text: "from-primary to-bright", icon: "group-hover:text-bright", glow: "rgb(55 122 255 / 0.16)" },
  cyan: { text: "from-bright to-cyan", icon: "group-hover:text-cyan", glow: "rgb(102 189 255 / 0.16)" },
  green: { text: "from-[#2ab57c] to-success", icon: "group-hover:text-success", glow: "rgb(72 223 160 / 0.14)" },
  amber: { text: "from-[#ff7a45] to-warn", icon: "group-hover:text-warn", glow: "rgb(255 159 67 / 0.14)" },
} as const;
type Accent = keyof typeof ACCENTS;

/* How far along each "now" topic is. */
const STAGES = {
  Learning: { chip: "border-bright/30 bg-bright/[0.08] text-bright", dot: "bg-bright" },
  Prototyping: { chip: "border-success/30 bg-success/[0.08] text-success", dot: "bg-success" },
} as const;
type Stage = keyof typeof STAGES;

export function About() {
  const { about } = profile;
  return (
    <section id="about" aria-labelledby="about-heading" className="section-y relative">
      <div className="container-page">
        <SectionHeader
          id="about-heading"
          index="01"
          eyebrow="About"
          title={
            <>
              Engineer for the parts <span className="text-muted">users never see.</span>
            </>
          }
        />

        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          {/* Story */}
          <Reveal delay={0.05} className="space-y-5 text-lg leading-relaxed text-muted lg:pt-9">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="first:text-xl first:text-fg">
                {p}
              </p>
            ))}
          </Reveal>

          {/* Philosophy */}
          <Reveal delay={0.1}>
            <h3 className="label-mono mb-4 text-subtle">Engineering philosophy</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {about.philosophy.map((item, i) => (
                <li key={item.title} className="card h-full p-5">
                  <span className="font-mono text-xs text-cyan">0{i + 1}</span>
                  <h4 className="mt-3 text-base font-semibold">{item.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Impact + now */}
        <div className="mt-16 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <Reveal as="div" delay={0.05}>
            <ul className="grid h-full grid-cols-2 overflow-hidden rounded-[14px] border border-line bg-line [&>li]:bg-surface" style={{ gap: 1 }}>
              {about.stats.map((s) => {
                const a = ACCENTS[s.accent as Accent] ?? ACCENTS.blue;
                return (
                  <li key={s.label} className="relative">
                    <Link
                      href={s.href}
                      className="group relative flex h-full flex-col gap-2.5 overflow-hidden p-5 transition-colors duration-300 hover:bg-elevated focus-visible:-outline-offset-2 md:p-7"
                    >
                      {/* Accent glow that blooms on hover */}
                      <span
                        className="pointer-events-none absolute -left-10 -top-16 size-52 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                        style={{ background: a.glow }}
                        aria-hidden="true"
                      />
                      <span className="relative flex items-start justify-between gap-3">
                        <span className={`bg-gradient-to-r bg-clip-text font-display text-[clamp(2.25rem,4.5vw,3.25rem)] font-bold leading-none tracking-[-0.04em] text-transparent ${a.text}`}>
                          <Counter value={s.value} suffix={s.suffix} />
                        </span>
                        <ArrowUpRight
                          className={`mt-1 size-4 shrink-0 text-subtle transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${a.icon}`}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="relative mt-1.5 text-[15px] font-medium leading-snug text-fg/90">{s.label}</span>
                      <span className="relative text-sm leading-snug text-subtle">{s.context}</span>
                      <span className="sr-only"> {s.cta}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="card flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h3 className="flex items-center gap-2 font-mono text-sm text-fg">
                <span className="text-cyan">~/</span>now.md
              </h3>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-subtle">
                <span className="size-1.5 rounded-full bg-success shadow-[0_0_8px_rgb(72_223_160)]" aria-hidden="true" />
                updated {about.nowUpdated}
              </span>
            </div>
            <div className="flex flex-1 flex-col px-5 py-5">
              <p className="label-mono text-subtle">Currently exploring</p>
              <ul className="mt-4 flex flex-1 flex-col divide-y divide-line/70">
                {about.exploring.map((x) => {
                  const st = STAGES[x.stage as Stage] ?? STAGES.Learning;
                  return (
                    <li key={x.topic} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="flex-1 text-[15px] text-fg/90">{x.topic}</span>
                      <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10.5px] ${st.chip}`}>
                        <span className={`size-1.5 rounded-full ${st.dot}`} aria-hidden="true" />
                        {x.stage}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <Link
              href="#contact"
              className="group flex items-center justify-between gap-3 border-t border-line bg-elevated/40 px-5 py-3.5 text-sm text-muted transition-colors hover:bg-elevated hover:text-fg"
            >
              Want to compare notes on any of these?
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-bright transition-colors group-hover:text-cyan">
                Let&apos;s talk
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
