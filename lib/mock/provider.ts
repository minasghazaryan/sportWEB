import type { DataProvider, FormResult, H2HMatch, Match, MatchDetails, MatchEvent, StandingRow, StatRow } from "../types";
import { LEAGUES } from "../leagues";
import { addDays, todayISO } from "../time";
import { int, pick, rng, shuffle } from "../rng";
import { MOCK_TEAMS, SURNAMES, teamById, teamsOfLeague, type MockTeam } from "./teams";

/**
 * Sample data provider. Generates a believable, deterministic schedule around any date,
 * so the site looks alive without a data subscription. Live status is computed from the clock.
 */

const SLOTS = ["14:00", "16:30", "17:00", "19:00", "20:00", "20:30", "21:45", "22:00", "22:45", "23:00"];

function matchCount(leagueId: string, date: string, r: () => number): number {
  const dow = new Date(date + "T12:00:00Z").getUTCDay(); // 0 = Sun
  if (leagueId === "ucl") return dow === 2 || dow === 3 ? 4 : 0;
  switch (dow) {
    case 6: return int(r, 3, 4);
    case 0: return int(r, 2, 4);
    case 5: case 1: return int(r, 1, 2);
    default: return 0; // midweek belongs to European cups
  }
}

function strip(t: MockTeam) {
  return { id: t.id, name: t.name, short: t.short, color: t.color };
}

function playerName(team: MockTeam, r: () => number) {
  const squad = shuffle(rng("squad" + team.id), SURNAMES).slice(0, 14);
  return pick(r, squad);
}

function goalsFor(r: () => number) {
  return pick(r, [0, 0, 1, 1, 1, 2, 2, 2, 3, 4]);
}

function buildMatch(
  date: string,
  leagueId: string,
  idx: number,
  home: MockTeam,
  away: MockTeam,
  time: string,
  now: number,
): MatchDetails {
  const id = `${date}_${leagueId}_${idx}`;
  const r = rng(id);
  const kickoff = `${date}T${time}:00+03:00`;
  const postponed = r() < 0.03;

  // Timeline relative to kickoff (minutes)
  const el = (now - Date.parse(kickoff)) / 60000;
  let status: Match["status"];
  let minute: number | undefined;
  if (postponed) status = "postponed";
  else if (el < 0) status = "upcoming";
  else if (el < 47) { status = "live"; minute = Math.min(45, Math.max(1, Math.ceil(el))); }
  else if (el < 62) { status = "halftime"; minute = 45; }
  else if (el < 112) { status = "live"; minute = Math.min(90, 45 + Math.max(1, Math.ceil(el - 62))); }
  else status = "finished";

  const current = status === "finished" ? 999 : status === "halftime" ? 45 : status === "live" ? minute! : 0;

  // Full-match events, then cut to what has happened so far.
  const all: MatchEvent[] = [];
  const addGoals = (side: "home" | "away", team: MockTeam) => {
    const n = goalsFor(r);
    for (let i = 0; i < n; i++) {
      const roll = r();
      all.push({
        minute: int(r, 1, 90),
        type: roll < 0.1 ? "penalty" : roll < 0.14 ? "owngoal" : "goal",
        side,
        player: playerName(roll < 0.1 || roll >= 0.14 ? team : side === "home" ? away : home, r),
      });
    }
  };
  addGoals("home", home);
  addGoals("away", away);
  for (const [side, team] of [["home", home], ["away", away]] as const) {
    for (let i = int(r, 0, 3); i > 0; i--) all.push({ minute: int(r, 10, 90), type: "yellow", side, player: playerName(team, r) });
    if (r() < 0.08) all.push({ minute: int(r, 30, 90), type: "red", side, player: playerName(team, r) });
    for (let i = 0; i < 3; i++) {
      const inP = playerName(team, r);
      all.push({ minute: int(r, 46, 85), type: "sub", side, player: inP, detail: playerName(team, r) });
    }
  }
  const events = all.filter((e) => e.minute <= current).sort((a, b) => a.minute - b.minute);
  // Own goals are logged on the side of the team that benefits, so they count like goals.
  const isGoal = (e: MatchEvent) => e.type === "goal" || e.type === "penalty" || e.type === "owngoal";
  const score = status === "upcoming" || status === "postponed"
    ? undefined
    : {
        home: events.filter((e) => e.side === "home" && isGoal(e)).length,
        away: events.filter((e) => e.side === "away" && isGoal(e)).length,
      };

  const k = status === "upcoming" || status === "postponed" ? 0 : Math.min(current, 90) / 90;
  const poss = int(r, 36, 64);
  const s = (min: number, max: number) => Math.round(int(r, min, max) * k);
  const shotsH = s(6, 20), shotsA = s(5, 18);
  const stats: StatRow[] = k === 0 ? [] : [
    { label: "Владение мячом", home: poss, away: 100 - poss, suffix: "%" },
    { label: "Ожидаемые голы (xG)", home: Math.round(r() * 30 * k) / 10, away: Math.round(r() * 25 * k) / 10 },
    { label: "Удары", home: shotsH, away: shotsA },
    { label: "Удары в створ", home: Math.round(shotsH * (0.3 + r() * 0.2)), away: Math.round(shotsA * (0.3 + r() * 0.2)) },
    { label: "Угловые", home: s(2, 10), away: s(1, 9) },
    { label: "Фолы", home: s(7, 16), away: s(7, 16) },
    { label: "Офсайды", home: s(0, 4), away: s(0, 4) },
    { label: "Передачи", home: Math.round(int(r, 380, 520) * k * (poss / 50)), away: Math.round(int(r, 380, 520) * k * ((100 - poss) / 50)) },
  ];

  const form = (t: MockTeam): FormResult[] => {
    const fr = rng("form" + t.id + date);
    return Array.from({ length: 5 }, () => pick(fr, ["W", "W", "D", "L"] as FormResult[]));
  };

  const h2h: H2HMatch[] = Array.from({ length: 5 }, (_, i) => {
    const swap = r() < 0.5;
    const year = Number(date.slice(0, 4)) - 1 - Math.floor(i / 2);
    return {
      date: `${year}-${String(int(r, 1, 12)).padStart(2, "0")}-${String(int(r, 1, 28)).padStart(2, "0")}`,
      home: strip(swap ? away : home),
      away: strip(swap ? home : away),
      score: { home: goalsFor(r), away: goalsFor(r) },
    };
  });

  const base = int(r, 80, 900);
  const ph = int(r, 25, 60), pd = int(r, 10, 25);

  return {
    id,
    leagueId,
    round: leagueId === "ucl" ? `Общий этап · ${int(r, 4, 6)}-й тур` : `${int(r, 13, 15)}-й тур`,
    kickoff,
    status,
    minute,
    home: strip(home),
    away: strip(away),
    score,
    venue: home.stadium,
    form: { home: form(home), away: form(away) },
    h2h,
    stats,
    events,
    poll: { home: Math.round(base * ph / 100), draw: Math.round(base * pd / 100), away: Math.round(base * (100 - ph - pd) / 100) },
  };
}

function detailsForDate(date: string, now = Date.now()): MatchDetails[] {
  const out: MatchDetails[] = [];
  for (const league of LEAGUES) {
    const r = rng(date + league.id);
    const n = matchCount(league.id, date, r);
    if (!n) continue;
    const teams = shuffle(r, teamsOfLeague(league.id));
    const times = shuffle(r, SLOTS).slice(0, n).sort();
    for (let i = 0; i < n; i++) {
      out.push(buildMatch(date, league.id, i, teams[2 * i], teams[2 * i + 1], times[i], now));
    }
  }
  return out;
}

function toMatch(d: MatchDetails): Match {
  const { form, h2h, stats, events, poll, ...m } = d;
  void form; void h2h; void stats; void events; void poll;
  return m;
}

function matchesAround(filter: (m: Match) => boolean, back: number, ahead: number) {
  const today = todayISO();
  const recent: Match[] = [];
  const upcoming: Match[] = [];
  for (let i = -back; i <= ahead; i++) {
    for (const m of detailsForDate(addDays(today, i)).map(toMatch)) {
      if (!filter(m)) continue;
      if (m.status === "upcoming" || m.status === "postponed") upcoming.push(m);
      else recent.push(m);
    }
  }
  return { recent: recent.reverse(), upcoming };
}

export const mockProvider: DataProvider = {
  async getMatchesByDate(date) {
    return detailsForDate(date).map(toMatch);
  },

  async getMatch(id) {
    const date = id.split("_")[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    return detailsForDate(date).find((m) => m.id === id) ?? null;
  },

  async getLeagueMatches(leagueId) {
    const res = matchesAround((m) => m.leagueId === leagueId, 14, 14);
    return { recent: res.recent.slice(0, 10), upcoming: res.upcoming.slice(0, 10) };
  },

  async getStandings(leagueId) {
    const teams = teamsOfLeague(leagueId);
    const r = rng("table" + leagueId + todayISO().slice(0, 7));
    const rows: StandingRow[] = teams.map((t) => {
      const played = int(r, 13, 14);
      const won = int(r, 2, played - 2);
      const drawn = int(r, 0, played - won);
      const lost = played - won - drawn;
      const gf = won * 2 + drawn + int(r, 0, 6);
      const ga = lost * 2 + drawn + int(r, 0, 5);
      return {
        pos: 0, team: strip(t), played, won, drawn, lost, gf, ga,
        points: won * 3 + drawn,
        form: Array.from({ length: 5 }, () => pick(r, ["W", "D", "L", "W"] as FormResult[])),
      };
    });
    rows.sort((a, b) => b.points - a.points || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf);
    rows.forEach((row, i) => (row.pos = i + 1));
    return rows;
  },

  async searchTeams(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return MOCK_TEAMS.filter((t) => t.name.toLowerCase().includes(q)).map((t) => ({ ...strip(t), leagueId: t.leagueId }));
  },

  async getTeam(id) {
    const t = teamById(id);
    if (!t) return null;
    const res = matchesAround((m) => m.home.id === id || m.away.id === id, 30, 30);
    return { team: strip(t), leagueId: t.leagueId, venue: t.stadium, recent: res.recent.slice(0, 8), upcoming: res.upcoming.slice(0, 8) };
  },
};
