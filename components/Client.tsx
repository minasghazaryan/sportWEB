"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/** Re-fetches server data periodically while matches are live. */
export function AutoRefresh({ seconds = 30, enabled = true }: { seconds?: number; enabled?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!enabled) return;
    const t = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds, enabled]);
  return null;
}

export function Countdown({ to }: { to: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Date.parse(to) - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [to]);
  if (left === null) return <span className="tabular-nums">&nbsp;</span>;
  const s = Math.floor(left / 1000);
  const d = Math.floor(s / 86400);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hms = `${pad(Math.floor((s % 86400) / 3600))} : ${pad(Math.floor((s % 3600) / 60))} : ${pad(s % 60)}`;
  return <span className="tabular-nums">{d > 0 ? `${d} д ${hms}` : hms}</span>;
}

export function Poll({
  matchId,
  home,
  away,
  base,
}: {
  matchId: string;
  home: string;
  away: string;
  base: { home: number; draw: number; away: number };
}) {
  type Choice = "home" | "draw" | "away";
  const key = `poll:${matchId}`;
  const [choice, setChoice] = useState<Choice | null>(null);
  useEffect(() => {
    setChoice((localStorage.getItem(key) as Choice | null) ?? null);
  }, [key]);

  const votes = { ...base };
  if (choice) votes[choice] += 1;
  const total = votes.home + votes.draw + votes.away;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const vote = (c: Choice) => {
    if (choice) return;
    localStorage.setItem(key, c);
    setChoice(c);
  };

  const options: [Choice, string][] = [["home", home], ["draw", "Ничья"], ["away", away]];
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {options.map(([c, label]) => (
          <button
            key={c}
            onClick={() => vote(c)}
            disabled={!!choice}
            className={`relative overflow-hidden rounded-lg border px-2 py-2.5 text-sm transition-colors ${
              choice === c ? "border-accent text-white" : "border-line text-slate-200"
            } ${choice ? "cursor-default" : "hover:border-accent/60 hover:bg-card-2"}`}
          >
            {choice && (
              <span className="absolute inset-y-0 left-0 bg-accent/15" style={{ width: `${pct(votes[c])}%` }} aria-hidden />
            )}
            <span className="relative block truncate">{label}</span>
            {choice && <span className="relative block text-xs font-semibold text-accent">{pct(votes[c])}%</span>}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">
        {choice ? `Спасибо! Голосов: ${total}` : total ? `Проголосовали: ${total}` : "Будьте первым, кто проголосует"}
      </p>
    </div>
  );
}

export function Share({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.href), []);
  const t = encodeURIComponent(title);
  const u = encodeURIComponent(url);
  const links: [string, string][] = [
    ["Telegram", `https://t.me/share/url?url=${u}&text=${t}`],
    ["VK", `https://vk.com/share.php?url=${u}&title=${t}`],
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
  ];
  const btn = "rounded-lg border border-line px-3 py-1.5 text-sm text-slate-200 hover:border-accent";
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card">
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-semibold text-white">Поделиться</h2>
      <div className="flex flex-wrap gap-2 p-4">
        {links.map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={btn}>
            {name}
          </a>
        ))}
        <button
          className={btn}
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Скопировано ✓" : "Копировать ссылку"}
        </button>
      </div>
    </section>
  );
}
