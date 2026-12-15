import { cn } from "@/lib/cn";

export function StatusDot({ className, color = "success" }: { className?: string; color?: "success" | "warn" }) {
  const bg = color === "success" ? "bg-success" : "bg-warn";
  return (
    <span className={cn("relative inline-flex size-2.5", className)} aria-hidden="true">
      <span className={cn("absolute inset-0 rounded-full animate-pulse-ring", bg)} />
      <span className={cn("relative inline-flex size-2.5 rounded-full shadow-[0_0_10px_currentColor]", bg, color === "success" ? "text-success" : "text-warn")} />
    </span>
  );
}
