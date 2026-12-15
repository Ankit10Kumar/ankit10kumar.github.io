# Ankit Kumar — Portfolio

Personal portfolio built with **Next.js 16 (App Router) + TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **React Three Fiber** and **Lucide**. Technology logos come from [Devicon](https://devicon.dev) and are served locally from `public/icons/tech`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint && npm run typecheck
```

Copy `.env.example` to `.env.local` to set the site URL, an optional `GITHUB_TOKEN` and an optional contact-form endpoint.

## Editing content

Page content lives in `src/data/*.json` and is typed in `src/lib/content.ts`. Site-wide SEO text (meta description, keywords, JSON-LD) is in `src/app/layout.tsx`.

| File | What it controls |
| --- | --- |
| `profile.json` | Name, tagline, email, socials, availability, résumé link, About section (stats and their links, "now" topics) |
| `tech.json` | Every technology: display name, icon file, brand colour (used for hover glows) |
| `skills.json` | Skill grid, categories, practical uses and related projects |
| `experience.json` | Timeline roles, highlights, expandable details |
| `projects.json` | The three production projects: cards and full case studies (`/projects/[slug]`) |
| `writing.json` | Blog previews |
| `education.json` | Degree, coursework, achievements |
| `github.json` | GitHub username, live/sample mode, fallbacks |

### Hidden sections

The GitHub activity and Writing sections are built but switched off in `sectionVisibility` (`src/lib/content.ts`); they also drop out of the nav while hidden. Their data is still placeholder, flagged with `"sample": true` and rendered with an orange **Sample** badge. Before turning either on:

- `writing.json`: replace the sample posts (add a `url` for each real post)
- `github.json`: replace the sample open-source contributions

With `"mode": "live"`, `github.json` fetches the profile, repos and contribution calendar at build time and refreshes every 6 hours, falling back to clearly labelled sample data if the API is unreachable. Set `GITHUB_TOKEN` to use the GraphQL calendar; enabling *"Include private contributions"* on your GitHub profile makes work in private repos show up in the heatmap.

## Structure

```
src/
  app/                 layout, home page, /projects/[slug], sitemap, robots
  components/
    layout/            Navbar, Footer, floating back-to-top, same-page anchor handling
    sections/          One component per homepage section
    hero/              Lazy-loaded WebGL torus knot
    particles/         Canvas/WebGL particle effects (hero, playground, projects, contact)
    projects/          Project cards + SVG architecture illustrations
    ui/                Buttons, badges, dialog, reveal, counters
  data/                JSON content
  lib/                 Typed content loader, GitHub fetcher
```
