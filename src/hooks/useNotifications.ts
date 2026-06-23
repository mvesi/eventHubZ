import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { scheduleKeys } from "@/features/schedule/scheduleQueries";
import { useAuthStore } from "@/store/useAuth";
import { scheduleToDate, formatTime } from "@/lib/utils";
import { SOON_MINUTES } from "@/features/schedule/types";
import type { ScheduleItem } from "@/features/schedule/types";

/**
 * Foreground notification scheduler.
 *
 * Polls the cached schedule every 60s while the app is open. For any task
 * assigned to me that starts within SOON_MINUTES (default 15) and that I
 * haven't already been alerted for, fire a local notification.
 *
 * v1 scope: foreground only. See README for the VAPID + pg_cron upgrade path
 * to deliver notifications even when the app is backgrounded.
 */
export function useNotifications() {
  const qc = useQueryClient();
  const me = useAuthStore((s) => s.profile);
  const alerted = useRef<Set<string>>(new Set());

  // Ask for permission lazily, on first dashboard mount, after a user gesture.
  // Most browsers require a user gesture; we opportunistically request, and if
  // it fails the scheduler silently no-ops.
  useEffect(() => {
    if (typeof Notification === "undefined") return;
    if (Notification.permission === "default") {
      // Defer slightly so it doesn't race with initial render.
      const t = setTimeout(() => Notification.requestPermission().catch(() => {}), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!me?.id) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;

    const tick = () => {
      const items = qc.getQueryData<ScheduleItem[]>(scheduleKeys.list());
      if (!items) return;
      const now = new Date();
      for (const it of items) {
        if (it.completed) continue;
        const mine = it.assignees?.some((a) => a.id === me.id);
        if (!mine) continue;
        if (alerted.current.has(it.id)) continue;

        const start = scheduleToDate(it.date, it.start_time);
        const mins = (start.getTime() - now.getTime()) / 60000;
        if (mins >= 0 && mins <= SOON_MINUTES) {
          alerted.current.add(it.id);
          try {
            new Notification(`Up next: ${formatTime(it.start_time)}`, {
              body: it.location ? `📍 ${it.location}` : "Task starting soon",
              tag: it.id,
            });
          } catch {
            // Some browsers require a service-worker registration; ignore failures.
          }
        }
      }
    };

    tick(); // fire once immediately
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [me?.id, qc]);
}
