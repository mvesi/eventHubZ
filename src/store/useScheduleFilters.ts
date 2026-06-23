import { create } from "zustand";

export type ScheduleFilter = "mine" | "all" | "completed" | "upcoming";

interface ScheduleFilters {
  filter: ScheduleFilter;
  /** When filter === "all", an optional specific teammate to focus on. */
  memberFocus: string | null;
  setFilter: (f: ScheduleFilter) => void;
  setMemberFocus: (id: string | null) => void;
  reset: () => void;
}

export const useScheduleFilters = create<ScheduleFilters>((set) => ({
  filter: "mine",
  memberFocus: null,
  setFilter: (filter) => set({ filter, memberFocus: null }),
  setMemberFocus: (memberFocus) => set({ memberFocus }),
  reset: () => set({ filter: "mine", memberFocus: null }),
}));
