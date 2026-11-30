import Link from "next/link";
import type { Metadata } from "next";
import { data } from "@/lib/data";
import { DAY_RANGE, dateAllowed, usingSampleData } from "@/lib/plan";
import { addDays, formatDateLong, isValidDate, todayISO } from "@/lib/time";
import type { Match } from "@/lib/types";
import { Card } from "@/components/Layout";
import { LeagueGroupedMatches } from "@/components/MatchList";
import { AutoRefresh } from "@/components/Client";
import { isLive } from "@/components/MatchRow";

export const metadata: Metadata = { title: "Календарь матчей" };
export const dynamic = "force-dynamic";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function monthTitle(month: string) {
  const s = new Intl.DateTimeFormat("ru-RU", { timeZone: "UTC", month: "long", year: "numeric" })
    .format(new Date(month + "-15T12:00:00Z"))
    .replace(/\s*г\.$/, "");
  return s[0].toUpperCase() + s.slice(1);
}

function shiftMonth(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

function monthDays(month: string): string[] {
  const [y, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
}

/** Days whose match counts we load. Real API: only the plan's days, so the calendar costs no extra requests. */
function countable(date: string, today: string) {
  if (usingSampleData) return true;
  return dateAllowed(date) && date >= addDays(today, -DAY_RANGE.back) && date <= addDays(today, DAY_RANGE.ahead);
}

export default async function CalendarPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const today = todayISO();
  const date = isValidDate(sp.date) ? sp.date : today;
  const month = sp.month && /^\d{4}-\d{2}$/.test(sp.month) ? sp.month : date.slice(0, 7);
  const days = monthDays(month);

  const counts = new Map<string, { total: number; live: boolean }>();
  await Promise.all(
    days.filter((d) => countable(d, today)).map(async (d) => {
      const ms = await data.getMatchesByDate(d).catch(() => [] as Match[]);
      counts.set(d, { total: ms.length, live: ms.some(isLive) });
    }),
  );

  const selectedAvailable = usingSampleData || dateAllowed(date);
  let matches: Match[] = [];
  let failed = false;
  if (selectedAvailable) {
    try {
      matches = await data.getMatchesByDate(date);
    } catch (e) {
      console.error(e);
      failed = true;
    }
  }

  const lead = (new Date(days[0] + "T12:00:00Z").getUTCDay() + 6) % 7; // Monday-first offset
  const cells: (string | null)[] = [...Array(lead).fill(null), ...days];
  while (cells.length % 7) cells.push(null);

  const link = (params: { month?: string; date?: string }) => {
    const q = new URLSearchParams();
    if (params.date) q.set("date", params.date);
    if (params.month) q.set("month", params.month);
    return `/calendar?${q}`;
  };

  return (
    <div className="space-y-4">
      <AutoRefresh enabled={matches.some(isLive)} />
      <h1 className="text-2xl font-bold text-white">Календарь матчей</h1>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card
          title={monthTitle(month)}
          right={
            <div className="flex gap-1">
              <Link href={link({ month: shiftMonth(month, -1), date })} aria-label="Предыдущий месяц" className="rounded-md px-2.5 py-0.5 text-slate-300 hover:bg-card-2">←</Link>
              <Link href={link({ date: today })} className="rounded-md px-2.5 py-0.5 text-xs text-slate-300 hover:bg-card-2">Сегодня</Link>
              <Link href={link({ month: shiftMonth(month, 1), date })} aria-label="Следующий месяц" className="rounded-md px-2.5 py-0.5 text-slate-300 hover:bg-card-2">→</Link>
            </div>
          }
          className="self-start"
        >
          <div className="p-3">
            <div className="mb-1 grid grid-cols-7 text-center text-[11px] text-muted">
              {WEEKDAYS.map((w) => <div key={w} className="py-1">{w}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((d, i) => {
                if (!d) return <div key={i} />;
                const c = counts.get(d);
                const available = usingSampleData || dateAllowed(d);
                const selected = d === date;
                const isToday = d === today;
                const cls = `relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                  selected
                    ? "bg-accent font-bold text-white"
                    : available
                      ? `bg-card-2 text-white hover:bg-white/10 ${isToday ? "ring-1 ring-accent" : ""}`
                      : "text-muted/50"
                }`;
                const inner = (
                  <>
                    <span>{Number(d.slice(8))}</span>
                    {c && c.total > 0 && (
                      <span className={`text-[10px] leading-none ${selected ? "text-white/80" : "text-muted"}`}>
                        {c.total}
                      </span>
                    )}
                    {c?.live && <span className="live-dot absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-live" />}
                  </>
                );
                return available ? (
                  <Link key={d} href={link({ date: d, month })} className={cls} aria-current={selected ? "date" : undefined}>
                    {inner}
                  </Link>
                ) : (
                  <span key={d} className={cls} title="Нет данных на эту дату">{inner}</span>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
              <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-live" /> идут матчи</span>
              <span>цифра — число матчей</span>
            </div>
            {!usingSampleData && DAY_RANGE.back < 3 && (
              <p className="mt-3 rounded-lg bg-card-2 px-3 py-2 text-[11px] text-muted">
                Сейчас доступны матчи за вчера, сегодня и завтра.
              </p>
            )}
          </div>
        </Card>

        <Card title={`Матчи на ${formatDateLong(date)}`} right={<span className="text-xs text-muted">{matches.length ? `${matches.length} матч.` : ""}</span>}>
          {!selectedAvailable ? (
            <p className="px-4 py-10 text-center text-sm text-muted">Нет данных на эту дату.</p>
          ) : failed ? (
            <p className="px-4 py-10 text-center text-sm text-live">Не удалось загрузить матчи: источник данных временно недоступен</p>
          ) : matches.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted">В этот день матчей нет.</p>
          ) : (
            <LeagueGroupedMatches matches={matches} />
          )}
        </Card>
      </div>
    </div>
  );
}
