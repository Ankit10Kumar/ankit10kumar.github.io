import { projects } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ParticleImpact } from "@/components/particles/ParticleImpact";

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="section-y relative isolate overflow-hidden border-t border-line/60">
      <ParticleImpact className="absolute inset-0 -z-10" spacing={36} maxCount={26000} avoid=".card" edgeFade={0.12} />
      <div className="container-page">
        <SectionHeader
          id="projects-heading"
          index="04"
          eyebrow="Featured projects"
          title="Systems, with the reasoning attached."
          description="Each project has a full case study: the problem, the architecture, the trade-offs and what I'd do differently."
        />
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={(i % 3) * 0.08} className="relative h-full">
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
