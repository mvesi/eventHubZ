import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { scheduleKeys } from "./scheduleQueries";

/**
 * Subscribe to Postgres Changes on the schedule tables. Any write (from this
 * client, another tab, or a teammate) invalidates the list so TanStack Query
 * re-fetches fresh data. Cheaper and more robust than hand-merging payloads.
 *
 * Wire this once at the dashboard level.
 */
export function useScheduleRealtime() {
  const qc = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel("schedule-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "schedule_items" },
        () => qc.invalidateQueries({ queryKey: scheduleKeys.list() }),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "schedule_assignments" },
        () => qc.invalidateQueries({ queryKey: scheduleKeys.list() }),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);
}
