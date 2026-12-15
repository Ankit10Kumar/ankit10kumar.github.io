import { ArrowUpRight, Clock } from "lucide-react";
import { writing } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { cn } from "@/lib/cn";

const fmt = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function Writing() {
  const [lead, ...rest] = writing.posts;
  return (
    <section id="writing" aria-labelledby="writing-heading" className="section-y relative border-t border-line/60">
      <div className="container-page">
        <SectionHeader
          id="writing-heading"
          index="07"
          eyebrow="Technical writing"
          title="Notes from production."
          description="Write-ups on system design, databases and the bugs that taught me the most."
          aside={writing.sample ? <SampleBadge label="Sample articles" title={writing.note} /> : undefined}
        />

        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <Reveal as="article" className="card card-glow group relative flex flex-col justify-between overflow-hidden p-7 md:p-9">
            <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/15 blur-3xl transition-opacity group-hover:opacity-80" aria-hidden="true" />
            <div className="relative">
              <p className="flex items-center gap-3 font-mono text-xs">
                <span className="rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-1 text-cyan">{lead.category}</span>
                <span className="text-subtle">Latest</span>
              </p>
              <h3 className="mt-6 text-[clamp(1.6rem,3vw,2.25rem)] font-bold leading-[1.1]">
                <PostLink url={lead.url}>{lead.title}</PostLink>
              </h3>
              <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted">{lead.excerpt}</p>
            </div>
            <Meta date={lead.date} minutes={lead.readingTime} className="relative mt-10" />
          </Reveal>

          <ul className="flex flex-col divide-y divide-line rounded-[14px] border border-line bg-surface">
            {rest.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.05} className="group relative px-5 py-5 transition-colors hover:bg-elevated/50 md:px-6">
                <article>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-cyan">{p.category}</span>
                    <Meta date={p.date} minutes={p.readingTime} />
                  </div>
                  <h3 className="mt-2 flex items-start justify-between gap-4 text-[17px] font-semibold leading-snug">
                    <PostLink url={p.url}>{p.title}</PostLink>
                    <ArrowUpRight className="mt-1 size-4 shrink-0 text-subtle transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" aria-hidden="true" />
                  </h3>
                </article>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function PostLink({ url, children }: { url: string | null; children: React.ReactNode }) {
  // Stretched link: the whole card is clickable. Sample posts have no URL yet.
  if (!url) return <span>{children}</span>;
  return (
    <a href={url} className="after:absolute after:inset-0 hover:text-cyan">
      {children}
    </a>
  );
}

function Meta({ date, minutes, className }: { date: string; minutes: number; className?: string }) {
  return (
    <p className={cn("flex shrink-0 items-center gap-3 font-mono text-[11.5px] text-subtle", className)}>
      <time dateTime={date}>{fmt(date)}</time>
      <span className="flex items-center gap-1">
        <Clock className="size-3" aria-hidden="true" />
        {minutes} min
      </span>
    </p>
  );
}
