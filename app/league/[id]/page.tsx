import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { data } from "@/lib/data";
import { leagueById } from "@/lib/leagues";
import type { FormResult } from "@/lib/types";
import { Card } from "@/components/Layout";
import { Country, LeagueBadge, TeamBadge } from "@/components/TeamBadge";
import { MatchRow } from "@/components/MatchRow";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = leagueById((await params).id);
  return l ? { title: `${l.name}: таблица, расписание и результаты` } : { title: "Турнир не найден" };
}

const FORM_COLOR: Record<FormResult, string> = { W: "bg-accent", D: "bg-slate-500", L: "bg-live" };

export default async function LeaguePage({ params }: Props) {
  const { id } = await params;
  const league = leagueById(id);
  if (!league) notFound();

  const [table, matches] = await Promise.all([
    data.getStandings(id).catch(() => []),
    data.getLeagueMatches(id).catch(() => ({ recent: [], upcoming: [] })),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <LeagueBadge league={league} size={48} />
        <div>
          <h1 className="text-2xl font-bold text-white">{league.name}</h1>
          <Country league={league} className="text-sm text-muted" />
        </div>
      </div>

      <div className={`grid gap-4 ${table.length ? "lg:grid-cols-[1fr_380px]" : "md:grid-cols-2"}`}>
        {table.length > 0 && (
        <Card title="Турнирная таблица">
          {(
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted">
                  <tr className="border-b border-line">
                    <th className="px-3 py-2 text-left font-medium">#</th>
                    <th className="px-2 py-2 text-left font-medium">Команда</th>
                    <th className="px-2 py-2 font-medium">И</th>
                    <th className="px-2 py-2 font-medium">В</th>
                    <th className="px-2 py-2 font-medium">Н</th>
                    <th className="px-2 py-2 font-medium">П</th>
                    <th className="hidden px-2 py-2 font-medium sm:table-cell">Мячи</th>
                    <th className="px-2 py-2 font-medium">О</th>
                    <th className="hidden px-3 py-2 font-medium md:table-cell">Форма</th>
                  </tr>
                </thead>
                <tbody>
                  {table.map((r) => (
                    <tr key={r.team.id} className="border-b border-line last:border-0 hover:bg-card-2">
                      <td className="px-3 py-2 tabular-nums text-muted">
                        <span className={`inline-block w-5 rounded text-center ${r.pos <= 4 ? "bg-sky-600/30 text-sky-300" : ""}`}>{r.pos}</span>
                      </td>
                      <td className="px-2 py-2">
                        <Link href={`/team/${r.team.id}`} className="flex items-center gap-2 hover:text-white">
                          <TeamBadge team={r.team} size={20} />
                          <span className="truncate text-slate-200">{r.team.name}</span>
                        </Link>
                      </td>
                      <td className="px-2 py-2 text-center tabular-nums text-slate-300">{r.played}</td>
                      <td className="px-2 py-2 text-center tabular-nums text-slate-300">{r.won}</td>
                      <td className="px-2 py-2 text-center tabular-nums text-slate-300">{r.drawn}</td>
                      <td className="px-2 py-2 text-center tabular-nums text-slate-300">{r.lost}</td>
                      <td className="hidden px-2 py-2 text-center tabular-nums text-slate-300 sm:table-cell">{r.gf}:{r.ga}</td>
                      <td className="px-2 py-2 text-center font-bold tabular-nums text-white">{r.points}</td>
                      <td className="hidden px-3 py-2 md:table-cell">
                        <div className="flex gap-0.5">
                          {r.form.map((f, i) => <span key={i} className={`h-2 w-2 rounded-full ${FORM_COLOR[f]}`} />)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        )}

        <div className={table.length ? "space-y-4" : "contents"}>
          <Card title="Ближайшие матчи">
            {matches.upcoming.length ? matches.upcoming.map((m) => <MatchRow key={m.id} match={m} showDate />) : <Empty />}
          </Card>
          <Card title="Последние результаты">
            {matches.recent.length ? matches.recent.map((m) => <MatchRow key={m.id} match={m} showDate />) : <Empty />}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Empty() {
  return <p className="px-4 py-6 text-center text-sm text-muted">Нет матчей</p>;
}
