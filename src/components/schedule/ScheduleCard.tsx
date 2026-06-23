import { Check, MapPin, StickyNote } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "./StatusBadge";
import { getScheduleStatus } from "@/features/schedule/types";
import type { ScheduleItem } from "@/features/schedule/types";
import { cn, formatTime } from "@/lib/utils";

interface ScheduleCardProps {
  item: ScheduleItem;
  onToggleComplete: (id: string, completed: boolean) => void;
  onOpen: (item: ScheduleItem) => void;
}

const accent: Record<string, string> = {
  // Left-border urgency indicator.
  live: "border-l-live",
  soon: "border-l-soon",
  upcoming: "border-l-border",
  completed: "border-l-done",
  past: "border-l-border",
};

export function ScheduleCard({ item, onToggleComplete, onOpen }: ScheduleCardProps) {
  const status = getScheduleStatus(item);
  const done = item.completed;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onOpen(item)}
      className={cn(
        "card cursor-pointer overflow-hidden border-l-4 p-3.5 transition active:scale-[0.99]",
        accent[status],
        done && "opacity-60",
        status === "soon" && "animate-pulse-ring",
      )}
    >
      <div className="flex items-start gap-3">
        {/* Tap-to-complete check */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(item.id, !item.completed);
          }}
          aria-label={done ? "Mark incomplete" : "Mark complete"}
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90",
            done
              ? "border-done bg-done text-white"
              : "border-ink-faint text-transparent hover:border-ink-muted",
          )}
        >
          <Check size={16} strokeWidth={3} />
        </button>

        <div className="min-w-0 flex-1">
          {/* Time + status row */}
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "text-sm font-semibold tabular-nums",
                done ? "text-ink-faint line-through" : "text-ink",
              )}
            >
              {formatTime(item.start_time)}
              {item.end_time && ` – ${formatTime(item.end_time)}`}
            </span>
            <StatusBadge status={status} />
          </div>

          {/* Location */}
          {item.location && (
            <div className="mb-1 flex items-center gap-1 text-sm text-ink-muted">
              <MapPin size={13} className="shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
          )}

          {/* Planner notes (dim when done) */}
          {item.planner_notes && (
            <p
              className={cn(
                "text-sm leading-snug",
                done ? "text-ink-faint line-through" : "text-ink-muted",
              )}
            >
              {item.planner_notes}
            </p>
          )}

          {/* Footer: assignees + team-notes indicator */}
          {(item.assignees?.length > 0 || item.team_notes) && (
            <div className="mt-2 flex items-center justify-between gap-2">
              {item.assignees?.length > 0 ? (
                <div className="flex -space-x-2">
                  {item.assignees.slice(0, 4).map((a) => (
                    <Avatar key={a.id} name={a.full_name} url={a.avatar_url} size="xs" />
                  ))}
                  {item.assignees.length > 4 && (
                    <span className="ml-3 self-center text-xs text-ink-faint">
                      +{item.assignees.length - 4}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs text-ink-faint">Unassigned</span>
              )}
              {item.team_notes && (
                <span className="flex items-center gap-1 text-xs text-brand">
                  <StickyNote size={12} />
                  Notes
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
