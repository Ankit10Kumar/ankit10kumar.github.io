"use client";

import { useRef, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Card whose border glow tracks the pointer (CSS vars --mx/--my drive .card-glow). */
export function SpotlightCard({ className, children, ...rest }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        ref.current!.style.setProperty("--mx", `${e.clientX - r.left}px`);
        ref.current!.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn("card card-glow", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
