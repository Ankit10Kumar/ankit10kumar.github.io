"use client";

import { ArrowUpRight, Check, Copy, Loader2, Mail, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { profile } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { ParticleBand } from "@/components/particles/ParticleBand";

const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data.company) return; // honeypot

    if (!endpoint) {
      const subject = encodeURIComponent(`Hello from ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      setStatus({ kind: "sent", message: "Opening your email client…" });
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error();
      form.reset();
      setStatus({ kind: "sent", message: "Thanks! I'll get back to you within a couple of days." });
    } catch {
      setStatus({ kind: "error", message: `Something went wrong. Email me directly at ${profile.email}.` });
    }
  };

  const field =
    "w-full rounded-[10px] border border-line bg-bg/60 px-4 py-3 text-[15px] text-fg placeholder:text-subtle transition focus:border-bright/60 focus:bg-bg focus:outline-none focus:ring-4 focus:ring-primary/15";

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-y relative overflow-hidden border-t border-line/60">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <ParticleBand from={0.92} to={0.18} thickness={0.16} wave={0.06} opacity={0.75} fade="x" />
      </div>
      <div className="pointer-events-none absolute -left-40 top-20 size-[500px] rounded-full bg-primary/10 blur-[120px]" aria-hidden="true" />

      <div className="container-page relative grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <Reveal>
          <p className="label-mono mb-4 flex items-center gap-3 text-cyan">
            <span className="text-subtle">07</span>
            <span className="h-px w-8 bg-gradient-to-r from-cyan/70 to-transparent" aria-hidden="true" />
            Contact
          </p>
          <h2 id="contact-heading" className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1] tracking-[-0.045em]">
            Let&apos;s build something <span className="text-gradient">together.</span>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            I&apos;m looking for software engineering roles where reliability and scale matter. If you&apos;re hiring, or just want to talk systems, my inbox is open.
          </p>

          {/* The social cards set this column's width; the availability note and the
              email box fill it but never push past it ([contain:inline-size] stops
              their own content from widening the column). */}
          <div className="mt-8 flex w-fit max-w-full flex-col">
            <div className="flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/[0.07] px-3 py-2 text-[13px] leading-snug text-success [contain:inline-size]">
              <span className="mt-[3px] shrink-0">
                <StatusDot />
              </span>
              {profile.availability.detail}
            </div>

            <div className="mt-10 flex items-center gap-2 rounded-xl border border-line bg-surface p-2 pl-4 [contain:inline-size]">
              <Mail className="size-4 shrink-0 text-subtle" aria-hidden="true" />
              <a href={`mailto:${profile.email}`} className="min-w-0 flex-1 truncate font-mono text-[15px] text-fg hover:text-cyan">
                {profile.email}
              </a>
              <Button size="sm" variant="secondary" onClick={copy} aria-label={copied ? "Email copied" : "Copy email address"}>
                {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
              </Button>
            </div>

            <ul className="mt-4 grid grid-cols-2 gap-2">
              {[
                { href: profile.socials.github, label: "GitHub", handle: "Ankit10Kumar", Icon: GitHubIcon },
                { href: profile.socials.linkedin, label: "LinkedIn", handle: "ankit-kumar", Icon: LinkedInIcon },
              ].map(({ href, label, handle, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="group flex w-full items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3 transition hover:-translate-y-px hover:border-line-strong sm:gap-3 sm:px-4">
                    <Icon className="size-5 shrink-0 text-muted transition group-hover:text-fg" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{label}</span>
                      <span className="block truncate font-mono text-xs text-subtle">{handle}</span>
                    </span>
                    <ArrowUpRight className="hidden size-4 shrink-0 text-subtle transition group-hover:text-cyan min-[400px]:block" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={submit} className="card relative space-y-4 p-6 md:p-8" noValidate={false}>
            <h3 className="text-lg font-semibold">Send a message</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Name</span>
                <input name="name" required autoComplete="name" className={field} placeholder="Jane Doe" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Email</span>
                <input name="email" type="email" required autoComplete="email" className={field} placeholder="jane@company.com" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm text-muted">Message</span>
              <textarea name="message" required rows={5} className={`${field} min-h-32 max-h-72 resize-y`} placeholder="Tell me about the role or the system you're building…" />
            </label>
            <label className="hidden" aria-hidden="true">
              Company <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-subtle" aria-live="polite">
                {status.message ?? (endpoint ? "I usually reply within 48 hours." : "Opens your email client with the message filled in.")}
              </p>
              <Button type="submit" disabled={status.kind === "sending"}>
                {status.kind === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
                Send message
              </Button>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
