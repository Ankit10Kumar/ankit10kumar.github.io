"use client";

import { Mail } from "lucide-react";
import { profile } from "@/lib/content";
import { Monogram } from "@/components/ui/Monogram";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";

export function Footer() {
  const year = new Date().getFullYear();
  const socials = [
    { href: profile.socials.github, label: "GitHub", Icon: GitHubIcon },
    { href: profile.socials.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
  ];
  return (
    <footer className="border-t border-line/70">
      <div className="container-page flex flex-col gap-8 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Monogram />
          <p className="text-sm text-subtle">
            © {year} {profile.name}. Built with Next.js, Three.js and a lot of coffee.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {socials.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-elevated hover:text-fg"
            >
              <Icon className="size-[18px]" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
