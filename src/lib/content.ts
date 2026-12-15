import techJson from "@/data/tech.json";
import profileJson from "@/data/profile.json";
import skillsJson from "@/data/skills.json";
import experienceJson from "@/data/experience.json";
import projectsJson from "@/data/projects.json";
import writingJson from "@/data/writing.json";
import educationJson from "@/data/education.json";
import githubJson from "@/data/github.json";

/* All site content lives in src/data/*.json. This module types it once. */

export type TechId = keyof typeof techJson;
export type Tech = { id: TechId; name: string; icon: string; color: string };

export const techRegistry = techJson as Record<TechId, Omit<Tech, "id">>;

export function getTech(id: string): Tech {
  const t = techRegistry[id as TechId];
  if (!t) throw new Error(`Unknown tech id "${id}" — add it to src/data/tech.json`);
  return { id: id as TechId, ...t };
}

export type Profile = typeof profileJson;
export const profile: Profile = profileJson;

export type SkillCategory = { id: string; label: string };
export type Skill = {
  tech: TechId;
  category: string;
  level: string;
  uses: string[];
  projects: string[];
};
export const skillCategories: SkillCategory[] = skillsJson.categories;
export const skills = skillsJson.items as Skill[];

export type Experience = {
  id: string;
  company: string;
  legalName?: string;
  logo: string;
  logoColor: string;
  title: string;
  type: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  highlights: { metric: string; label: string }[];
  bullets: string[];
  details: string[];
  tech: TechId[];
};
export const experience = experienceJson as Experience[];

export type IllustrationKind = "gateway" | "queue" | "pipeline";
export type Project = {
  slug: string;
  title: string;
  kind: string;
  status: "production";
  context: string;
  illustration: IllustrationKind;
  summary: string;
  metrics: { value: string; label: string }[];
  tech: TechId[];
  links: { repo: string | null; demo: string | null; note: string };
  caseStudy: {
    problem: string;
    architecture: string;
    decisions: { title: string; body: string }[];
    implementation: string[];
    challenges: { title: string; body: string }[];
    performance: string[];
    lessons: string[];
  };
};
export const projects = projectsJson as Project[];
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export type Post = {
  category: string;
  title: string;
  excerpt: string;
  date: string;
  readingTime: number;
  url: string | null;
};
export const writing = writingJson as { sample: boolean; note: string; posts: Post[] };

export const education = educationJson;
export const githubConfig = githubJson;

/** Flip to true to bring a hidden section (and its nav link) back. */
export const sectionVisibility = {
  github: false,
  writing: false,
};

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  ...(sectionVisibility.writing ? [{ id: "writing", label: "Writing" }] : []),
];

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ankitkumar.dev").replace(/\/$/, "");
