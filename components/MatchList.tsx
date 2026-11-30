import Link from "next/link";
import { LEAGUES } from "@/lib/leagues";
import type { Match } from "@/lib/types";
import { MatchRow } from "./MatchRow";
import { Country, LeagueBadge } from "./TeamBadge";

/** Matches grouped under league headers, in league priority order. */
export function LeagueGroupedMatches({ matches }: { matches: Match[] }) {
  const sorted = [...matches].sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  const groups = LEAGUES.map((l) => ({ league: l, items: sorted.filter((m) => m.leagueId === l.id) })).filter((g) => g.items.length);
  return (
    <>
      {groups.map(({ league, items }) => (
        <div key={league.id} className="border-t border-line first:border-t-0">
          <Link href={`/league/${league.id}`} className="flex items-center gap-2 bg-card-2/60 px-3 py-2 hover:bg-card-2">
            <LeagueBadge league={league} size={20} />
            <span className="text-sm font-semibold text-white">{league.name}</span>
            <Country league={league} className="text-xs text-muted" />
          </Link>
          {items.map((m) => (
            <MatchRow key={m.id} match={m} />
          ))}
        </div>
      ))}
    </>
  );
}
