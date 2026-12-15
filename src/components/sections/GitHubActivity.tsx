import { ArrowUpRight, BookMarked, GitFork, GitPullRequest, Star, Users } from "lucide-react";
import { getGitHubData, type ContributionDay } from "@/lib/github";
import { githubConfig } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/cn";

const levelClass = ["bg-[#121824]", "bg-[#173a7a]", "bg-[#2459c4]", "bg-[#377aff]", "bg-[#66bdff] shadow-[0_0_6px_rgb(102_189_255/0.7)]"];
const langColor: Record<string, string> = { TypeScript: "#3178C6", JavaScript: "#F7DF1E", Python: "#3776AB", Go: "#00ADD8", Dart: "#00B4AB", SQL: "#66BDFF", Java: "#E76F00", Shell: "#89E051" };

function toWeeks(days: ContributionDay[]) {
  const weeks: (ContributionDay | null)[][] = [];
  let week: (ContributionDay | null)[] = [];
  if (days.length) {
    const pad = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    week = Array(pad).fill(null);
  }
  for (const d of days) {
    week.push(d);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push([...week, ...Array(7 - week.length).fill(null)]);
  return weeks.slice(-53);
}

export async function GitHubActivity() {
  const data = await getGitHubData();
  const weeks = toWeeks(data.calendar);
  const isSample = data.source === "sample";
  const months: { label: string; col: number }[] = [];
  weeks.forEach((w, i) => {
    const first = w.find(Boolean);
    if (!first) return;
    const m = new Date(first.date + "T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" });
    if (!months.length || months[months.length - 1].label !== m) months.push({ label: m, col: i });
  });

  const stats = [
    { label: "Contributions (last year)", value: data.stats.totalContributions.toLocaleString("en"), Icon: GitPullRequest },
    { label: "Public repositories", value: data.stats.publicRepos, Icon: BookMarked },
    { label: "Stars earned", value: data.stats.stars, Icon: Star },
    { label: "Followers", value: data.stats.followers, Icon: Users },
  ];

  return (
    <section id="github" aria-labelledby="github-heading" className="section-y relative border-t border-line/60">
      <div className="container-page">
        <SectionHeader
          id="github-heading"
          index="06"
          eyebrow="GitHub activity"
          title="Building in public, too."
          description={githubConfig.privateWorkNote}
          aside={
            <ButtonLink href={data.profileUrl} variant="secondary" size="sm">
              <GitHubIcon className="size-4" />@{data.username}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </ButtonLink>
          }
        />

        <Reveal className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <h3 className="text-sm font-medium">Contribution graph</h3>
            {isSample ? (
              <SampleBadge label="Sample data" title="GitHub API unavailable or mode set to 'sample' in src/data/github.json" />
            ) : (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-subtle">
                <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                Live from GitHub · refreshed every 6h
              </span>
            )}
          </div>

          <div className="no-scrollbar overflow-x-auto px-5 py-5">
            <div className="min-w-[720px]">
              <div className="relative mb-2 ml-8 h-4 font-mono text-[10.5px] text-subtle" aria-hidden="true">
                {months.map((m) => (
                  <span key={`${m.label}-${m.col}`} className="absolute" style={{ left: `calc(${m.col} * (100% / ${weeks.length}))` }}>
                    {m.label}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <div className="grid w-6 grid-rows-7 gap-[3px] font-mono text-[10px] leading-none text-subtle" aria-hidden="true">
                  {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
                    <span key={i} className="flex items-center">
                      {d}
                    </span>
                  ))}
                </div>
                <div
                  className="grid flex-1 gap-[3px]"
                  style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  role="img"
                  aria-label={`${data.stats.totalContributions} contributions in the last year${isSample ? " (sample data)" : ""}`}
                >
                  {weeks.map((w, wi) => (
                    <div key={wi} className="grid grid-rows-7 gap-[3px]">
                      {w.map((d, di) =>
                        d ? (
                          <span key={di} title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`} className={cn("aspect-square rounded-[3px]", levelClass[d.level])} />
                        ) : (
                          <span key={di} className="aspect-square" />
                        ),
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[10.5px] text-subtle" aria-hidden="true">
                Less
                {levelClass.map((c, i) => (
                  <span key={i} className={cn("size-[11px] rounded-[3px]", c)} />
                ))}
                More
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 border-t border-line md:grid-cols-4">
            {stats.map(({ label, value, Icon }, i) => (
              <div key={label} className={cn("px-5 py-5", i % 2 === 1 && "border-l border-line", i >= 2 && "border-t border-line md:border-t-0", i === 2 && "md:border-l")}>
                <dt className="flex items-center gap-2 text-xs text-subtle">
                  <Icon className="size-3.5" aria-hidden="true" />
                  {label}
                </dt>
                <dd className="mt-2 font-display text-3xl font-bold tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <Reveal delay={0.05} className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium">Most-used languages</h3>
              {data.languagesEstimated && <SampleBadge label="Estimated" title="Too few public repos to compute; estimated from professional work. Edit fallbackLanguages in src/data/github.json" />}
            </div>
            <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-elevated">
              {data.languages.map((l) => (
                <span key={l.name} style={{ width: `${l.percent}%`, background: langColor[l.name] ?? "#579AFF" }} />
              ))}
            </div>
            <ul className="mt-5 space-y-3">
              {data.languages.map((l) => (
                <li key={l.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2.5">
                    <span className="size-2.5 rounded-full" style={{ background: langColor[l.name] ?? "#579AFF" }} aria-hidden="true" />
                    {l.name}
                  </span>
                  <span className="font-mono text-xs text-subtle">{l.percent}%</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium">Public repositories</h3>
              {isSample && <SampleBadge />}
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {data.repos.map((r) => (
                <li key={r.name}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col rounded-xl border border-line bg-elevated/40 p-4 transition hover:border-bright/40 hover:bg-elevated">
                    <span className="flex items-center gap-2 font-mono text-sm text-bright">
                      <BookMarked className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{r.name}</span>
                      {r.fork && <span className="rounded border border-line px-1 text-[10px] text-subtle">fork</span>}
                      <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-subtle transition group-hover:text-cyan" aria-hidden="true" />
                    </span>
                    <span className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">{r.description ?? "No description"}</span>
                    <span className="mt-auto flex items-center gap-4 pt-3 font-mono text-[11px] text-subtle">
                      {r.language && (
                        <span className="flex items-center gap-1.5">
                          <span className="size-2 rounded-full" style={{ background: langColor[r.language] ?? "#579AFF" }} aria-hidden="true" />
                          {r.language}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Star className="size-3" aria-hidden="true" />
                        {r.stars}
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork className="size-3" aria-hidden="true" />
                        {r.forks}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="card mt-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium">Open-source contributions</h3>
            {githubConfig.openSource.sample && <SampleBadge />}
          </div>
          <ul className="mt-4 divide-y divide-line">
            {githubConfig.openSource.items.map((c) => (
              <li key={c.title}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm">
                  <GitPullRequest className="size-4 text-success" aria-hidden="true" />
                  <span className="font-mono text-muted">{c.repo}</span>
                  <span className="text-fg group-hover:text-cyan">{c.title}</span>
                  <span className="ml-auto rounded-full border border-line px-2 py-0.5 font-mono text-[11px] text-subtle">{c.type}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
