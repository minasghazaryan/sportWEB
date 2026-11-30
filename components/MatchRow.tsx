import Link from "next/link";
import type { Match } from "@/lib/types";
import { formatTime, formatDateShort } from "@/lib/time";
import { TeamBadge } from "./TeamBadge";

export const isLive = (m: Match) => m.status === "live" || m.status === "halftime";

export function StatusCell({ match, showDate = false }: { match: Match; showDate?: boolean }) {
  const base = "w-14 shrink-0 text-center text-xs tabular-nums";
  switch (match.status) {
    case "live":
      return (
        <span className={`${base} font-semibold text-live`}>
          {match.minute}
          <span className="live-dot">′</span>
        </span>
      );
    case "halftime":
      return <span className={`${base} font-semibold text-live`}>Перерыв</span>;
    case "finished":
      return <span className={`${base} text-muted`}>{showDate ? formatDateShort(match.kickoff) : "Заверш."}</span>;
    case "postponed":
      return <span className={`${base} text-amber-400`}>Перенесён</span>;
    default:
      return (
        <span className={`${base} text-slate-300`}>
          {showDate && <span className="block text-[10px] text-muted">{formatDateShort(match.kickoff)}</span>}
          {formatTime(match.kickoff)}
        </span>
      );
  }
}

export function MatchRow({ match, showDate = false }: { match: Match; showDate?: boolean }) {
  const live = isLive(match);
  const s = match.score;
  const homeWin = s && s.home > s.away;
  const awayWin = s && s.away > s.home;
  return (
    <Link
      href={`/match/${match.id}`}
      className="group flex items-center gap-2 border-t border-line px-3 py-2.5 transition-colors first:border-t-0 hover:bg-card-2"
    >
      <StatusCell match={match} showDate={showDate} />
      <div className="flex min-w-0 flex-1 items-center justify-end gap-2 text-right">
        <span className={`truncate text-sm ${homeWin ? "font-semibold text-white" : "text-slate-200"}`}>{match.home.name}</span>
        <TeamBadge team={match.home} />
      </div>
      <div
        className={`w-14 shrink-0 rounded-md py-0.5 text-center text-sm font-bold tabular-nums ${
          live ? "bg-live/15 text-live" : s ? "bg-card-2 text-white" : "text-muted"
        }`}
      >
        {s ? `${s.home} : ${s.away}` : "– : –"}
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <TeamBadge team={match.away} />
        <span className={`truncate text-sm ${awayWin ? "font-semibold text-white" : "text-slate-200"}`}>{match.away.name}</span>
      </div>
      <span className="hidden w-4 text-muted transition-transform group-hover:translate-x-0.5 sm:block">→</span>
    </Link>
  );
}
