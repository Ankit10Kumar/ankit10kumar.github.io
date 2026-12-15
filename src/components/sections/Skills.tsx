"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState, type CSSProperties } from "react";
import { getProject, getTech, skillCategories, skills, type Skill } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TechIcon } from "@/components/ui/TechIcon";
import { Dialog } from "@/components/ui/Dialog";
import { cn } from "@/lib/cn";

const levelStyle: Record<string, string> = {
  "Daily driver": "text-success",
  Production: "text-bright",
  Familiar: "text-muted",
  Exploring: "text-warn",
};

// Two marquee rows: what I write, and what it runs on.
const rowA = skills.filter((s) => s.category === "languages" || s.category === "backend");
const rowB = skills.filter((s) => s.category !== "languages" && s.category !== "backend");

export function Skills() {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Skill | null>(null);
  const viaKeyboard = useRef(false);

  const open = useCallback((s: Skill, keyboard: boolean) => {
    viaKeyboard.current = keyboard;
    setSelected(s);
  }, []);

  // The dialog returns focus to the card that opened it. Keyboard users keep
  // it (and the row stays paused for them); after a mouse click we drop it so
  // the marquee resumes.
  const close = useCallback(() => {
    setSelected(null);
    if (!viaKeyboard.current) requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.blur());
  }, []);

  const filtered = useMemo(() => skills.filter((s) => s.category === filter), [filter]);
  const counts = useMemo(() => Object.fromEntries(skillCategories.map((c) => [c.id, c.id === "all" ? skills.length : skills.filter((s) => s.category === c.id).length])), []);

  return (
    <section id="skills" aria-labelledby="skills-heading" className="section-y relative overflow-hidden border-t border-line/60">
      <div className="container-page">
        <SectionHeader
          id="skills-heading"
          index="02"
          eyebrow="Technical skills"
          title="The toolbox, tested in production."
          description="Tap any technology to see how I've used it in production and the projects it powered."
        />

        <div role="group" aria-label="Filter skills by category" className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {skillCategories.map((c) => {
            const active = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(c.id)}
                className={cn(
                  "relative shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active ? "border-bright/50 text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {active && (
                  <motion.span layoutId="skill-filter" className="absolute inset-0 rounded-full bg-primary/15" transition={{ type: "spring", stiffness: 400, damping: 34 }} aria-hidden="true" />
                )}
                <span className="relative">
                  {c.label}
                  <span className="ml-1.5 font-mono text-xs text-subtle">{counts[c.id]}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {filter === "all" ? (
          <motion.div key="marquee" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="flex flex-col gap-4">
            <MarqueeRow items={rowA} label="Languages and frameworks" onSelect={open} />
            <MarqueeRow items={rowB} label="Databases, cloud, DevOps and tools" onSelect={open} reverse />
          </motion.div>
        ) : (
          <motion.div key={filter} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="container-page">
            <ul className="flex flex-wrap gap-4">
              {filtered.map((s, i) => (
                <motion.li key={s.tech} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                  <SkillCard skill={s} onSelect={open} />
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={!!selected} onClose={close} labelledBy="skill-dialog-title">
        {selected && <SkillDetail skill={selected} />}
      </Dialog>
    </section>
  );
}

/**
 * Infinite horizontal row. The list is rendered twice and the track slides by
 * exactly one copy (-50%), so the loop is seamless. Pauses on hover/focus;
 * with reduced motion it becomes a manually scrollable row.
 */
function MarqueeRow({ items, label, onSelect, reverse }: { items: Skill[]; label: string; onSelect: (s: Skill, keyboard: boolean) => void; reverse?: boolean }) {
  return (
    <div
      className="marquee group/marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)] motion-reduce:no-scrollbar motion-reduce:overflow-x-auto"
      style={{ "--duration": `${items.length * 3.2}s` } as CSSProperties}
    >
      <ul aria-label={label} className={cn("marquee-track flex w-max gap-4 py-3", reverse && "marquee-reverse")}>
        {[...items, ...items].map((s, i) => {
          const clone = i >= items.length;
          return (
            <li key={`${s.tech}-${i}`} aria-hidden={clone || undefined} className={cn("shrink-0", clone && "motion-reduce:hidden")}>
              <SkillCard skill={s} onSelect={onSelect} tabIndex={clone ? -1 : undefined} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SkillCard({ skill, onSelect, tabIndex }: { skill: Skill; onSelect: (s: Skill, keyboard: boolean) => void; tabIndex?: number }) {
  const t = getTech(skill.tech);
  return (
    <button
      type="button"
      tabIndex={tabIndex}
      onClick={(e) => onSelect(skill, e.detail === 0)}
      style={{ "--brand": t.color } as CSSProperties}
      className="group relative flex h-[148px] w-[152px] flex-col items-center justify-center gap-3.5 overflow-hidden rounded-[14px] border border-line bg-surface p-4 text-center transition-[transform,border-color,box-shadow,background-color] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-[color-mix(in_oklab,var(--brand)_45%,transparent)] hover:bg-elevated hover:shadow-[0_18px_50px_-18px_color-mix(in_oklab,var(--brand)_70%,transparent)] focus-visible:-translate-y-1 sm:h-[156px] sm:w-[168px]"
      aria-haspopup="dialog"
      aria-label={`${t.name}: ${skill.level}. Show details`}
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_80%_at_50%_0%,color-mix(in_oklab,var(--brand)_22%,transparent),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden="true"
      />
      <TechIcon id={skill.tech} size={42} className="relative transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:-rotate-3 group-hover:scale-110" />
      <span className="relative">
        <span className="block text-sm font-medium text-fg">{t.name}</span>
        <span className={cn("mt-1 block font-mono text-[10.5px] uppercase tracking-wider", levelStyle[skill.level] ?? "text-subtle")}>{skill.level}</span>
      </span>
    </button>
  );
}

function SkillDetail({ skill }: { skill: Skill }) {
  const t = getTech(skill.tech);
  const category = skillCategories.find((c) => c.id === skill.category)?.label;
  const related = skill.projects.map(getProject).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="grid size-16 place-items-center rounded-2xl border border-line bg-elevated" style={{ boxShadow: `0 12px 40px -14px ${t.color}` }}>
          <TechIcon id={skill.tech} size={36} />
        </div>
        <div>
          <h3 id="skill-dialog-title" className="text-2xl font-bold">
            {t.name}
          </h3>
          <p className="mt-1 font-mono text-xs text-subtle">
            {category} · <span className={levelStyle[skill.level]}>{skill.level}</span>
          </p>
        </div>
      </div>

      <h4 className="label-mono mt-7 text-subtle">Practical applications</h4>
      <ul className="mt-3 space-y-2.5">
        {skill.uses.map((u) => (
          <li key={u} className="flex gap-3 text-[15px] text-fg/90">
            <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            {u}
          </li>
        ))}
      </ul>

      <h4 className="label-mono mt-7 text-subtle">Related projects</h4>
      {related.length ? (
        <ul className="mt-3 space-y-2">
          {related.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="group flex items-center justify-between rounded-xl border border-line bg-elevated/50 px-4 py-3 transition hover:border-bright/40">
                <span>
                  <span className="block text-sm font-medium">{p.title}</span>
                  <span className="block font-mono text-xs text-subtle">{p.context}</span>
                </span>
                <ArrowUpRight className="size-4 text-muted transition group-hover:text-cyan" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">Used across day-to-day work rather than a single featured project.</p>
      )}
    </div>
  );
}
