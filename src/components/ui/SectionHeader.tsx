import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { cn } from "@/lib/cn";

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  aside,
  id,
  className,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  id: string;
  className?: string;
}) {
  return (
    <Reveal className={cn("mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="label-mono mb-4 flex items-center gap-3 text-cyan">
          <span className="text-subtle">{index}</span>
          <span className="h-px w-8 bg-gradient-to-r from-cyan/70 to-transparent" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 id={id} className="text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.05]">
          {title}
        </h2>
        {description && <p className="mt-4 text-[17px] leading-relaxed text-muted">{description}</p>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </Reveal>
  );
}
