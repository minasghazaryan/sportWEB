/**
 * «Где смотреть»: official broadcasters for viewers in Russia, per league.
 *
 * ⚠ CHECK BEFORE LAUNCH. Broadcast rights change between seasons. These entries are a starting
 * point, not verified facts: confirm each one on the broadcaster's site and edit freely.
 * Leagues with an empty list show no block.
 */
export interface Broadcaster {
  name: string;
  url: string;
  note?: string;
}

const OKKO: Broadcaster = { name: "Okko Спорт", url: "https://okko.sport/", note: "подписка" };
const MATCH_PREMIER: Broadcaster = { name: "Матч Премьер", url: "https://matchpremier.ru/", note: "подписка" };
const MATCH_TV: Broadcaster = { name: "Матч ТВ", url: "https://matchtv.ru/", note: "бесплатно, отдельные матчи" };

export const WHERE_TO_WATCH: Record<string, Broadcaster[]> = {
  rpl: [MATCH_PREMIER, OKKO, MATCH_TV],
  epl: [OKKO],
  laliga: [OKKO],
  seriea: [OKKO],
  bundesliga: [OKKO],
  ligue1: [OKKO],
  ucl: [], // no official broadcaster in Russia at the moment: verify
};

export function broadcastersFor(leagueId: string): Broadcaster[] {
  return WHERE_TO_WATCH[leagueId] ?? [];
}
