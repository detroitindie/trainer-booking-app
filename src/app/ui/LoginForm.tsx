"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ hasError }: { hasError: boolean }) {
  const router = useRouter();
  const [error, setError] = useState(hasError ? "Невірний пароль." : "");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: formData.get("password") }),
      headers: { "Content-Type": "application/json" },
    });

    setPending(false);
    if (!response.ok) {
      setError("Невірний пароль.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
      <label className="block text-sm font-medium">
        Пароль
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-zinc-300"
      >
        {pending ? "Перевіряємо..." : "Увійти"}
      </button>
      {error ? <p className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
    </form>
  );
}
