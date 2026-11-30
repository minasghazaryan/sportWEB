import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <div className="text-5xl">⚽</div>
      <h1 className="mt-4 text-2xl font-bold text-white">Страница не найдена</h1>
      <p className="mt-2 text-muted">Возможно, матч ещё не добавлен или ссылка устарела.</p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-accent px-5 py-2 font-semibold text-white">
        К матчам
      </Link>
    </div>
  );
}
