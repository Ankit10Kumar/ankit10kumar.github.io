import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/cn";

/** Visibly marks placeholder content so it is never mistaken for real data. */
export function SampleBadge({ label = "Sample data", className, title }: { label?: string; className?: string; title?: string }) {
  return (
    <span
      title={title ?? "Placeholder content: replace in src/data"}
      className={cn("inline-flex items-center gap-1 rounded-full border border-warn/30 bg-warn/10 px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-warn", className)}
    >
      <FlaskConical className="size-3" aria-hidden="true" />
      {label}
    </span>
  );
}
