import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";
import { scheduleKeys } from "./scheduleQueries";
import { toast } from "@/components/ui/Toast";
import { getScheduleStatus } from "./types";
import type { ScheduleItem } from "./types";

// The postgrest-js `update()` generic doesn't infer the values shape when the
// Database type is hand-authored, so we anchor on the table's `Update` type
// explicitly. This is the recommended pattern for typed mutations.
type ScheduleUpdate = Database["public"]["Tables"]["schedule_items"]["Update"];

/**
 * Optimistic mutations for the two write paths in v1: toggling complete and
 * editing team notes. Each updates the cache immediately, then rolls back with
 * a toast if the server rejects it — so the UI always feels instant.
 */
export function useScheduleMutations() {
  const qc = useQueryClient();
  const key = scheduleKeys.list();

  /** Read+patch the cached list immutably. */
  const patchList = (modifier: (items: ScheduleItem[]) => ScheduleItem[]) => {
    const current = qc.getQueryData<ScheduleItem[]>(key);
    if (current) qc.setQueryData<ScheduleItem[]>(key, modifier(current));
    return current;
  };

  const toggleComplete = useMutation<
    void,
    Error,
    { id: string; completed: boolean },
    { previous: ScheduleItem[] | undefined }
  >({
    async mutationFn({ id, completed }) {
      const patch: ScheduleUpdate = { completed };
      const { error } = await supabase
        .from("schedule_items")
        .update(patch)
        .eq("id", id);
      if (error) throw error;
    },
    onMutate({ id, completed }) {
      const previous = patchList((items) =>
        items.map((it) => (it.id === id ? { ...it, completed } : it)),
      );
      return { previous };
    },
    onError(_e, _vars, ctx) {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error("Couldn't update task. Reverted.");
    },
    onSuccess(_data, { completed }) {
      toast.success(completed ? "Marked complete ✓" : "Marked incomplete");
    },
    onSettled() {
      qc.invalidateQueries({ queryKey: key });
    },
  });

  const saveTeamNotes = useMutation<
    void,
    Error,
    { id: string; team_notes: string },
    { previous: ScheduleItem[] | undefined }
  >({
    async mutationFn({ id, team_notes }) {
      const patch: ScheduleUpdate = { team_notes };
      const { error } = await supabase
        .from("schedule_items")
        .update(patch)
        .eq("id", id);
      if (error) throw error;
    },
    onMutate({ id, team_notes }) {
      const previous = patchList((items) =>
        items.map((it) => (it.id === id ? { ...it, team_notes } : it)),
      );
      return { previous };
    },
    onError(_e, _vars, ctx) {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error("Couldn't save notes. Reverted.");
    },
    onSettled() {
      qc.invalidateQueries({ queryKey: key });
    },
  });

  return { toggleComplete, saveTeamNotes };
}

/** Convenience: invalidate the schedule list (used by the realtime hook). */
export function useInvalidateSchedule() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: scheduleKeys.list() });
}

/** Re-export for UI components that key status off the live list. */
export { getScheduleStatus };
