"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navLinks } from "@/lib/content";
import { cn } from "@/lib/cn";
import { Monogram } from "@/components/ui/Monogram";
import { ButtonLink } from "@/components/ui/Button";

/** The active link is the last nav section whose top has passed 40% of the viewport. */
function useActiveSection(ids: readonly string[], enabled: boolean) {
  const [active, setActive] = useState<string>(ids[0]);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, enabled]);
  return active;
}

const ids = navLinks.map((l) => l.id);

export function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const active = useActiveSection(ids, onHome);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled || open ? "border-b border-line/80 bg-bg/70 backdrop-blur-xl backdrop-saturate-150" : "border-b border-transparent",
      )}
    >
      <nav aria-label="Primary" className="container-page flex h-16 items-center justify-between gap-6">
        <Link href={onHome ? "#home" : "/"} className="rounded-md" aria-label="Ankit Kumar, home" onClick={() => setOpen(false)}>
          <Monogram />
        </Link>

        <ul className="hidden items-center gap-1 rounded-full border border-line/70 bg-surface/50 p-1 md:flex">
          {navLinks.map((l) => {
            const isActive = onHome && active === l.id;
            return (
              <li key={l.id} className="relative">
                <a
                  href={href(l.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn("relative z-10 block rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors", isActive ? "text-fg" : "text-muted hover:text-fg")}
                >
                  {l.label}
                </a>
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full border border-line-strong bg-elevated shadow-[0_0_20px_-6px_rgb(87_154_255/0.6)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ButtonLink href={href("contact")} size="sm" className="hidden sm:inline-flex">
            Get in touch
            <ArrowUpRight className="size-4 transition-transform group-hover/btn:-translate-y-px group-hover/btn:translate-x-px" aria-hidden="true" />
          </ButtonLink>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-line text-fg md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "100dvh" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-line/60 bg-bg/95 backdrop-blur-xl md:hidden"
          >
            <ul className="container-page flex flex-col py-6">
              {[...navLinks, { id: "contact", label: "Contact" }].map((l, i) => (
                <motion.li key={l.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                  <a
                    href={href(l.id)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between border-b border-line/60 py-4 font-display text-2xl font-semibold tracking-tight",
                      onHome && active === l.id ? "text-fg" : "text-muted",
                    )}
                  >
                    {l.label}
                    <span className="font-mono text-xs text-subtle">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
