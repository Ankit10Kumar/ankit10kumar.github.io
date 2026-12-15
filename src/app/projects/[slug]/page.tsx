import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Lock } from "lucide-react";
import { getProject, profile, projects } from "@/lib/content";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProjectIllustration } from "@/components/projects/ProjectIllustration";
import { StatusBadge } from "@/components/projects/ProjectCard";
import { TechBadge } from "@/components/ui/TechIcon";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { Reveal } from "@/components/ui/Reveal";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const title = `${p.title} — case study`;
  const url = `/projects/${p.slug}`;
  // A page-level openGraph/twitter object replaces the layout's rather than
  // merging with it, so restate the site-wide fields here.
  return {
    title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description: p.summary, siteName: profile.name, locale: "en_US" },
    twitter: { card: "summary_large_image", title, description: p.summary },
  };
}

const toc = [
  { id: "problem", label: "Problem" },
  { id: "architecture", label: "Architecture" },
  { id: "decisions", label: "Technical decisions" },
  { id: "implementation", label: "Implementation" },
  { id: "challenges", label: "Challenges" },
  { id: "performance", label: "Performance" },
  { id: "lessons", label: "Lessons learned" },
];

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const cs = project.caseStudy;
  const idx = projects.findIndex((p) => p.slug === slug);
  const next = projects[(idx + 1) % projects.length];

  return (
    <>
      <Navbar />
      <main id="main" className="pt-24 md:pt-28">
        <article className="container-page">
          <Link href="/#projects" className="inline-flex items-center gap-2 font-mono text-sm text-muted transition hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden="true" />
            All projects
          </Link>

          <header className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
            <Reveal>
              <div className="flex flex-wrap items-center gap-3">
                <p className="label-mono text-cyan">{project.kind}</p>
                <StatusBadge />
              </div>
              <h1 className="mt-4 text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.04em]">{project.title}</h1>
              <p className="mt-3 font-mono text-sm text-subtle">{project.context}</p>
              <p className="mt-6 text-lg leading-relaxed text-muted">{project.summary}</p>
              <div className="mt-6 flex flex-wrap gap-1.5">
                {project.tech.map((t) => (
                  <TechBadge key={t} id={t} />
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {project.links.repo ? (
                  <ButtonLink href={project.links.repo} variant="secondary">
                    <GitHubIcon className="size-4" />
                    View repository
                  </ButtonLink>
                ) : (
                  <span className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-dashed border-line px-4 text-sm text-subtle">
                    <Lock className="size-4" aria-hidden="true" />
                    {project.links.note}
                  </span>
                )}
                {project.links.demo && (
                  <ButtonLink href={project.links.demo.startsWith("#") ? `/${project.links.demo}` : project.links.demo}>
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Live demo
                  </ButtonLink>
                )}
              </div>
            </Reveal>
            <Reveal delay={0.1} className="card overflow-hidden">
              <ProjectIllustration kind={project.illustration} className="aspect-[400/220]" />
            </Reveal>
          </header>

          <dl className="mt-12 grid grid-cols-1 overflow-hidden rounded-[14px] border border-line bg-line sm:grid-cols-3 [&>div]:bg-surface" style={{ gap: 1 }}>
            {project.metrics.map((m) => (
              <div key={m.label} className="p-6">
                <dd className="font-display text-3xl font-bold tracking-tight">
                  <span className="text-gradient">{m.value}</span>
                </dd>
                <dt className="mt-1 text-sm text-muted">{m.label}</dt>
              </div>
            ))}
          </dl>

          <div className="mt-16 grid gap-12 pb-24 lg:grid-cols-[200px_1fr] lg:gap-16">
            <nav aria-label="Case study sections" className="hidden lg:block">
              <ol className="sticky top-28 space-y-1 border-l border-line">
                {toc.map((t, i) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted transition hover:border-cyan hover:text-fg">
                      <span className="mr-2 font-mono text-xs text-subtle">0{i + 1}</span>
                      {t.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="max-w-[720px] space-y-16 text-[17px] leading-[1.75] text-muted">
              <CsSection id="problem" n={1} title="Problem statement">
                <p className="text-fg/90">{cs.problem}</p>
              </CsSection>

              <CsSection id="architecture" n={2} title="Architecture">
                <p>{cs.architecture}</p>
              </CsSection>

              <CsSection id="decisions" n={3} title="Technical decisions">
                <ul className="grid gap-3">
                  {cs.decisions.map((d) => (
                    <li key={d.title} className="card p-5">
                      <h4 className="text-base font-semibold text-fg">{d.title}</h4>
                      <p className="mt-1.5 text-[15px] leading-relaxed">{d.body}</p>
                    </li>
                  ))}
                </ul>
              </CsSection>

              <CsSection id="implementation" n={4} title="Implementation">
                <Bullets items={cs.implementation} />
              </CsSection>

              <CsSection id="challenges" n={5} title="Challenges">
                <div className="space-y-6">
                  {cs.challenges.map((c) => (
                    <div key={c.title} className="border-l-2 border-warn/60 pl-5">
                      <h4 className="text-base font-semibold text-fg">{c.title}</h4>
                      <p className="mt-1.5">{c.body}</p>
                    </div>
                  ))}
                </div>
              </CsSection>

              <CsSection id="performance" n={6} title="Performance considerations">
                <Bullets items={cs.performance} color="bg-success" />
              </CsSection>

              <CsSection id="lessons" n={7} title="Lessons learned">
                <Bullets items={cs.lessons} color="bg-cyan" />
              </CsSection>

              <Link href={`/projects/${next.slug}`} className="card card-glow group flex items-center justify-between gap-6 p-6 transition hover:-translate-y-0.5">
                <span>
                  <span className="label-mono text-subtle">Next case study</span>
                  <span className="mt-2 block font-display text-xl font-semibold text-fg">{next.title}</span>
                </span>
                <ArrowRight className="size-5 text-muted transition group-hover:translate-x-1 group-hover:text-cyan" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

function CsSection({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28">
      <p className="font-mono text-xs text-cyan">0{n}</p>
      <h2 id={`${id}-h`} className="mt-2 mb-5 text-2xl font-bold text-fg md:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Bullets({ items, color = "bg-bright" }: { items: string[]; color?: string }) {
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i} className="flex gap-3">
          <span className={`mt-[11px] size-1.5 shrink-0 rounded-full ${color}`} aria-hidden="true" />
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}

