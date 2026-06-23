import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { ScheduleItem, Profile } from "./types";

export const scheduleKeys = {
  all: ["schedule"] as const,
  list: () => [...scheduleKeys.all, "list"] as const,
  members: () => ["team", "members"] as const,
};

/** Fetch the run-of-show, ordered by date then start time. */
export function useScheduleItems() {
  return useQuery<ScheduleItem[]>({
    queryKey: scheduleKeys.list(),
    placeholderData: keepPreviousData,
    async queryFn() {
      const { data, error } = await supabase
        .from("schedule_with_assignees")
        .select("*")
        .order("date", { ascending: true })
        .order("start_time", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ScheduleItem[];
    },
  });
}

/** Fetch the team directory for filters + assignments. */
export function useTeamMembers() {
  return useQuery<Profile[]>({
    queryKey: scheduleKeys.members(),
    async queryFn() {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("full_name", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
