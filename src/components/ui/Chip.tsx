import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChipProps {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  /** Accent color when active. */
  tone?: "brand" | "soon" | "live" | "done" | "neutral";
}

const toneActive: Record<NonNullable<ChipProps["tone"]>, string> = {
  brand: "bg-brand text-white",
  soon: "bg-soon text-slate-900",
  live: "bg-live text-slate-900",
  done: "bg-done text-white",
  neutral: "bg-bg-subtle text-ink border border-border",
};

export function Chip({ children, active, onClick, tone = "brand" }: ChipProps) {
  const Comp = onClick ? "button" : "span";
  return (
    <Comp
      onClick={onClick}
      aria-pressed={onClick ? Boolean(active) : undefined}
      className={cn(
        "chip",
        active
          ? toneActive[tone]
          : "bg-white/5 text-ink-muted border border-transparent",
      )}
    >
      {children}
    </Comp>
  );
}
