import { addDays } from "./time";

export const usingSampleData = !process.env.API_FOOTBALL_KEY;

/** API-Football Free plan: 100 requests/day, only yesterday/today/tomorrow, no current-season tables. */
export const PAID = process.env.API_FOOTBALL_PLAN === "paid";

/** Days before/after today that have data. */
export const DAY_RANGE = usingSampleData || PAID ? { back: 3, ahead: 3 } : { back: 1, ahead: 1 };

/** The Free plan counts days in UTC, so check against the UTC date, not Moscow's. */
export function dateAllowed(date: string, now = new Date()): boolean {
  if (usingSampleData || PAID) return true;
  const utcToday = now.toISOString().slice(0, 10);
  return date >= addDays(utcToday, -1) && date <= addDays(utcToday, 1);
}
