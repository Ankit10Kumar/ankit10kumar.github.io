"use client";

import { AnimatePresence, motion, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

/*
 * Floating "back to top" button, bottom-right. Appears once the reader is
 * past the first screen; the ring around it fills with scroll progress.
 * Scrolling follows the page's CSS scroll-behavior (instant for
 * reduced-motion users).
 */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  // Fed straight from scroll position: a spring here can settle on a tiny
  // negative value, which makes the SVG dash pattern invalid (full ring).
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setVisible(window.scrollY > window.innerHeight * 0.8);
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
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Scroll back to top"
          title="Back to top"
          onClick={() => window.scrollTo({ top: 0 })}
          initial={{ opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.9 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 grid size-12 place-items-center rounded-full border border-line-strong bg-surface/80 text-muted shadow-[0_12px_32px_-12px_rgb(0_0_0/0.8)] backdrop-blur-md transition-[color,border-color,box-shadow] duration-300 hover:border-bright/50 hover:text-fg hover:shadow-[0_12px_36px_-10px_rgb(55_122_255/0.55)] sm:right-6 sm:bottom-6"
        >
          <svg viewBox="0 0 48 48" className="pointer-events-none absolute inset-[-1px] size-[calc(100%+2px)] -rotate-90" aria-hidden="true">
            <motion.circle cx="24" cy="24" r="23" fill="none" stroke="url(#scroll-ring)" strokeWidth="1.5" strokeLinecap="round" style={{ pathLength: scrollYProgress }} />
            <defs>
              <linearGradient id="scroll-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#377AFF" />
                <stop offset="1" stopColor="#66BDFF" />
              </linearGradient>
            </defs>
          </svg>
          <ArrowUp className="size-[18px] transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
