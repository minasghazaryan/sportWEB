import Link from "next/link";
import type { Metadata } from "next";
import { LEAGUES } from "@/lib/leagues";
import { Country, LeagueBadge } from "@/components/TeamBadge";

export const metadata: Metadata = { title: "Лиги и турниры" };

export default function LeaguesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Лиги и турниры</h1>
      <div className="grid gap-2 sm:grid-cols-2">
        {LEAGUES.map((l) => (
          <Link
            key={l.id}
            href={`/league/${l.id}`}
            className="flex items-center gap-3 rounded-xl border border-line bg-card p-4 transition-colors hover:border-white/20"
          >
            <LeagueBadge league={l} size={40} />
            <div>
              <div className="font-semibold text-white">{l.name}</div>
              <Country league={l} className="text-sm text-muted" />
            </div>
            <span className="ml-auto text-muted">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
