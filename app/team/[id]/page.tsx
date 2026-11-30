import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { data } from "@/lib/data";
import { leagueById } from "@/lib/leagues";
import { Card } from "@/components/Layout";
import { TeamBadge } from "@/components/TeamBadge";
import { MatchRow } from "@/components/MatchRow";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await data.getTeam((await params).id).catch(() => null);
  return t ? { title: `${t.team.name}: матчи, результаты и расписание` } : { title: "Команда не найдена" };
}

export default async function TeamPage({ params }: Props) {
  const { id } = await params;
  const t = await data.getTeam(id);
  if (!t) notFound();
  const league = t.leagueId ? leagueById(t.leagueId) : undefined;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-line bg-card p-5">
        <TeamBadge team={t.team} size={64} />
        <div>
          <h1 className="text-2xl font-bold text-white">{t.team.name}</h1>
          <p className="text-sm text-muted">
            {league && <Link href={`/league/${league.id}`} className="hover:text-white">{league.name}</Link>}
            {league && t.venue && " · "}
            {t.venue && `Стадион «${t.venue}»`}
          </p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Ближайшие матчи">
          {t.upcoming.length ? t.upcoming.map((m) => <MatchRow key={m.id} match={m} showDate />) : <Empty />}
        </Card>
        <Card title="Последние результаты">
          {t.recent.length ? t.recent.map((m) => <MatchRow key={m.id} match={m} showDate />) : <Empty />}
        </Card>
      </div>
    </div>
  );
}

function Empty() {
  return <p className="px-4 py-6 text-center text-sm text-muted">Нет матчей</p>;
}
