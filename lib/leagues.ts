export interface LeagueInfo {
  id: string;
  name: string;
  shortName: string;
  country: string;
  /** Flag code for media.api-sports.io/flags (empty for international cups) */
  flag: string;
  color: string;
  /** League id at API-Football */
  apiId: number;
  top5?: boolean;
  priority: number;
}

export const LEAGUES: LeagueInfo[] = [
  { id: "ucl", name: "Лига чемпионов УЕФА", shortName: "ЛЧ", country: "Европа", flag: "", color: "#1d4ed8", apiId: 2, priority: 0 },
  { id: "epl", name: "Премьер-лига", shortName: "АПЛ", country: "Англия", flag: "gb-eng", color: "#7c3aed", apiId: 39, top5: true, priority: 1 },
  { id: "laliga", name: "Ла Лига", shortName: "Ла Лига", country: "Испания", flag: "es", color: "#ea580c", apiId: 140, top5: true, priority: 2 },
  { id: "bundesliga", name: "Бундеслига", shortName: "Бундеслига", country: "Германия", flag: "de", color: "#dc2626", apiId: 78, top5: true, priority: 3 },
  { id: "seriea", name: "Серия А", shortName: "Серия А", country: "Италия", flag: "it", color: "#2563eb", apiId: 135, top5: true, priority: 4 },
  { id: "ligue1", name: "Лига 1", shortName: "Лига 1", country: "Франция", flag: "fr", color: "#0891b2", apiId: 61, top5: true, priority: 5 },
  { id: "rpl", name: "Российская Премьер-лига", shortName: "РПЛ", country: "Россия", flag: "ru", color: "#16a34a", apiId: 235, priority: 6 },
];

export const leagueLogo = (l: LeagueInfo) => `https://media.api-sports.io/football/leagues/${l.apiId}.png`;
export const flagUrl = (code: string) => `https://media.api-sports.io/flags/${code}.svg`;

export const leagueById = (id: string) => LEAGUES.find((l) => l.id === id);
export const leagueByApiId = (apiId: number) => LEAGUES.find((l) => l.apiId === apiId);
