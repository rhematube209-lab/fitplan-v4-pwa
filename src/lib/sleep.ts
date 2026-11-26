import { getLocalDateKey } from "@/data/defaults";
import { roundTo } from "@/lib/nutrition";

/**
 * Calculates sleep duration in hours between HH:MM bedtime and HH:MM wake-up time.
 * Correctly crosses midnight (e.g. 23:30 -> 07:00 = 7.5 h, 01:00 -> 09:00 = 8.0 h).
 */
export function calculateSleepDurationHours(
  bedTime: string,
  wakeTime: string
): number {
  const parseMinutes = (hhmm: string): number | null => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  };

  const bedMin = parseMinutes(bedTime);
  const wakeMin = parseMinutes(wakeTime);
  if (bedMin === null || wakeMin === null) return 0;

  let diff = wakeMin - bedMin;
  if (diff <= 0) {
    diff += 24 * 60;
  }
  return roundTo(diff / 60, 2);
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

export function getDayIndexMonSun(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  return (dt.getDay() + 6) % 7;
}

export function getLocalTimeHHMM(date: Date = new Date()): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  return dt.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
