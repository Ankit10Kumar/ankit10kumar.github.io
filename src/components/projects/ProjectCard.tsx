import { ArrowRight, ExternalLink, Lock } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/lib/content";
import { getTech } from "@/lib/content";
import { ProjectIllustration } from "./ProjectIllustration";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { TechIcon } from "@/components/ui/TechIcon";
import { GitHubIcon } from "@/components/ui/BrandIcons";

// Every listed project is a real production system (status is typed "production").
export function StatusBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-success">
      <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
      In production
    </span>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const href = `/projects/${project.slug}`;
  return (
    <SpotlightCard className="group flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_30px_80px_-30px_rgb(55_122_255/0.45)]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block border-b border-line">
        <ProjectIllustration kind={project.illustration} className="aspect-[400/220] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-col items-start gap-2.5">
          <p className="label-mono text-[11px] text-cyan">{project.kind}</p>
          <StatusBadge />
        </div>
        <h3 className="mt-3 text-xl font-semibold leading-snug">
          <Link href={href} className="after:absolute after:inset-0 after:z-0 focus-visible:outline-none [&:focus-visible]:after:rounded-[14px] [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-cyan">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{project.summary}</p>

        <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-line/70 py-4">
          {project.metrics.map((m) => (
            <div key={m.label}>
              <dt className="sr-only">{m.label}</dt>
              <dd className="font-display text-[15px] font-semibold leading-tight text-fg">{m.value}</dd>
              <dd className="mt-0.5 text-[11.5px] leading-snug text-subtle">{m.label}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Tech stack">
          {project.tech.map((t) => (
            <li key={t} title={getTech(t).name} className="grid size-8 place-items-center rounded-lg border border-line bg-elevated/60">
              <TechIcon id={t} size={16} />
              <span className="sr-only">{getTech(t).name}</span>
            </li>
          ))}
        </ul>

        <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6 text-sm">
          <Link href={href} className="inline-flex items-center gap-1.5 font-medium text-bright transition hover:text-cyan">
            Read case study
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <span className="ml-auto flex items-center gap-3 text-muted">
            {project.links.repo ? (
              <a href={project.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-fg">
                <GitHubIcon className="size-4" />
                Code
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-subtle">
                <Lock className="size-3.5" aria-hidden="true" />
                {project.links.note}
              </span>
            )}
            {project.links.demo && (
              <a href={project.links.demo.startsWith("#") ? `/${project.links.demo}` : project.links.demo} className="inline-flex items-center gap-1.5 transition hover:text-fg">
                <ExternalLink className="size-4" aria-hidden="true" />
                Demo
              </a>
            )}
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}
