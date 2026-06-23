import { Clock, Radio, Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScheduleStatus } from "@/features/schedule/types";

const config: Record<
  ScheduleStatus,
  { label: string; icon: typeof Clock; className: string }
> = {
  completed: { label: "Done", icon: Check, className: "bg-done/15 text-done" },
  live: { label: "Live now", icon: Radio, className: "bg-live/15 text-live" },
  soon: { label: "Starting soon", icon: AlertCircle, className: "bg-soon/15 text-soon" },
  upcoming: { label: "Upcoming", icon: Clock, className: "bg-white/5 text-ink-muted" },
  past: { label: "Past", icon: Clock, className: "bg-white/5 text-ink-faint" },
};

export function StatusBadge({ status }: { status: ScheduleStatus }) {
  const { label, icon: Icon, className } = config[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        className,
      )}
    >
      <Icon size={12} className={status === "live" ? "animate-pulse" : ""} />
      {label}
    </span>
  );
}
