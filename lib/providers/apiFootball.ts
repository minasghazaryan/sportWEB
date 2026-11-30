import type { DataProvider, FormResult, Match, MatchDetails, MatchEvent, StatRow, Team } from "../types";
import { LEAGUES, leagueByApiId, leagueById } from "../leagues";
import { addDays, seasonYear, todayISO, TZ } from "../time";
import { colorFromString } from "../rng";
import { englishQueries, ruTeamName, shortName } from "../ruNames";
import { DAY_RANGE, PAID, dateAllowed } from "../plan";

/**
 * API-Football (api-sports.io) provider. Enabled when API_FOOTBALL_KEY is set.
 * Docs: https://www.api-football.com/documentation-v3
 */

const BASE = "https://v3.football.api-sports.io";


/** How long (seconds) today's matches are cached. Lower = fresher live scores, more requests. */
const LIVE_TTL = Number(process.env.API_FOOTBALL_LIVE_SECONDS) || (PAID ? 30 : 1200);

/** Days around today used to build league and team match lists on the Free plan. */
const WINDOW = DAY_RANGE;

/* eslint-disable @typescript-eslint/no-explicit-any */
async function api(path: string, params: Record<string, string | number>, revalidate = 30): Promise<any[]> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const res = await fetch(`${BASE}/${path}?${qs}`, {
    headers: { "x-apisports-key": process.env.API_FOOTBALL_KEY ?? "" },
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`API-Football ${path}: HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors && Object.keys(json.errors).length) {
    throw new Error(`API-Football ${path}: ${JSON.stringify(json.errors)}`);
  }
  return json.response ?? [];
}

const team = (t: any): Team => ({
  id: String(t.id),
  name: ruTeamName(t.name),
  short: shortName(ruTeamName(t.name)),
  color: colorFromString(String(t.id)),
  logo: t.logo,
});

function status(short: string): Match["status"] {
  if (["1H", "2H", "ET", "BT", "P", "LIVE", "INT", "SUSP"].includes(short)) return "live";
  if (short === "HT") return "halftime";
  if (["FT", "AET", "PEN", "AWD", "WO"].includes(short)) return "finished";
  if (["PST", "CANC", "ABD"].includes(short)) return "postponed";
  return "upcoming";
}

function translateRound(round: string): string {
  const m = /Regular Season - (\d+)/.exec(round);
  if (m) return `${m[1]}-й тур`;
  return round
    .replace("League Stage - ", "Общий этап · тур ")
    .replace("Round of 16", "1/8 финала")
    .replace("Quarter-finals", "1/4 финала")
    .replace("Semi-finals", "1/2 финала")
    .replace("Final", "Финал");
}

function fixture(f: any): Match {
  const st = status(f.fixture.status.short);
  return {
    id: String(f.fixture.id),
    leagueId: leagueByApiId(f.league.id)?.id ?? String(f.league.id),
    round: translateRound(f.league.round ?? ""),
    kickoff: f.fixture.date,
    status: st,
    minute: f.fixture.status.elapsed ?? undefined,
    home: team(f.teams.home),
    away: team(f.teams.away),
    score: st === "upcoming" || f.goals.home == null ? undefined : { home: f.goals.home, away: f.goals.away },
    venue: f.fixture.venue?.name ?? undefined,
  };
}

const TRACKED = new Set(LEAGUES.map((l) => l.apiId));

const STAT_LABELS: Record<string, string> = {
  "Ball Possession": "Владение мячом",
  expected_goals: "Ожидаемые голы (xG)",
  "Total Shots": "Удары",
  "Shots on Goal": "Удары в створ",
  "Corner Kicks": "Угловые",
  Fouls: "Фолы",
  Offsides: "Офсайды",
  "Total passes": "Передачи",
};

function stats(raw: any[]): StatRow[] {
  if (raw?.length !== 2) return [];
  const val = (side: number, type: string) => {
    const v = raw[side].statistics.find((s: any) => s.type === type)?.value;
    return v == null ? 0 : parseFloat(String(v));
  };
  return Object.entries(STAT_LABELS).map(([type, label]) => ({
    label,
    home: val(0, type),
    away: val(1, type),
    suffix: type === "Ball Possession" ? "%" : undefined,
  }));
}

function events(raw: any[], homeId: number): MatchEvent[] {
  return (raw ?? []).flatMap((e: any): MatchEvent[] => {
    const side = e.team.id === homeId ? "home" : "away";
    const minute = (e.time.elapsed ?? 0) + (e.time.extra ?? 0);
    if (e.type === "Goal") {
      if (e.detail === "Missed Penalty") return [];
      const type = e.detail === "Penalty" ? "penalty" : e.detail === "Own Goal" ? "owngoal" : "goal";
      return [{ minute, type, side, player: e.player?.name ?? "" }];
    }
    if (e.type === "Card") {
      return [{ minute, type: e.detail === "Yellow Card" ? "yellow" : "red", side, player: e.player?.name ?? "" }];
    }
    if (e.type === "subst") {
      return [{ minute, type: "sub", side, player: e.assist?.name ?? "", detail: e.player?.name ?? "" }];
    }
    return [];
  });
}

function ttlForDate(date: string): number {
  const today = todayISO();
  if (date === today) return LIVE_TTL;
  return date < today ? 86400 : PAID ? 3600 : 43200;
}

async function fixturesByDate(date: string): Promise<Match[]> {
  if (!dateAllowed(date)) return []; // outside the plan's dates: don't spend a request on a refusal
  const list = await api("fixtures", { date, timezone: TZ }, ttlForDate(date));
  return list.filter((f) => TRACKED.has(f.league.id)).map(fixture);
}

/** Matches from the days around today. Each day is one cached request shared by every page. */
async function windowMatches(): Promise<Match[]> {
  const today = todayISO();
  const dates = Array.from({ length: WINDOW.back + WINDOW.ahead + 1 }, (_, i) => addDays(today, i - WINDOW.back));
  const lists = await Promise.all(dates.map((d) => fixturesByDate(d).catch(() => [] as Match[])));
  return lists.flat();
}

function splitByTime(matches: Match[], limit: number) {
  const notStarted = (m: Match) => m.status === "upcoming" || m.status === "postponed";
  return {
    recent: matches.filter((m) => !notStarted(m)).sort((a, b) => b.kickoff.localeCompare(a.kickoff)).slice(0, limit),
    upcoming: matches.filter(notStarted).sort((a, b) => a.kickoff.localeCompare(b.kickoff)).slice(0, limit),
  };
}

async function teamForm(teamId: string): Promise<FormResult[]> {
  const list = await api("fixtures", { team: teamId, last: 5, timezone: TZ }, 3600);
  return list.map((f: any) => {
    const isHome = String(f.teams.home.id) === teamId;
    const w = isHome ? f.teams.home.winner : f.teams.away.winner;
    return w === true ? "W" : w === false ? "L" : "D";
  });
}

export const apiFootballProvider: DataProvider = {
  async getMatchesByDate(date) {
    return fixturesByDate(date);
  },

  async getMatch(id) {
    if (!/^\d+$/.test(id)) return null;
    const [f] = await api("fixtures", { id, timezone: TZ }, LIVE_TTL);
    if (!f) return null;
    const m = fixture(f);
    const [h2hRaw, formHome, formAway] = await Promise.all([
      api("fixtures/headtohead", { h2h: `${m.home.id}-${m.away.id}`, timezone: TZ }, 86400).catch(() => []),
      PAID ? teamForm(m.home.id).catch(() => []) : [],
      PAID ? teamForm(m.away.id).catch(() => []) : [],
    ]);
    const details: MatchDetails = {
      ...m,
      form: { home: formHome, away: formAway },
      // The Free plan rejects "last", so take the latest 5 finished meetings here.
      h2h: h2hRaw
        .filter((h: any) => h.goals.home != null && h.fixture.id !== f.fixture.id)
        .sort((a: any, b: any) => b.fixture.timestamp - a.fixture.timestamp)
        .slice(0, 5)
        .map((h: any) => ({
        id: String(h.fixture.id),
        date: h.fixture.date,
        home: team(h.teams.home),
        away: team(h.teams.away),
        score: { home: h.goals.home ?? 0, away: h.goals.away ?? 0 },
      })),
      stats: stats(f.statistics),
      events: events(f.events, f.teams.home.id),
      poll: { home: 0, draw: 0, away: 0 },
    };
    return details;
  },

  async getLeagueMatches(leagueId) {
    const l = leagueById(leagueId);
    if (!l) return { recent: [], upcoming: [] };
    if (!PAID) return splitByTime((await windowMatches()).filter((m) => m.leagueId === leagueId), 10);
    const season = seasonYear();
    const [last, next] = await Promise.all([
      api("fixtures", { league: l.apiId, season, last: 10, timezone: TZ }, 300),
      api("fixtures", { league: l.apiId, season, next: 10, timezone: TZ }, 300),
    ]);
    return { recent: last.map(fixture), upcoming: next.map(fixture) };
  },

  async getStandings(leagueId) {
    const l = leagueById(leagueId);
    if (!l || !PAID) return []; // current-season tables need a paid plan
    const [res] = await api("standings", { league: l.apiId, season: seasonYear() }, 3600);
    const table: any[] = res?.league?.standings?.[0] ?? [];
    return table.map((r) => ({
      pos: r.rank,
      team: team(r.team),
      played: r.all.played,
      won: r.all.win,
      drawn: r.all.draw,
      lost: r.all.lose,
      gf: r.all.goals.for,
      ga: r.all.goals.against,
      points: r.points,
      form: String(r.form ?? "").split("").filter((c) => "WDL".includes(c)) as FormResult[],
    }));
  },

  async searchTeams(query) {
    const q = query.trim();
    // API search accepts Latin letters only (3+ chars); Russian queries go through the name list.
    const queries = /^[a-z0-9 .-]{3,}$/i.test(q) ? [q] : englishQueries(q);
    const lists = await Promise.all(queries.map((s) => api("teams", { search: s }, 86400).catch(() => [])));
    const seen = new Set<string>();
    const youthOrWomen = /\s(W|U\d{2}|II|B)$/;
    return lists
      .flat()
      .filter((t: any) => !youthOrWomen.test(t.team.name))
      .map((t: any) => team(t.team))
      .filter((t) => !seen.has(t.id) && seen.add(t.id));
  },

  async getTeam(id) {
    if (!/^\d+$/.test(id)) return null;
    const [info] = await api("teams", { id }, 86400);
    if (!info) return null;
    if (!PAID) {
      const mine = (await windowMatches()).filter((m) => m.home.id === id || m.away.id === id);
      return { team: team(info.team), leagueId: mine[0]?.leagueId, venue: info.venue?.name, ...splitByTime(mine, 8) };
    }
    const [last, next] = await Promise.all([
      api("fixtures", { team: id, last: 8, timezone: TZ }, 300),
      api("fixtures", { team: id, next: 8, timezone: TZ }, 300),
    ]);
    return {
      team: team(info.team),
      venue: info.venue?.name,
      recent: last.map(fixture),
      upcoming: next.map(fixture),
    };
  },
};
