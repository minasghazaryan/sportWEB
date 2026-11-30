export const TZ = "Europe/Moscow";

export function todayISO(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isValidDate(s: string | undefined): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T12:00:00Z"));
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function formatDateLong(isoOrDate: string): string {
  const d = isoOrDate.length === 10 ? new Date(isoOrDate + "T12:00:00Z") : new Date(isoOrDate);
  return new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" }).format(d);
}

export function formatDateShort(isoOrDate: string): string {
  const d = isoOrDate.length === 10 ? new Date(isoOrDate + "T12:00:00Z") : new Date(isoOrDate);
  return new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "2-digit" }).format(d);
}

export function weekdayShort(date: string): string {
  return new Intl.DateTimeFormat("ru-RU", { timeZone: "UTC", weekday: "short" }).format(new Date(date + "T12:00:00Z"));
}

export function dayOfMonth(date: string): number {
  return Number(date.slice(8, 10));
}

/** Football season start year (European calendar: season starts in July). */
export function seasonYear(date = todayISO()): number {
  const [y, m] = date.split("-").map(Number);
  return m >= 7 ? y : y - 1;
}
