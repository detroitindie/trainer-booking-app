"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-10 text-zinc-950">
      <div className="mx-auto max-w-md rounded-lg border border-red-200 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-semibold">Щось пішло не так</h1>
        <p className="mt-2 text-sm text-zinc-600">Не вдалося завантажити дані. Спробуйте оновити сторінку.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 rounded bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Спробувати ще раз
        </button>
      </div>
    </main>
  );
}
