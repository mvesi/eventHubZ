import { Chip } from "@/components/ui/Chip";
import { Avatar } from "@/components/ui/Avatar";
import { useScheduleFilters, type ScheduleFilter } from "@/store/useScheduleFilters";
import type { Profile } from "@/features/schedule/types";
import { cn } from "@/lib/utils";

const FILTERS: { id: ScheduleFilter; label: string }[] = [
  { id: "mine", label: "Mine" },
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Done" },
];

interface FilterBarProps {
  members: Profile[];
  /** Currently signed-in user, used for the "Mine" pill highlight. */
  meId?: string;
}

export function FilterBar({ members, meId }: FilterBarProps) {
  const { filter, setFilter, memberFocus, setMemberFocus } = useScheduleFilters();
  const showMembers = filter === "all" || filter === "upcoming";

  return (
    <div className="border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-2.5">
        {FILTERS.map((f) => (
          <Chip
            key={f.id}
            active={filter === f.id}
            onClick={() => setFilter(f.id)}
            tone={
              f.id === "upcoming" ? "soon" : f.id === "completed" ? "done" : "brand"
            }
          >
            {f.label}
          </Chip>
        ))}
      </div>

      {showMembers && members.length > 0 && (
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-2.5">
          <button
            onClick={() => setMemberFocus(null)}
            className={cn(
              "tap h-9 rounded-full px-3 text-sm font-medium",
              memberFocus === null
                ? "bg-brand text-white"
                : "bg-white/5 text-ink-muted",
            )}
          >
            Everyone
          </button>
          {members.map((m) => (
            <button
              key={m.id}
              onClick={() => setMemberFocus(m.id)}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-full pl-1.5 pr-3 text-sm font-medium transition active:scale-95",
                memberFocus === m.id
                  ? "bg-brand-soft text-brand ring-1 ring-brand/40"
                  : "bg-white/5 text-ink-muted",
              )}
            >
              <Avatar name={m.full_name} url={m.avatar_url} size="xs" />
              {m.id === meId ? "You" : m.full_name?.split(" ")[0] ?? "?"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
