import type { Team } from "@/lib/types";
import { flagUrl, leagueLogo, type LeagueInfo } from "@/lib/leagues";

export function TeamBadge({ team, size = 24 }: { team: Team; size?: number }) {
  if (team.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={team.logo} alt="" width={size} height={size} className="shrink-0 object-contain" loading="lazy" />;
  }
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ring-1 ring-white/15"
      style={{ width: size, height: size, background: team.color, fontSize: Math.max(8, size * 0.32) }}
    >
      {team.short.slice(0, 3)}
    </span>
  );
}

/** League logo on a light tile so dark logos (e.g. Premier League) stay visible on the dark theme. */
export function LeagueBadge({ league, size = 22 }: { league: LeagueInfo; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-md bg-white"
      style={{ width: size, height: size, padding: Math.max(2, size * 0.12) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={leagueLogo(league)} alt="" className="h-full w-full object-contain" loading="lazy" />
    </span>
  );
}

export function Flag({ code, size = 14 }: { code: string; size?: number }) {
  if (!code) return <span aria-hidden className="text-[length:inherit]">🌍</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={flagUrl(code)} alt="" width={size * 1.4} height={size} className="inline-block shrink-0 rounded-[2px] object-cover" style={{ width: size * 1.4, height: size }} loading="lazy" />;
}

/** Country line: flag + name. */
export function Country({ league, className = "" }: { league: LeagueInfo; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <Flag code={league.flag} size={11} />
      {league.country}
    </span>
  );
}
