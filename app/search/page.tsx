import Link from "next/link";
import type { Metadata } from "next";
import { data } from "@/lib/data";
import { LEAGUES, leagueById } from "@/lib/leagues";
import { Card } from "@/components/Layout";
import { Country, LeagueBadge, TeamBadge } from "@/components/TeamBadge";

export const metadata: Metadata = { title: "Поиск" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const teams = q ? await data.searchTeams(q).catch(() => []) : [];
  const leagues = q ? LEAGUES.filter((l) => l.name.toLowerCase().includes(q.toLowerCase()) || l.country.toLowerCase().includes(q.toLowerCase())) : [];

  return (
    <div className="space-y-4">
      <form action="/search" className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          autoFocus
          placeholder="Ищите по названию команды"
          className="flex-1 rounded-lg border border-line bg-card px-4 py-2.5 outline-none placeholder:text-muted focus:border-accent"
        />
        <button className="rounded-lg bg-accent px-5 font-semibold text-white hover:brightness-110">Найти</button>
      </form>

      {!q ? (
        <Card title="Топ турниры">
          <div className="flex flex-wrap gap-2 p-4">
            {LEAGUES.map((l) => (
              <Link key={l.id} href={`/league/${l.id}`} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm hover:border-white/20">
                <LeagueBadge league={l} size={18} />
                {l.name}
              </Link>
            ))}
          </div>
        </Card>
      ) : (
        <>
          {leagues.length > 0 && (
            <Card title="Турниры">
              {leagues.map((l) => (
                <Link key={l.id} href={`/league/${l.id}`} className="flex items-center gap-3 border-t border-line px-4 py-2.5 first:border-0 hover:bg-card-2">
                  <LeagueBadge league={l} />
                  <span>{l.name}</span>
                  <Country league={l} className="text-sm text-muted" />
                </Link>
              ))}
            </Card>
          )}
          <Card title={`Команды по запросу «${q}»`}>
            {teams.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted">Ничего не найдено</p>
            ) : (
              teams.map((t) => (
                <Link key={t.id} href={`/team/${t.id}`} className="flex items-center gap-3 border-t border-line px-4 py-2.5 first:border-0 hover:bg-card-2">
                  <TeamBadge team={t} />
                  <span>{t.name}</span>
                  {t.leagueId && <span className="text-sm text-muted">{leagueById(t.leagueId)?.name}</span>}
                </Link>
              ))
            )}
          </Card>
        </>
      )}
    </div>
  );
}
