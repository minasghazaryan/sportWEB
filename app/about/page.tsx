import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { Card } from "@/components/Layout";

export const metadata: Metadata = { title: "О проекте" };

export default function AboutPage() {
  return (
    <Card>
      <div className="space-y-3 p-6 leading-relaxed text-slate-300">
        <h1 className="text-2xl font-bold text-white">О проекте {SITE.name}</h1>
        <p>
          {SITE.name} — футбольный сервис на русском языке: онлайн-счёт матчей, расписание, результаты, турнирные таблицы и
          подробная статистика ведущих лиг Европы и России.
        </p>
        <p>
          Мы показываем видео только из официальных источников и от правообладателей. Если у вас есть вопросы или
          предложения — напишите нам.
        </p>
      </div>
    </Card>
  );
}
