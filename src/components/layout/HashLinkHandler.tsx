"use client";

import { useEffect } from "react";

/*
 * Makes every same-page "#section" link reliable.
 *
 * next/link treats a click on the hash you're already on as a no-op, so
 * "Get in touch" (or any nav link) stopped working after its first use:
 * the URL already ended in #contact, so nothing scrolled. This listener runs
 * in the capture phase, before React's handlers, scrolls to the target every
 * time and marks the event handled, which next/link respects. Other onClick
 * handlers (e.g. closing the mobile menu) still run.
 *
 * Keyboard activation also moves focus to the section, so the next Tab
 * continues from there (this also makes the skip link work properly).
 */
export function HashLinkHandler() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self")) return;

      const url = new URL(link.href, location.href);
      if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname) return;
      const id = decodeURIComponent(url.hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      const keyboard = e.detail === 0;
      if (location.hash !== url.hash) history.pushState(history.state, "", url.hash);

      // Wait two frames so the click's own effects land first. Closing the
      // mobile menu unlocks page scrolling, and changing overflow mid-way
      // cancels a smooth scroll that has already started.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          // Respects the CSS scroll-behavior (smooth, or instant under reduced
          // motion) and each section's scroll-margin-top.
          target.scrollIntoView({ block: "start" });
          if (keyboard) {
            // Keyboard activation: hand focus to the section without a second scroll.
            if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
          }
        }),
      );
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
