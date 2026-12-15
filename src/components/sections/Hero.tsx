"use client";

import { motion } from "framer-motion";
import { ArrowRight, FileText, Mail, MapPin } from "lucide-react";
import { profile } from "@/lib/content";
import { ButtonLink } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { HeroArtwork } from "@/components/hero/HeroArtwork";
import { ParticleBand } from "@/components/particles/ParticleBand";

const fade = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay: 0.08 + i * 0.08, ease: [0.16, 1, 0.3, 1] as const },
});

export function Hero() {
  const socials = [
    { href: profile.socials.github, label: "GitHub", Icon: GitHubIcon },
    { href: profile.socials.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
  ];

  return (
    <section id="home" aria-labelledby="hero-heading" className="relative overflow-hidden pt-28 pb-16 md:pt-32 lg:min-h-[100svh] lg:pb-24">
      {/* Backdrop */}
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_70%_60%_at_60%_40%,#000,transparent)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <ParticleBand from={0.95} to={0.12} thickness={0.14} wave={0.05} opacity={0.75} density={2200} maxCount={2800} fade="y" />
      </div>

      <div className="container-page relative grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-4">
        <div className="relative z-10 order-2 lg:order-1">
          <motion.div {...fade(0)}>
            <a
              href="#contact"
              className="inline-flex items-center gap-2.5 rounded-full border border-success/25 bg-success/[0.07] py-1.5 pl-3 pr-3.5 text-[13px] font-medium text-success transition hover:border-success/50"
            >
              <StatusDot />
              {profile.availability.label}
            </a>
          </motion.div>

          <motion.p {...fade(1)} className="mt-8 font-mono text-[15px] text-muted">
            <span className="text-cyan">~/</span> Hello, I&apos;m
          </motion.p>
          <motion.h1 {...fade(2)} id="hero-heading" className="mt-2 text-[clamp(3rem,8vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.045em]">
            {profile.name}
          </motion.h1>
          <motion.p {...fade(3)} className="mt-3 font-display text-[clamp(1.6rem,3.6vw,2.6rem)] font-semibold leading-tight tracking-[-0.03em]">
            <span className="text-gradient">{profile.title}</span>
          </motion.p>

          <motion.p {...fade(4)} className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-muted md:text-lg">
            {profile.tagline}
          </motion.p>

          <motion.div {...fade(5)} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[13px] text-subtle">
            <span>
              Currently <span className="text-fg">@ Vama</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {profile.location}
            </span>
          </motion.div>

          <motion.div {...fade(6)} className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href="#projects">
              View Projects
              <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href={profile.resume} variant="secondary" aria-label="View resume (opens Google Drive in a new tab)">
              <FileText className="size-4" aria-hidden="true" />
              View Resume
            </ButtonLink>
            <div className="ml-1 flex items-center gap-1">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="grid size-11 place-items-center rounded-[10px] text-muted transition hover:-translate-y-px hover:bg-elevated hover:text-fg"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative order-1 mx-auto -my-6 w-full max-w-[280px] sm:my-0 sm:max-w-[460px] lg:order-2 lg:max-w-none"
        >
          <HeroArtwork />
        </motion.div>
      </div>

      <div className="container-page relative mt-10 hidden lg:block" aria-hidden="true">
        <div className="flex items-center gap-3 font-mono text-xs text-subtle">
          <span className="h-8 w-px animate-pulse bg-gradient-to-b from-cyan to-transparent" />
          scroll
        </div>
      </div>
    </section>
  );
}
