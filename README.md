# ГолЦентр — футбольный сайт (Next.js)

Russian football match center: live scores, schedule by date, league tables, match pages (events, stats, head-to-head, poll), team pages and search.

## Run

```
npm install
npm run dev      # http://localhost:3000
```

## Real data

Without a key the site runs on built-in sample data (`lib/mock`). For real matches:

1. Get a key at https://dashboard.api-football.com/
2. Create `.env.local` with `API_FOOTBALL_KEY=your_key`
3. Restart the server

### Free vs paid plan

Free plan (default, `API_FOOTBALL_PLAN=free`): 100 requests/day, only yesterday/today/tomorrow, no current-season tables. The site shows 3 days, builds league and team pages from those days, and caches today's matches for 20 minutes (`API_FOOTBALL_LIVE_SECONDS`).

Paid plan: set `API_FOOTBALL_PLAN=paid` to get league tables, team form, a 7-day date strip and 30-second live updates.

Tracked leagues are listed in `lib/leagues.ts` (`apiId` = API-Football league id).

## Where to change things

| What | File |
|---|---|
| Site name, tagline, Telegram link | `lib/site.ts` |
| Leagues shown | `lib/leagues.ts` |
| Video for a match (licensed / official only) | `lib/broadcasts.ts` |
| «Где смотреть» official broadcasters per league (verify before launch) | `lib/watch.ts` |
| Russian club names | `lib/ruNames.ts` |
| Colors | `app/globals.css` (`@theme`) |
