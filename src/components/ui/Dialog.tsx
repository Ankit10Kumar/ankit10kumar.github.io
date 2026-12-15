"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Native <dialog>: focus trapping, Escape and inert background come for free. */
export function Dialog({
  open,
  onClose,
  labelledBy,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn(
        "m-auto w-[calc(100%-32px)] max-w-lg rounded-2xl border border-line-strong bg-surface p-0 text-fg shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)] backdrop:bg-transparent open:animate-[dialog-in_0.3s_var(--ease-out-expo)]",
        className,
      )}
    >
      <div className="relative p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 grid size-9 place-items-center rounded-lg text-muted transition hover:bg-elevated hover:text-fg"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
