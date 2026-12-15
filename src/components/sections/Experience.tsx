"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, type MotionValue } from "framer-motion";
import { Briefcase, ChevronDown, MapPin } from "lucide-react";
import { useRef, useState, type RefObject } from "react";
import { experience, type Experience as Exp } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { TechBadge } from "@/components/ui/TechIcon";
import { cn } from "@/lib/cn";

export function Experience() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="experience" aria-labelledby="experience-heading" className="section-y relative border-t border-line/60">
      <div className="container-page">
        <SectionHeader
          id="experience-heading"
          index="03"
          eyebrow="Experience"
          title="Shipping software people rely on."
          description="Production ownership from first commit to on-call. Expand a role for the full picture."
        />

        <ol ref={ref} className="relative ml-[11px] md:ml-[calc(180px+11px)]">
          {/* Timeline rail + scroll-linked progress */}
          <span className="absolute bottom-0 left-0 top-2 w-px -translate-x-1/2 bg-line" aria-hidden="true" />
          <motion.span
            style={{ scaleY: progress }}
            className="absolute bottom-0 left-0 top-2 w-px origin-top -translate-x-1/2 bg-gradient-to-b from-cyan via-bright to-primary shadow-[0_0_12px_rgb(102_189_255/0.7)]"
            aria-hidden="true"
          />
          {experience.map((job, i) => (
            <TimelineItem key={job.id} job={job} index={i} progress={progress} listRef={ref} />
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Rail starts 8px (top-2) below the list's top; nodes are 22px, also at top-2 of their item. */
const RAIL_TOP = 8;
const NODE_HALF = 11;

function TimelineItem({ job, index, progress, listRef }: { job: Exp; index: number; progress: MotionValue<number>; listRef: RefObject<HTMLOListElement | null> }) {
  const [open, setOpen] = useState(index === 0);
  const [lit, setLit] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);
  const current = job.end === "Present";
  const panelId = `exp-${job.id}-details`;

  // Light the node once the glowing line's tip reaches its centre. Measured on
  // every change, so it stays right when a role above expands or collapses.
  useMotionValueEvent(progress, "change", (v) => {
    const list = listRef.current;
    const item = itemRef.current;
    if (!list || !item) return;
    const tip = v * (list.offsetHeight - RAIL_TOP);
    const reached = tip >= item.offsetTop + NODE_HALF - 4;
    if (reached !== lit) setLit(reached);
  });

  return (
    <li ref={itemRef} className="relative pb-12 pl-8 last:pb-0 md:pl-12">
      {/* Node */}
      <span
        className={cn(
          "absolute left-0 top-2 grid size-[22px] -translate-x-1/2 place-items-center rounded-full border bg-bg transition-[border-color,box-shadow] duration-500",
          lit ? "border-cyan/70 shadow-[0_0_18px_-2px_rgb(102_189_255/0.75)]" : "border-line-strong",
        )}
        aria-hidden="true"
      >
        <span
          className={cn(
            "size-2 rounded-full transition-[background-color,box-shadow,transform] duration-500",
            lit ? "scale-110 bg-cyan shadow-[0_0_12px_rgb(102_189_255)]" : "bg-subtle",
          )}
        />
        {/* One-off pulse as the line arrives */}
        <AnimatePresence>
          {lit && (
            <motion.span
              key="pulse"
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: 2.3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 rounded-full border border-cyan"
            />
          )}
        </AnimatePresence>
      </span>

      {/* Dates (left gutter on desktop) */}
      <p
        className={cn(
          "mb-3 font-mono text-xs transition-colors duration-500 md:absolute md:-left-[calc(180px+11px)] md:top-2.5 md:mb-0 md:w-[160px] md:text-right",
          lit ? "text-fg/90" : "text-subtle",
        )}
      >
        {job.start} — <span className={current ? "text-success" : undefined}>{job.end}</span>
      </p>

      <Reveal>
        <article className="card overflow-hidden">
          <div className="p-5 md:p-7">
            <header className="flex flex-wrap items-start gap-4">
              <div
                className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-elevated font-display text-base font-bold"
                style={{ color: job.logoColor, boxShadow: `inset 0 0 24px -12px ${job.logoColor}` }}
                aria-hidden="true"
              >
                {job.logo}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-semibold leading-tight">{job.title}</h3>
                <p className="mt-1 text-[15px] text-muted">
                  <span className="text-fg">{job.company}</span>
                  {job.legalName && <span className="text-subtle"> · {job.legalName}</span>}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-subtle">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3" aria-hidden="true" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="size-3" aria-hidden="true" />
                    {job.type}
                  </span>
                </p>
              </div>
            </header>

            <p className="mt-5 text-[15px] text-muted">{job.summary}</p>

            <ul className="mt-5 grid grid-cols-3 gap-2">
              {job.highlights.map((h) => (
                <li key={h.label} className="rounded-xl border border-line bg-bg/40 px-2.5 py-3 sm:px-3">
                  <p className="font-display text-[15px] font-bold leading-tight tracking-tight text-fg sm:text-lg md:text-xl">{h.metric}</p>
                  <p className="mt-0.5 text-xs leading-snug text-subtle">{h.label}</p>
                </li>
              ))}
            </ul>

            <ul className="mt-5 space-y-2.5">
              {job.bullets.map((b) => (
                <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-fg/85">
                  <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-bright" aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={panelId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <ul className="space-y-2.5 pt-2.5">
                    {job.details.map((d) => (
                      <li key={d} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                        <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-line-strong" aria-hidden="true" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {job.tech.map((t) => (
                <TechBadge key={t} id={t} />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={panelId}
            className="flex w-full items-center justify-center gap-2 border-t border-line bg-elevated/40 py-3 text-sm text-muted transition hover:bg-elevated hover:text-fg"
          >
            {open ? "Show less" : `Show ${job.details.length} more achievements`}
            <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} aria-hidden="true" />
          </button>
        </article>
      </Reveal>
    </li>
  );
}
