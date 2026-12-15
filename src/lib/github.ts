import { githubConfig } from "@/lib/content";

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type Repo = {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  updated: string;
  fork: boolean;
};
export type GitHubData = {
  source: "live" | "sample";
  username: string;
  profileUrl: string;
  stats: { publicRepos: number; followers: number; stars: number; totalContributions: number };
  calendar: ContributionDay[];
  languages: { name: string; percent: number }[];
  languagesEstimated: boolean;
  repos: Repo[];
  fetchedAt: string;
};

const REVALIDATE = 60 * 60 * 6;

function headers(): HeadersInit {
  const h: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site" };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json() as Promise<T>;
}

/** Deterministic pseudo-random calendar so the sample never changes between renders. */
function sampleCalendar(): ContributionDay[] {
  const days: ContributionDay[] = [];
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 364; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - i);
    const weekday = d.getUTCDay();
    const busy = weekday > 0 && weekday < 6 ? 0.82 : 0.35;
    const count = rand() < busy ? Math.floor(rand() * rand() * 14) + 1 : 0;
    const level = (count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4) as ContributionDay["level"];
    days.push({ date: d.toISOString().slice(0, 10), count, level });
  }
  return days;
}

function sampleData(): GitHubData {
  const { username, sample, fallbackLanguages } = githubConfig;
  return {
    source: "sample",
    username,
    profileUrl: `https://github.com/${username}`,
    stats: sample,
    calendar: sampleCalendar(),
    languages: fallbackLanguages,
    languagesEstimated: true,
    repos: [
      { name: "rate-limiter-go", description: "Token bucket and sliding-window rate limiters with Redis storage.", url: `https://github.com/${username}`, language: "Go", stars: 34, forks: 6, updated: "2026-11-30", fork: false },
      { name: "socket-gateway", description: "Horizontally scalable WebSocket gateway with Redis pub/sub fan-out.", url: `https://github.com/${username}`, language: "TypeScript", stars: 41, forks: 9, updated: "2026-10-12", fork: false },
      { name: "celery-patterns", description: "Idempotent tasks, retries and dead-letter queues with Celery + RabbitMQ.", url: `https://github.com/${username}`, language: "Python", stars: 22, forks: 3, updated: "2026-09-02", fork: false },
      { name: "pg-index-lab", description: "Reproducible experiments on PostgreSQL index strategies.", url: `https://github.com/${username}`, language: "SQL", stars: 15, forks: 2, updated: "2026-07-21", fork: false },
    ],
    fetchedAt: new Date().toISOString(),
  };
}

type ApiUser = { public_repos: number; followers: number; html_url: string };
type ApiRepo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

async function fetchCalendar(username: string): Promise<{ total: number; days: ContributionDay[] }> {
  // Preferred: GraphQL with a token (includes private contributions if enabled on the profile).
  if (process.env.GITHUB_TOKEN) {
    const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
    type Gql = {
      data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[] } } } };
    };
    const levels: Record<string, ContributionDay["level"]> = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
    const res = await getJson<Gql>("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...headers(), "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: username } }),
    });
    const cal = res.data.user.contributionsCollection.contributionCalendar;
    return {
      total: cal.totalContributions,
      days: cal.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: levels[d.contributionLevel] ?? 0 }))),
    };
  }
  // Fallback: public, unauthenticated contributions API (scrapes the public profile calendar).
  type Pub = { total: { lastYear: number }; contributions: ContributionDay[] };
  const res = await getJson<Pub>(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`);
  return { total: res.total.lastYear, days: res.contributions };
}

export async function getGitHubData(): Promise<GitHubData> {
  const { username, mode, fallbackLanguages } = githubConfig;
  if (mode !== "live") return sampleData();

  try {
    const [user, repos, calendar] = await Promise.all([
      getJson<ApiUser>(`https://api.github.com/users/${username}`, { headers: headers() }),
      getJson<ApiRepo[]>(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`, { headers: headers() }),
      fetchCalendar(username),
    ]);

    const own = repos.filter((r) => !r.fork && !r.archived);
    const langCount = new Map<string, number>();
    for (const r of own) if (r.language) langCount.set(r.language, (langCount.get(r.language) ?? 0) + 1);
    const total = [...langCount.values()].reduce((a, b) => a + b, 0);
    const liveLanguages = [...langCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, n]) => ({ name, percent: Math.round((n / total) * 100) }));
    // A handful of public repos rarely reflects day-to-day work; fall back to curated estimates.
    const languagesEstimated = liveLanguages.length < 3;

    const listed = repos.filter((r) => r.name.toLowerCase() !== username.toLowerCase());
    const sorted = [...listed].sort((a, b) => Number(a.fork) - Number(b.fork) || b.stargazers_count - a.stargazers_count || b.pushed_at.localeCompare(a.pushed_at));

    return {
      source: "live",
      username,
      profileUrl: user.html_url,
      stats: {
        publicRepos: user.public_repos,
        followers: user.followers,
        stars: own.reduce((a, r) => a + r.stargazers_count, 0),
        totalContributions: calendar.total,
      },
      calendar: calendar.days.slice(-371),
      languages: languagesEstimated ? fallbackLanguages : liveLanguages,
      languagesEstimated,
      repos: sorted.slice(0, 4).map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        forks: r.forks_count,
        updated: r.pushed_at.slice(0, 10),
        fork: r.fork,
      })),
      fetchedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn("[github] falling back to sample data:", (err as Error).message);
    return sampleData();
  }
}
