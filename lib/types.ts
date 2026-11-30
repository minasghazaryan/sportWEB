export type MatchStatus = "upcoming" | "live" | "halftime" | "finished" | "postponed";

export interface Team {
  id: string;
  name: string;
  short: string;
  color: string;
  logo?: string;
}

export interface Match {
  id: string;
  leagueId: string;
  round: string;
  kickoff: string; // ISO date-time
  status: MatchStatus;
  minute?: number;
  home: Team;
  away: Team;
  score?: { home: number; away: number };
  venue?: string;
}

export type FormResult = "W" | "D" | "L";

export interface MatchEvent {
  minute: number;
  type: "goal" | "penalty" | "owngoal" | "yellow" | "red" | "sub";
  side: "home" | "away";
  player: string;
  detail?: string;
}

export interface StatRow {
  label: string;
  home: number;
  away: number;
  suffix?: string;
}

export interface H2HMatch {
  id?: string;
  date: string;
  home: Team;
  away: Team;
  score: { home: number; away: number };
}

export interface MatchDetails extends Match {
  form: { home: FormResult[]; away: FormResult[] };
  h2h: H2HMatch[];
  stats: StatRow[];
  events: MatchEvent[];
  poll: { home: number; draw: number; away: number };
}

export interface StandingRow {
  pos: number;
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  points: number;
  form: FormResult[];
}

export interface TeamPage {
  team: Team;
  leagueId?: string;
  venue?: string;
  recent: Match[];
  upcoming: Match[];
}

export interface DataProvider {
  getMatchesByDate(date: string): Promise<Match[]>;
  getMatch(id: string): Promise<MatchDetails | null>;
  getLeagueMatches(leagueId: string): Promise<{ recent: Match[]; upcoming: Match[] }>;
  getStandings(leagueId: string): Promise<StandingRow[]>;
  searchTeams(query: string): Promise<(Team & { leagueId?: string })[]>;
  getTeam(id: string): Promise<TeamPage | null>;
}
