import { getTech } from "@/lib/content";
import { cn } from "@/lib/cn";

/** Full-colour technology logo from /public/icons/tech (sourced from Devicon). */
export function TechIcon({ id, size = 20, className }: { id: string; size?: number; className?: string }) {
  const t = getTech(id);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs; next/image adds no value here
    <img src={`/icons/tech/${t.icon}.svg`} alt="" width={size} height={size} loading="lazy" decoding="async" className={cn("shrink-0 object-contain", className)} />
  );
}

export function TechBadge({ id, className }: { id: string; className?: string }) {
  const t = getTech(id);
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border border-line bg-elevated/60 px-2 py-1 font-mono text-[12px] text-muted", className)}>
      <TechIcon id={id} size={14} />
      {t.name}
    </span>
  );
}
