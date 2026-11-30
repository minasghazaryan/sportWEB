import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Footer, Header } from "@/components/Layout";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Футбольные матчи онлайн: live-счёт, расписание, результаты, статистика и таблицы АПЛ, Ла Лиги, Бундеслиги, Серии А, Лиги 1, РПЛ и Лиги чемпионов.",
};

export const viewport: Viewport = { themeColor: "#0a0e15" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen font-sans">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-5">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
