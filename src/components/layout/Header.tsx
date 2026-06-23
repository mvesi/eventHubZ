import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Right-side actions (avatar, menu). */
  right?: ReactNode;
  /** Optional left back-button affordance. */
  left?: ReactNode;
  className?: string;
}

export function Header({ title, subtitle, right, left, className }: HeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 bg-bg/85 backdrop-blur-md border-b border-border",
        className,
      )}
      style={{ paddingTop: "var(--sat)", paddingLeft: "var(--sal)", paddingRight: "var(--sar)" }}
    >
      <div className="flex items-center justify-between gap-3 px-4 h-14">
        <div className="flex min-w-0 items-center gap-2">
          {left}
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold leading-tight text-ink">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-xs text-ink-muted">{subtitle}</p>
            )}
          </div>
        </div>
        {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
      </div>
    </header>
  );
}

/** Compact avatar button used in the header for the signed-in user. */
export function HeaderAvatar({
  name,
  url,
  onClick,
}: {
  name?: string | null;
  url?: string | null;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label="Account"
      className="tap h-10 w-10 rounded-full p-0 ring-1 ring-border active:scale-95"
    >
      <Avatar name={name} url={url} size="md" />
    </button>
  );
}
