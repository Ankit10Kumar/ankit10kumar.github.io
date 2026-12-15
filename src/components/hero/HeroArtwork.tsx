"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const TorusKnotScene = dynamic(() => import("./TorusKnotScene"), { ssr: false, loading: () => null });

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Glow + grid render immediately (server HTML); the WebGL knot is code-split
 * and mounted after the browser is idle so it never blocks first paint.
 */
export function HeroArtwork() {
  const reduce = useReducedMotion() ?? false;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!webglAvailable()) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const id = ric(() => setReady(true));
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, []);

  return (
    <div className="pointer-events-none relative aspect-square w-full select-none" aria-hidden="true">
      {/* Ambient glow */}
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgb(55_122_255/0.28),rgb(102_189_255/0.08)_45%,transparent_70%)] blur-2xl" />
      <div className="absolute inset-[28%] rounded-full bg-[radial-gradient(circle,rgb(102_189_255/0.22),transparent_65%)] blur-xl" />
      {/* Canvas, faded into the page at the edges */}
      <div className="absolute inset-[-12%]">
        {ready && <TorusKnotScene reducedMotion={reduce} />}
      </div>
    </div>
  );
}
