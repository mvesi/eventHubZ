import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** ISO date parts -> 'YYYY-MM-DD' in local time (avoids UTC off-by-one). */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

/** Combine a date key + 'HH:MM:SS' into a real Date for status math. */
export function scheduleToDate(dateKey: string, time: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y, m - 1, d, hh ?? 0, mm ?? 0, 0);
}

/** '14:30:00' -> '2:30 PM' */
export function formatTime(time: string): string {
  const [hh, mm] = time.split(":").map(Number);
  const period = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm ?? 0).padStart(2, "0")} ${period}`;
}

/** Minutes from now until the given Date (negative if past). */
export function minutesUntil(d: Date): number {
  return Math.round((d.getTime() - Date.now()) / 60000);
}

/** Initials for an avatar fallback. */
export function initials(name?: string | null): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
