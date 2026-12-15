import { cn } from "@/lib/cn";

/** "AK." wordmark: Space Grotesk letters with a gradient full stop. */
export function Monogram({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "text-lg", md: "text-xl", lg: "text-3xl" };
  return (
    <span className={cn("inline-flex items-baseline font-display font-bold tracking-[-0.06em] text-fg", sizes[size], className)}>
      AK
      <span className="ml-[1px] inline-block size-[0.32em] translate-y-[-0.02em] rounded-full bg-gradient-to-br from-primary to-cyan shadow-[0_0_12px_rgb(87_154_255/0.8)]" aria-hidden="true" />
    </span>
  );
}
