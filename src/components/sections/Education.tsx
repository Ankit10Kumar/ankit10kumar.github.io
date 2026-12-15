"use client";

import { motion } from "framer-motion";
import { Binary, Cpu, Database, GraduationCap, MapPin, Network, TrendingUp, Trophy, type LucideIcon } from "lucide-react";
import { education } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

const icons: Record<string, LucideIcon> = { binary: Binary, network: Network, database: Database, cpu: Cpu, trophy: Trophy, trend: TrendingUp };

export function Education() {
  const { degrees, achievements } = education;
  return (
    <section id="education" aria-labelledby="education-heading" className="section-y relative border-t border-line/60">
      <div className="container-page">
        <SectionHeader
          id="education-heading"
          index="06"
          eyebrow="Education & recognition"
          title="Foundations."
          description="Computer science fundamentals, put to work in production every day."
        />

        <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
          {degrees.map((d) => {
            const years = Array.from({ length: d.end - d.start + 1 }, (_, i) => d.start + i);
            return (
              <Reveal key={d.institution} className="card relative overflow-hidden">
                <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />

                <div className="relative p-6 md:p-8">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-line bg-elevated text-cyan shadow-[inset_0_0_24px_-12px_rgb(102_189_255)]">
                      <GraduationCap className="size-7" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl font-semibold leading-snug md:text-2xl">{d.degree}</h3>
                      <p className="mt-0.5 text-lg text-gradient font-display font-semibold">{d.field}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                        <span>
                          {d.institution} <span className="text-subtle">({d.short})</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-subtle">
                          <MapPin className="size-3.5" aria-hidden="true" />
                          {d.location}
                        </span>
                      </p>
                    </div>
                    <div className="order-first basis-full sm:order-none sm:basis-auto">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 font-mono text-[11px] text-success">
                        <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                        Graduated {d.end}
                      </span>
                    </div>
                  </div>

                  {/* Year track */}
                  <div className="mt-8" aria-label={`${d.start} to ${d.end}`}>
                    <div className="relative h-px bg-line">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, margin: "-10%" }}
                        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 origin-left bg-gradient-to-r from-primary via-bright to-cyan shadow-[0_0_10px_rgb(102_189_255/0.6)]"
                      />
                    </div>
                    <ol className="mt-0 flex justify-between">
                      {years.map((y, i) => (
                        <li key={y} className="flex flex-col items-center gap-2 first:items-start last:items-end">
                          <span
                            className={
                              i === years.length - 1
                                ? "-mt-[5px] size-[9px] rounded-full bg-cyan shadow-[0_0_10px_rgb(102_189_255)]"
                                : "-mt-[4px] size-[7px] rounded-full border border-bright bg-bg"
                            }
                            aria-hidden="true"
                          />
                          <span className={i === years.length - 1 ? "font-mono text-xs text-fg" : "font-mono text-xs text-subtle"}>{y}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {/* Coursework */}
                <div className="relative border-t border-line bg-bg/30 p-6 md:p-8">
                  <h4 className="label-mono text-subtle">Core coursework · where it shows up today</h4>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {d.coursework.map((c) => {
                      const Icon = icons[c.icon] ?? Binary;
                      return (
                        <li key={c.name} className="group flex gap-3.5 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-bright/40 hover:bg-elevated">
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-elevated text-bright transition-colors group-hover:text-cyan">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block text-[15px] font-medium text-fg">{c.name}</span>
                            <span className="mt-1 block text-[13px] leading-relaxed text-muted">{c.applied}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Reveal>
            );
          })}

          {/* Recognition */}
          <div className="flex flex-col gap-4">
            {achievements.map((a, i) => {
              const Icon = icons[a.icon] ?? Trophy;
              return (
                <Reveal key={a.title} delay={0.08 + i * 0.08} className="card group relative flex flex-1 flex-col justify-between overflow-hidden p-6 md:p-7">
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-warn/10 blur-3xl transition-opacity duration-500 group-hover:opacity-150"
                    aria-hidden="true"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="label-mono text-subtle">Recognition</span>
                    <span className="grid size-9 place-items-center rounded-lg border border-warn/25 bg-warn/10 text-warn">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="relative mt-8">
                    <p className="font-display text-[clamp(2.5rem,5vw,3.5rem)] font-bold leading-none tracking-[-0.04em] text-fg">{a.metric}</p>
                    <p className="mt-3 text-base font-semibold text-fg">{a.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{a.detail}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
