import Link from "next/link";
import { data } from "@/lib/data";
import { LEAGUES, leagueById } from "@/lib/leagues";
import { addDays, dayOfMonth, formatDateLong, formatTime, isValidDate, todayISO, weekdayShort } from "@/lib/time";
import type { Match } from "@/lib/types";
import { MatchRow, isLive } from "@/components/MatchRow";
import { Country, LeagueBadge, TeamBadge } from "@/components/TeamBadge";
import { AutoRefresh, Countdown } from "@/components/Client";
import { LeagueGroupedMatches } from "@/components/MatchList";
import { DAY_RANGE } from "@/lib/plan";
import { Card } from "@/components/Layout";

export const dynamic = "force-dynamic";

type Status = "all" | "live" | "finished" | "upcoming";
type Sort = "league" | "time";

const STATUS_TABS: { id: Status; label: string; test: (m: Match) => boolean }[] = [
  { id: "all", label: "Все", test: () => true },
  { id: "live", label: "Live", test: isLive },
  { id: "finished", label: "Завершённые", test: (m) => m.status === "finished" },
  { id: "upcoming", label: "Предстоящие", test: (m) => m.status === "upcoming" || m.status === "postponed" },
];

function href(params: { date: string; status: Status; sort: Sort }, today: string) {
  const q = new URLSearchParams();
  if (params.date !== today) q.set("date", params.date);
  if (params.status !== "all") q.set("status", params.status);
  if (params.sort !== "league") q.set("sort", params.sort);
  const s = q.toString();
  return s ? `/?${s}` : "/";
}

function pickTopMatch(matches: Match[]): Match | undefined {
  const prio = (m: Match) => leagueById(m.leagueId)?.priority ?? 99;
  const rank = (m: Match) => (isLive(m) ? 0 : m.status === "upcoming" ? 1 : 2);
  return [...matches].sort((a, b) => rank(a) - rank(b) || prio(a) - prio(b) || a.kickoff.localeCompare(b.kickoff))[0];
}

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const today = todayISO();
  const date = isValidDate(sp.date) ? sp.date : today;
  const status: Status = STATUS_TABS.some((t) => t.id === sp.status) ? (sp.status as Status) : "all";
  const sort: Sort = sp.sort === "time" ? "time" : "league";

  let matches: Match[] = [];
  let error: string | null = null;
  try {
    matches = await data.getMatchesByDate(date);
  } catch (e) {
    console.error(e);
    error = "источник данных временно недоступен";
  }

  const tab = STATUS_TABS.find((t) => t.id === status)!;
  const visible = matches.filter(tab.test).sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  const top = pickTopMatch(matches);
  const anyLive = matches.some(isLive);


  return (
    <div className="space-y-5">
      <AutoRefresh enabled={anyLive} />
      <h1 className="sr-only">Футбол онлайн — матчи на {formatDateLong(date)}</h1>

      {top && <TopMatch match={top} />}

      {/* Top leagues */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {LEAGUES.filter((l) => l.top5).map((l) => (
          <Link
            key={l.id}
            href={`/league/${l.id}`}
            className="group relative overflow-hidden rounded-xl border border-line bg-card p-3 transition-colors hover:border-white/20"
          >
            <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-25 blur-xl" style={{ background: l.color }} />
            <LeagueBadge league={l} size={28} />
            <div className="mt-2 text-sm font-semibold text-white">{l.name}</div>
            <Country league={l} className="text-xs text-muted" />
          </Link>
        ))}
      </div>

      {/* Date strip */}
      <nav className="flex gap-1.5 overflow-x-auto no-scrollbar" aria-label="Дата">
        {Array.from({ length: DAY_RANGE.back + DAY_RANGE.ahead + 1 }, (_, i) => addDays(today, i - DAY_RANGE.back)).map((d) => {
          const active = d === date;
          return (
            <Link
              key={d}
              href={href({ date: d, status, sort }, today)}
              className={`flex min-w-14 flex-1 flex-col items-center rounded-lg border px-2 py-1.5 text-xs ${
                active ? "border-accent bg-accent/10 text-white" : "border-line bg-card text-slate-300 hover:border-white/20"
              }`}
            >
              <span className="text-muted">{d === today ? "Сегодня" : weekdayShort(d)}</span>
              <span className="text-base font-semibold">{dayOfMonth(d)}</span>
            </Link>
          );
        })}
        <Link
          href={`/calendar?date=${date}`}
          className="flex min-w-14 flex-col items-center justify-center rounded-lg border border-line bg-card px-3 py-1.5 text-xs text-slate-300 hover:border-accent hover:text-white"
          aria-label="Открыть календарь"
        >
          <span className="text-base leading-none">📅</span>
          <span className="mt-0.5 text-muted">Календарь</span>
        </Link>
      </nav>

      <Card
        title={
          <div className="flex flex-wrap items-center gap-1">
            {STATUS_TABS.map((t) => {
              const n = matches.filter(t.test).length;
              const active = t.id === status;
              return (
                <Link
                  key={t.id}
                  href={href({ date, status: t.id, sort }, today)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    active ? "bg-white text-bg" : "text-slate-300 hover:bg-card-2"
                  }`}
                >
                  {t.id === "live" && n > 0 && <span className="live-dot mr-1 inline-block h-1.5 w-1.5 rounded-full bg-live align-middle" />}
                  {t.label} <span className={active ? "text-bg/60" : "text-muted"}>{n}</span>
                </Link>
              );
            })}
          </div>
        }
        right={
          <div className="flex shrink-0 rounded-full border border-line p-0.5 text-xs">
            {(["league", "time"] as Sort[]).map((s) => (
              <Link
                key={s}
                href={href({ date, status, sort: s }, today)}
                className={`rounded-full px-2.5 py-0.5 ${s === sort ? "bg-card-2 text-white" : "text-muted"}`}
              >
                {s === "league" ? "По лигам" : "По времени"}
              </Link>
            ))}
          </div>
        }
      >
        {error ? (
          <p className="px-4 py-10 text-center text-sm text-live">Не удалось загрузить матчи: {error}</p>
        ) : visible.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted">На {formatDateLong(date)} матчей в этой категории нет.</p>
        ) : sort === "time" ? (
          <div>
            {visible.map((m) => (
              <div key={m.id}>
                <div className="flex items-center gap-2 bg-card-2/50 px-3 pt-1.5 text-[11px] text-muted">
                  {leagueById(m.leagueId)?.name}
                </div>
                <MatchRow match={m} />
              </div>
            ))}
          </div>
        ) : (
          <LeagueGroupedMatches matches={visible} />
        )}
      </Card>
    </div>
  );
}

function TopMatch({ match }: { match: Match }) {
  const league = leagueById(match.leagueId);
  const live = isLive(match);
  return (
    <Link
      href={`/match/${match.id}`}
      className="relative block overflow-hidden rounded-2xl border border-line bg-card p-5 transition-colors hover:border-white/20 sm:p-6"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background: `radial-gradient(60% 120% at 0% 0%, ${match.home.color}55, transparent 60%), radial-gradient(60% 120% at 100% 100%, ${match.away.color}55, transparent 60%)`,
        }}
      />
      <div className="relative">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full bg-white/10 px-2.5 py-1 font-semibold uppercase tracking-wide text-white">Топ-матч</span>
          <span className="flex items-center gap-2 text-slate-300">
            {league && <LeagueBadge league={league} size={20} />}
            {league?.name} · {match.round}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex flex-col items-center gap-2 text-center">
            <TeamBadge team={match.home} size={56} />
            <span className="text-sm font-semibold text-white sm:text-base">{match.home.name}</span>
          </div>
          <div className="text-center">
            {match.score ? (
              <div className={`text-3xl font-extrabold tabular-nums sm:text-4xl ${live ? "text-live" : "text-white"}`}>
                {match.score.home} : {match.score.away}
              </div>
            ) : (
              <div className="text-2xl font-bold text-white">{formatTime(match.kickoff)}</div>
            )}
            <div className="mt-1 text-xs text-slate-300">
              {live ? (
                <span className="font-semibold text-live">
                  <span className="live-dot mr-1 inline-block h-1.5 w-1.5 rounded-full bg-live align-middle" />
                  {match.status === "halftime" ? "Перерыв" : `LIVE ${match.minute}′`}
                </span>
              ) : match.status === "upcoming" ? (
                <>До матча: <Countdown to={match.kickoff} /></>
              ) : match.status === "finished" ? (
                "Матч завершён"
              ) : (
                "Матч перенесён"
              )}
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 text-center">
            <TeamBadge team={match.away} size={56} />
            <span className="text-sm font-semibold text-white sm:text-base">{match.away.name}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
