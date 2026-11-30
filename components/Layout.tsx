import Link from "next/link";
import { SITE } from "@/lib/site";
import { usingSampleData } from "@/lib/data";

const SPORTS = [
  { name: "Футбол", href: "/", active: true },
  { name: "Хоккей" },
  { name: "Баскетбол" },
  { name: "Теннис" },
  { name: "UFC" },
  { name: "Формула 1" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-bg">⚽</span>
          <span className="text-lg">{SITE.name}</span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm sm:flex">
          <Link href="/" className="rounded-md px-3 py-1.5 text-slate-200 hover:bg-card">Матчи</Link>
          <Link href="/calendar" className="rounded-md px-3 py-1.5 text-slate-200 hover:bg-card">Календарь</Link>
          <Link href="/leagues" className="rounded-md px-3 py-1.5 text-slate-200 hover:bg-card">Лиги и турниры</Link>
        </nav>
        <form action="/search" className="ml-auto flex-1 sm:max-w-64">
          <input
            name="q"
            type="search"
            placeholder="Поиск команды…"
            className="w-full rounded-lg border border-line bg-card px-3 py-1.5 text-sm outline-none placeholder:text-muted focus:border-accent"
          />
        </form>
        {SITE.telegram && (
          <a href={SITE.telegram} className="hidden rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-500 md:block">
            Telegram
          </a>
        )}
      </div>
      <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2 text-sm no-scrollbar">
        {SPORTS.map((s) =>
          s.active ? (
            <Link key={s.name} href={s.href!} className="rounded-full bg-accent px-3.5 py-1 font-semibold text-bg">
              {s.name}
            </Link>
          ) : (
            <span key={s.name} title="Скоро" className="cursor-default whitespace-nowrap rounded-full px-3.5 py-1 text-muted">
              {s.name}
            </span>
          ),
        )}
        <Link href="/calendar" className="whitespace-nowrap rounded-full px-3.5 py-1 text-slate-300 hover:bg-card sm:hidden">
          Календарь
        </Link>
        <Link href="/leagues" className="whitespace-nowrap rounded-full px-3.5 py-1 text-slate-300 hover:bg-card sm:hidden">
          Лиги
        </Link>
      </div>
      {usingSampleData && (
        <div className="bg-amber-500/10 py-1 text-center text-xs text-amber-300">
          Демо-режим: показаны примерные данные. Подключите API_FOOTBALL_KEY для реальных матчей.
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-semibold text-slate-200">{SITE.name}</div>
          <div>{SITE.tagline}</div>
        </div>
        <nav className="flex flex-wrap gap-4">
          <Link href="/" className="hover:text-white">Матчи</Link>
          <Link href="/calendar" className="hover:text-white">Календарь</Link>
          <Link href="/leagues" className="hover:text-white">Лиги</Link>
          <Link href="/about" className="hover:text-white">О проекте</Link>
          {SITE.telegram && <a href={SITE.telegram} className="hover:text-white">Telegram</a>}
        </nav>
        <div>© {new Date().getFullYear()} {SITE.name}</div>
      </div>
    </footer>
  );
}

export function Card({ title, children, right, className = "" }: { title?: React.ReactNode; children: React.ReactNode; right?: React.ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-xl border border-line bg-card ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}
