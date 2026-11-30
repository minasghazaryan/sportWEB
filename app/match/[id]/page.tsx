import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { data } from "@/lib/data";
import { leagueById } from "@/lib/leagues";
import { formatDateLong, formatDateShort, formatTime } from "@/lib/time";
import type { FormResult, MatchDetails, MatchEvent } from "@/lib/types";
import { broadcastFor } from "@/lib/broadcasts";
import { broadcastersFor } from "@/lib/watch";
import { TeamBadge } from "@/components/TeamBadge";
import { AutoRefresh, Countdown, Poll, Share } from "@/components/Client";
import { Card } from "@/components/Layout";
import { isLive } from "@/components/MatchRow";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const m = await data.getMatch(id).catch(() => null);
  if (!m) return { title: "Матч не найден" };
  const title = `${m.home.name} — ${m.away.name}, ${formatDateLong(m.kickoff)}: счёт и статистика`;
  return {
    title,
    description: `${leagueById(m.leagueId)?.name ?? "Футбол"}, ${m.round}. ${m.home.name} — ${m.away.name}: онлайн-счёт, события, статистика и очные встречи.`,
  };
}

export default async function MatchPage({ params }: Props) {
  const { id } = await params;
  const m = await data.getMatch(id);
  if (!m) notFound();
  const league = leagueById(m.leagueId);
  const live = isLive(m);

  return (
    <div className="space-y-4">
      <AutoRefresh enabled={live} />

      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-white">Матчи</Link>
        <span>/</span>
        {league ? <Link href={`/league/${league.id}`} className="hover:text-white">{league.name}</Link> : <span>Турнир</span>}
        <span>·</span>
        <span>{m.round}</span>
        <span>·</span>
        <span>{formatDateLong(m.kickoff)}</span>
      </nav>

      <Scoreboard m={m} />

      <Broadcast id={m.id} />
      <WhereToWatch m={m} />

      <div className="grid gap-4 md:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Events m={m} />
          <Stats m={m} />
          <H2H m={m} />
        </div>
        <div className="space-y-4">
          {m.status !== "finished" && (
            <Card title="Кто победит?">
              <div className="p-4">
                <Poll matchId={m.id} home={m.home.name} away={m.away.name} base={m.poll} />
              </div>
            </Card>
          )}
          <Card title="Информация о матче">
            <dl className="divide-y divide-line text-sm">
              {[
                ["Турнир", league?.name ?? "—"],
                ["Стадия", m.round],
                ["Дата", `${formatDateLong(m.kickoff)}, ${formatTime(m.kickoff)} МСК`],
                ["Стадион", m.venue ?? "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 px-4 py-2.5">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right text-slate-200">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Share title={`${m.home.name} — ${m.away.name}`} />
        </div>
      </div>

      <Card>
        <div className="space-y-2 p-4 text-sm leading-relaxed text-slate-300">
          <h2 className="font-semibold text-white">{m.home.name} — {m.away.name}: превью и онлайн-счёт</h2>
          <p>
            Матч {m.round} турнира «{league?.name ?? "Футбол"}» между командами {m.home.name} и {m.away.name} пройдёт{" "}
            {formatDateLong(m.kickoff)} в {formatTime(m.kickoff)} по московскому времени{m.venue ? ` на стадионе «${m.venue}»` : ""}.
            На этой странице — счёт в реальном времени, ключевые события, подробная статистика и история очных встреч.
          </p>
        </div>
      </Card>
    </div>
  );
}

function FormDots({ form }: { form: FormResult[] }) {
  const style: Record<FormResult, [string, string]> = {
    W: ["В", "bg-accent text-bg"],
    D: ["Н", "bg-slate-500 text-white"],
    L: ["П", "bg-live text-white"],
  };
  if (!form.length) return null;
  return (
    <div className="flex gap-1" aria-label="Форма: последние 5 матчей">
      {form.map((f, i) => (
        <span key={i} className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${style[f][1]}`}>
          {style[f][0]}
        </span>
      ))}
    </div>
  );
}

function Scoreboard({ m }: { m: MatchDetails }) {
  const live = isLive(m);
  const side = (t: MatchDetails["home"], form: FormResult[]) => (
    <Link href={`/team/${t.id}`} className="flex flex-col items-center gap-2 text-center">
      <TeamBadge team={t} size={64} />
      <span className="text-base font-bold text-white sm:text-lg">{t.name}</span>
      <FormDots form={form} />
    </Link>
  );
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-card p-5 sm:p-7">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{ background: `linear-gradient(90deg, ${m.home.color}55, transparent 40%, transparent 60%, ${m.away.color}55)` }}
      />
      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {side(m.home, m.form.home)}
        <div className="min-w-28 text-center">
          {m.score ? (
            <div className={`text-4xl font-extrabold tabular-nums sm:text-5xl ${live ? "text-live" : "text-white"}`}>
              {m.score.home} : {m.score.away}
            </div>
          ) : (
            <div className="text-3xl font-bold text-white">{formatTime(m.kickoff)}</div>
          )}
          <div className="mt-2 text-sm">
            {live ? (
              <span className="font-semibold text-live">
                <span className="live-dot mr-1.5 inline-block h-2 w-2 rounded-full bg-live align-middle" />
                {m.status === "halftime" ? "Перерыв" : `${m.minute}′`}
              </span>
            ) : m.status === "upcoming" ? (
              <span className="text-slate-300">
                До матча<br />
                <span className="font-semibold text-white"><Countdown to={m.kickoff} /></span>
              </span>
            ) : m.status === "finished" ? (
              <span className="text-muted">Матч завершён</span>
            ) : (
              <span className="text-amber-400">Матч перенесён</span>
            )}
          </div>
        </div>
        {side(m.away, m.form.away)}
      </div>
    </section>
  );
}

function Broadcast({ id }: { id: string }) {
  const b = broadcastFor(id);
  if (!b) return null;
  const src = b.kind === "youtube" ? `https://www.youtube-nocookie.com/embed/${b.src}` : b.src;
  return (
    <Card title={b.title}>
      <div className="aspect-video bg-black">
        <iframe src={src} title={b.title} className="h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </div>
    </Card>
  );
}

const EVENT_ICON: Record<MatchEvent["type"], string> = {
  goal: "⚽", penalty: "⚽", owngoal: "⚽", yellow: "🟨", red: "🟥", sub: "🔁",
};

function eventText(e: MatchEvent) {
  switch (e.type) {
    case "penalty": return <>{e.player} <span className="text-muted">(пен.)</span></>;
    case "owngoal": return <>{e.player} <span className="text-muted">(автогол)</span></>;
    case "sub": return <><span className="text-accent">↑ {e.player}</span> <span className="text-muted">↓ {e.detail}</span></>;
    default: return e.player;
  }
}

function Events({ m }: { m: MatchDetails }) {
  if (m.status === "upcoming" || m.status === "postponed") return null;
  return (
    <Card title="События матча">
      {m.events.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted">Пока без событий</p>
      ) : (
        <ul className="divide-y divide-line">
          {m.events.map((e, i) => {
            const goal = e.type === "goal" || e.type === "penalty" || e.type === "owngoal";
            return (
              <li key={i} className={`grid grid-cols-[1fr_3rem_1fr] items-center gap-2 px-4 py-2 text-sm ${goal ? "bg-accent/5" : ""}`}>
                <div className="flex items-center justify-end gap-2 text-right">
                  {e.side === "home" && <><span className={goal ? "font-semibold text-white" : "text-slate-300"}>{eventText(e)}</span><span>{EVENT_ICON[e.type]}</span></>}
                </div>
                <div className="text-center text-xs font-semibold tabular-nums text-muted">{e.minute}′</div>
                <div className="flex items-center gap-2">
                  {e.side === "away" && <><span>{EVENT_ICON[e.type]}</span><span className={goal ? "font-semibold text-white" : "text-slate-300"}>{eventText(e)}</span></>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Stats({ m }: { m: MatchDetails }) {
  if (!m.stats.length) return null;
  return (
    <Card title="Статистика">
      <div className="space-y-3 p-4">
        {m.stats.map((s) => {
          const total = s.home + s.away || 1;
          const hp = (s.home / total) * 100;
          return (
            <div key={s.label}>
              <div className="mb-1 flex justify-between text-sm">
                <span className={`tabular-nums ${s.home > s.away ? "font-semibold text-white" : "text-slate-300"}`}>{s.home}{s.suffix}</span>
                <span className="text-xs text-muted">{s.label}</span>
                <span className={`tabular-nums ${s.away > s.home ? "font-semibold text-white" : "text-slate-300"}`}>{s.away}{s.suffix}</span>
              </div>
              <div className="flex h-1.5 gap-1">
                <div className="flex flex-1 justify-end overflow-hidden rounded-full bg-card-2">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${hp}%` }} />
                </div>
                <div className="flex-1 overflow-hidden rounded-full bg-card-2">
                  <div className="h-full rounded-full bg-sky-500" style={{ width: `${100 - hp}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function H2H({ m }: { m: MatchDetails }) {
  if (!m.h2h.length) return null;
  let w = 0, d = 0, l = 0;
  for (const h of m.h2h) {
    const mine = h.home.id === m.home.id ? h.score.home : h.score.away;
    const theirs = h.home.id === m.home.id ? h.score.away : h.score.home;
    if (mine > theirs) w++; else if (mine === theirs) d++; else l++;
  }
  return (
    <Card title="Очные встречи">
      <div className="grid grid-cols-3 border-b border-line text-center">
        {[[w, `Победы ${m.home.name}`], [d, "Ничьи"], [l, `Победы ${m.away.name}`]].map(([n, label]) => (
          <div key={String(label)} className="px-2 py-3">
            <div className="text-xl font-bold text-white">{n}</div>
            <div className="truncate text-xs text-muted">{label}</div>
          </div>
        ))}
      </div>
      <ul className="divide-y divide-line">
        {m.h2h.map((h, i) => (
          <li key={i} className="flex items-center gap-2 px-4 py-2 text-sm">
            <span className="w-16 shrink-0 text-xs text-muted">{formatDateShort(h.date)}</span>
            <span className="flex-1 truncate text-right text-slate-200">{h.home.name}</span>
            <span className="w-12 text-center font-semibold tabular-nums text-white">{h.score.home} : {h.score.away}</span>
            <span className="flex-1 truncate text-slate-200">{h.away.name}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function WhereToWatch({ m }: { m: MatchDetails }) {
  const list = broadcastersFor(m.leagueId);
  if (!list.length) return null;
  const done = m.status === "finished";
  return (
    <section className="rounded-xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <span aria-hidden>📺</span> {done ? "Повтор и обзор матча" : "Где смотреть матч"}
        </h2>
        <span className="text-xs text-muted">Официальные трансляции · для зрителей в России</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {list.map((b) => (
          <a
            key={b.name}
            href={b.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-line bg-card-2 px-3.5 py-2 text-sm text-white transition-colors hover:border-accent"
          >
            <span className="font-semibold">{b.name}</span>
            {b.note && <span className="text-xs text-muted">{b.note}</span>}
            <span className="text-muted">↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
