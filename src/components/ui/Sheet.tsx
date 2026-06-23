import { useEffect } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  /** Optional footer pinned to the bottom (e.g. primary action). */
  footer?: ReactNode;
}

/**
 * Bottom sheet — the primary detail/dispatch surface on mobile. Slides up from
 * the bottom, dims the rest of the screen, and respects the iOS home-indicator
 * safe area. Closes on backdrop tap and Escape.
 */
export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/60 animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative w-full max-w-md bg-bg-card border-t border-border rounded-t-2xl shadow-sheet",
          "animate-slide-up flex flex-col max-h-[88vh]",
        )}
        style={{ paddingBottom: "var(--sab)" }}
      >
        {/* Grabber + header */}
        <div className="flex justify-center pt-2">
          <span className="h-1.5 w-10 rounded-full bg-border" />
        </div>
        <div className="flex items-start justify-between gap-3 px-4 pt-3 pb-2">
          <div className="min-w-0 flex-1 text-base font-semibold text-ink">
            {title}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="tap -mr-2 h-9 w-9 px-0 text-ink-muted hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4">{children}</div>

        {footer && (
          <div className="border-t border-border px-4 pt-3 pb-3">{footer}</div>
        )}
      </div>
    </div>
  );
}
