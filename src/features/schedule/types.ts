import type { Database } from "@/lib/database.types";
import { scheduleToDate } from "@/lib/utils";

export type ScheduleItem = Database["public"]["Views"]["schedule_with_assignees"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

/**
 * A task's live operational status, derived from completed flag + start/end times.
 * This is the single source of truth for urgency coloring in the UI.
 */
export type ScheduleStatus = "completed" | "live" | "soon" | "upcoming" | "past";

/** "Soon" threshold: task starts within this many minutes → amber pulse. */
export const SOON_MINUTES = 15;

export function getScheduleStatus(item: ScheduleItem, now = new Date()): ScheduleStatus {
  if (item.completed) return "completed";
  const start = scheduleToDate(item.date, item.start_time);
  const end = item.end_time ? scheduleToDate(item.date, item.end_time) : null;
  const minsToStart = (start.getTime() - now.getTime()) / 60000;
  if (end && now >= start && now <= end) return "live";
  if (minsToStart >= 0 && minsToStart <= SOON_MINUTES) return "soon";
  if (minsToStart > SOON_MINUTES) return "upcoming";
  return "past";
}

/** "Upcoming" filter = starts within the next N hours (default 4). */
export const UPCOMING_HOURS = 4;

export function isUpcomingSoon(item: ScheduleItem, now = new Date(), hours = UPCOMING_HOURS): boolean {
  if (item.completed) return false;
  const start = scheduleToDate(item.date, item.start_time);
  const mins = (start.getTime() - now.getTime()) / 60000;
  return mins >= 0 && mins <= hours * 60;
}
