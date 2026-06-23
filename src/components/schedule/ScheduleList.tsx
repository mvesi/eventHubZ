import { useMemo, useState } from "react";
import { CalendarClock } from "lucide-react";
import { FilterBar } from "./FilterBar";
import { ScheduleCard } from "./ScheduleCard";
import { DetailSheet } from "./DetailSheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { useScheduleItems, useTeamMembers } from "@/features/schedule/scheduleQueries";
import { useScheduleMutations } from "@/features/schedule/useScheduleMutations";
import { useScheduleFilters } from "@/store/useScheduleFilters";
import { useAuthStore } from "@/store/useAuth";
import { isUpcomingSoon, type ScheduleItem } from "@/features/schedule/types";
import { todayKey } from "@/lib/utils";

export function ScheduleList() {
  const me = useAuthStore((s) => s.profile);
  const { filter, memberFocus } = useScheduleFilters();
  const { data: items, isLoading, isError, refetch, isFetching } = useScheduleItems();
  const { data: members } = useTeamMembers();
  const { toggleComplete, saveTeamNotes } = useScheduleMutations();
  const [open, setOpen] = useState<ScheduleItem | null>(null);

  // Apply the active filter + optional member focus.
  const filtered = useMemo(() => {
    if (!items) return [];
    const meId = me?.id;
    const focus = filter === "all" || filter === "upcoming" ? memberFocus : null;
    return items.filter((it) => {
      if (filter === "completed") return it.completed;
      if (filter === "upcoming" && !isUpcomingSoon(it)) return false;
      if (filter === "upcoming" && it.completed) return false;
      // "mine" + "all" both hide completed by default (clarity over history);
      // "completed" already returned above.
      if (it.completed) return false;
      if (focus) return it.assignees?.some((a) => a.id === focus);
      if (filter === "mine" && meId) {
        return it.assignees?.some((a) => a.id === meId);
      }
      return true;
    });
  }, [items, filter, memberFocus, me?.id]);

  // Group by date for a glanceable run-of-show.
  const grouped = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>();
    for (const it of filtered) {
      const arr = map.get(it.date) ?? [];
      arr.push(it);
      map.set(it.date, arr);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (isError) {
    return (
      <EmptyState
        icon={<CalendarClock size={22} />}
        title="Couldn't load the run of show"
        description="Check your connection and try again."
        action={
          <button onClick={() => refetch()} className="tap bg-brand text-white">
            Retry
          </button>
        }
      />
    );
  }

  return (
    <>
      <FilterBar members={members ?? []} meId={me?.id} />

      {isFetching && (
        <div className="flex justify-center py-2">
          <Spinner className="h-4 w-4" />
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarClock size={22} />}
          title={emptyTitle(filter)}
          description={emptyDescription(filter)}
        />
      ) : (
        <div className="space-y-5 px-4 py-3">
          {grouped.map(([date, list]) => (
            <section key={date}>
              <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                {dateLabel(date)} · {list.length}
              </h2>
              <div className="space-y-2.5">
                {list.map((it) => (
                  <ScheduleCard
                    key={it.id}
                    item={it}
                    onToggleComplete={(id, completed) =>
                      toggleComplete.mutate({ id, completed })
                    }
                    onOpen={setOpen}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <DetailSheet
        item={open}
        onClose={() => setOpen(null)}
        onToggleComplete={(id, completed) => toggleComplete.mutate({ id, completed })}
        onSaveNotes={(id, notes) => saveTeamNotes.mutate({ id, team_notes: notes })}
      />
    </>
  );
}

function emptyTitle(filter: string): string {
  switch (filter) {
    case "mine":
      return "You're all caught up";
    case "completed":
      return "Nothing completed yet";
    case "upcoming":
      return "Nothing in the next 4 hours";
    default:
      return "No tasks scheduled";
  }
}

function emptyDescription(filter: string): string {
  switch (filter) {
    case "mine":
      return "Tasks assigned to you will show up here in real time.";
    case "upcoming":
      return "Tasks starting within the next few hours appear here.";
    default:
      return "Tasks added to the run of show sync here instantly.";
  }
}

function dateLabel(date: string): string {
  const today = todayKey();
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date === today) return "Today";
  if (tomorrow.toDateString() === dt.toDateString()) return "Tomorrow";
  return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}
