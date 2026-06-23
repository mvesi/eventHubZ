import { useEffect, useState } from "react";
import { MapPin, Clock, Users, StickyNote } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "./StatusBadge";
import { getScheduleStatus } from "@/features/schedule/types";
import type { ScheduleItem } from "@/features/schedule/types";
import { formatTime, cn } from "@/lib/utils";

interface DetailSheetProps {
  item: ScheduleItem | null;
  onClose: () => void;
  onToggleComplete: (id: string, completed: boolean) => void;
  onSaveNotes: (id: string, notes: string) => void;
}

export function DetailSheet({ item, onClose, onToggleComplete, onSaveNotes }: DetailSheetProps) {
  // Local notes state so typing is instant; committed on save/close.
  const [notes, setNotes] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (item) {
      setNotes(item.team_notes ?? "");
      setDirty(false);
    }
  }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item) return null;
  const status = getScheduleStatus(item);

  function handleSave() {
    if (!item || !dirty) {
      onClose();
      return;
    }
    onSaveNotes(item.id, notes);
    onClose();
  }

  return (
    <Sheet
      open={Boolean(item)}
      onClose={handleSave}
      title={
        <div className="flex items-center gap-2">
          <StatusBadge status={status} />
          <span className="text-sm font-normal text-ink-muted tabular-nums">
            {formatTime(item.start_time)}
            {item.end_time && ` – ${formatTime(item.end_time)}`}
          </span>
        </div>
      }
      footer={
        <Button
          size="lg"
          variant={item.completed ? "secondary" : "primary"}
          className="w-full"
          onClick={() => {
            onToggleComplete(item.id, !item.completed);
          }}
        >
          {item.completed ? "Mark incomplete" : "Mark complete"}
        </Button>
      }
    >
      {/* Location */}
      {item.location && (
        <div className="mb-3 flex items-center gap-2 text-sm text-ink">
          <MapPin size={16} className="text-ink-muted" />
          {item.location}
        </div>
      )}

      {/* Planner notes */}
      {item.planner_notes && (
        <div className="mb-4 rounded-xl bg-bg-subtle p-3">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
            <StickyNote size={12} /> Planner notes
          </div>
          <p className="text-sm leading-snug text-ink">{item.planner_notes}</p>
        </div>
      )}

      {/* Assignees */}
      {item.assignees?.length > 0 && (
        <div className="mb-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
            <Users size={12} /> Assigned
          </div>
          <div className="space-y-2">
            {item.assignees.map((a) => (
              <div key={a.id} className="flex items-center gap-2.5">
                <Avatar name={a.full_name} url={a.avatar_url} size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-ink">
                    {a.full_name ?? a.email}
                  </div>
                  {a.title && <div className="truncate text-xs text-ink-muted">{a.title}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team notes editor */}
      <div className="mb-2">
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="team-notes"
            className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-faint"
          >
            <Clock size={12} /> Team notes
          </label>
          {dirty && <span className="text-xs text-soon">Unsaved</span>}
        </div>
        <textarea
          id="team-notes"
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setDirty(true);
          }}
          rows={4}
          placeholder="Add updates, status, handoffs…"
          className={cn("input resize-none", dirty && "ring-2 ring-soon/40")}
        />
        {dirty && (
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => {
              setNotes(item.team_notes ?? "");
              setDirty(false);
            }}
          >
            Discard changes
          </Button>
        )}
      </div>
    </Sheet>
  );
}
