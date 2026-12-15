import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-[transform,background-color,border-color,box-shadow,color] duration-200 ease-[var(--ease-out-expo)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 select-none whitespace-nowrap";
const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white shadow-[0_0_0_1px_rgb(87_154_255/0.6)_inset,0_8px_24px_-8px_rgb(55_122_255/0.7)] hover:bg-bright hover:shadow-[0_0_0_1px_rgb(102_189_255/0.8)_inset,0_10px_32px_-6px_rgb(55_122_255/0.85)] hover:-translate-y-px",
  secondary: "border border-line-strong bg-elevated/70 text-fg hover:border-bright/50 hover:bg-elevated hover:-translate-y-px",
  ghost: "text-muted hover:text-fg hover:bg-elevated/60",
};
const sizes: Record<Size, string> = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-[15px]" };

type CommonProps = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  external,
  ...rest
}: CommonProps & { href: string; external?: boolean } & Omit<ComponentProps<"a">, "href" | "className" | "children">) {
  const cls = cn(base, variants[variant], sizes[size], className);
  if (external || href.startsWith("http") || href.startsWith("mailto:") || href.endsWith(".pdf")) {
    return (
      <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </button>
  );
}
