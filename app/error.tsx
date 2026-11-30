"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-20 text-center">
      <div className="text-5xl">⚠️</div>
      <h1 className="mt-4 text-2xl font-bold text-white">Не удалось загрузить данные</h1>
      <p className="mt-2 text-muted">Источник данных временно недоступен. Попробуйте ещё раз через минуту.</p>
      <button onClick={reset} className="mt-6 rounded-lg bg-accent px-5 py-2 font-semibold text-white">
        Повторить
      </button>
    </div>
  );
}
