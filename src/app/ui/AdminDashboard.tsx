"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminSlot, PaymentStatus } from "@/lib/types";

type DisplayBooking = AdminSlot["bookings"][number] & { displayCreatedAt: string };
type DisplaySlot = Omit<AdminSlot, "bookings"> & {
  displayDateTime: string;
  localDateTime: string;
  bookings: DisplayBooking[];
};

const statusLabels: Record<PaymentStatus, string> = {
  pending: "Очікує",
  paid: "Оплачено",
  cancelled: "Скасовано",
};

export function AdminDashboard({ slots }: { slots: DisplaySlot[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function submitJson(url: string, method: string, data: Record<string, FormDataEntryValue | boolean>) {
    setMessage("");
    setError("");
    const response = await fetch(url, {
      method,
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    });
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    if (!response.ok) {
      setError(payload.message ?? "Дію не виконано.");
      return;
    }
    setMessage(payload.message ?? "Зміни збережено.");
    router.refresh();
  }

  async function createSlot(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    await submitJson("/api/admin/slots", "POST", Object.fromEntries(new FormData(form)));
    form.reset();
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <header className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-700">Адмін-панель</p>
          <h1 className="mt-1 text-2xl font-semibold">Керування тренуваннями</h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded border border-zinc-300 px-4 py-2 text-sm font-semibold hover:bg-zinc-50"
        >
          Вийти
        </button>
      </header>

      {message ? <p className="rounded border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">{message}</p> : null}
      {error ? <p className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Новий слот</h2>
        <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={createSlot}>
          <Field label="Назва" name="title" required />
          <Field label="Дата і час" name="startsAt" type="datetime-local" required />
          <Field label="Місткість" name="capacity" type="number" min="1" required defaultValue="4" />
          <label className="block text-sm font-medium sm:col-span-2">
            Нотатка
            <textarea name="note" rows={2} className="input mt-1" />
          </label>
          <button type="submit" className="rounded bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 sm:col-span-2">
            Створити слот
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Майбутні та нещодавні слоти</h2>
        {slots.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-600 shadow-sm">Слотів ще немає.</div>
        ) : (
          slots.map((slot) => (
            <article key={slot.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{slot.title}</h3>
                  <p className="text-sm text-zinc-600">{slot.displayDateTime}</p>
                  <p className="mt-1 text-sm">
                    <span className={slot.is_active ? "font-semibold text-teal-700" : "font-semibold text-zinc-500"}>
                      {slot.is_active ? "Активний" : "Неактивний"}
                    </span>{" "}
                    · {slot.bookedCount}/{slot.capacity} місця
                  </p>
                  {slot.note ? <p className="mt-2 text-sm text-zinc-500">{slot.note}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={() => submitJson(`/api/admin/slots/${slot.id}`, "PATCH", { isActive: !slot.is_active })}
                  className="rounded border border-zinc-300 px-3 py-2 text-sm font-semibold hover:bg-zinc-50"
                >
                  {slot.is_active ? "Деактивувати" : "Активувати"}
                </button>
              </div>

              <form
                className="mt-4 grid gap-3 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  submitJson(`/api/admin/slots/${slot.id}`, "PATCH", Object.fromEntries(new FormData(event.currentTarget)));
                }}
              >
                <Field label="Назва" name="title" required defaultValue={slot.title} />
                <Field label="Дата і час" name="startsAt" type="datetime-local" required defaultValue={slot.localDateTime} />
                <Field label="Місткість" name="capacity" type="number" min="1" required defaultValue={String(slot.capacity)} />
                <label className="block text-sm font-medium sm:col-span-2">
                  Нотатка
                  <textarea name="note" rows={2} defaultValue={slot.note ?? ""} className="input mt-1" />
                </label>
                <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row">
                  <button type="submit" className="rounded bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700">
                    Зберегти
                  </button>
                  <button
                    type="button"
                    onClick={() => submitJson(`/api/admin/slots/${slot.id}`, "DELETE", {})}
                    className="rounded border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    Видалити
                  </button>
                </div>
              </form>

              <div className="mt-5">
                <h4 className="font-semibold">Записи</h4>
                {slot.bookings.length === 0 ? (
                  <p className="mt-2 text-sm text-zinc-500">Записів немає.</p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {slot.bookings.map((booking) => (
                      <div key={booking.id} className="rounded border border-zinc-200 p-3">
                        <div className="grid gap-1 text-sm sm:grid-cols-2">
                          <p><span className="font-semibold">Ім&apos;я:</span> {booking.client_name}</p>
                          <p><span className="font-semibold">Телефон:</span> {booking.phone}</p>
                          <p><span className="font-semibold">Telegram:</span> {booking.telegram_username || "-"}</p>
                          <p><span className="font-semibold">Статус:</span> {statusLabels[booking.payment_status]}</p>
                          <p className="sm:col-span-2"><span className="font-semibold">Створено:</span> {booking.displayCreatedAt}</p>
                          {booking.comment ? <p className="sm:col-span-2"><span className="font-semibold">Коментар:</span> {booking.comment}</p> : null}
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {(["paid", "pending", "cancelled"] as PaymentStatus[]).map((status) => (
                            <button
                              key={status}
                              type="button"
                              disabled={booking.payment_status === status}
                              onClick={() => submitJson(`/api/admin/bookings/${booking.id}`, "PATCH", { paymentStatus: status })}
                              className="rounded border border-zinc-300 px-3 py-2 text-xs font-semibold hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {statusLabels[status]}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

function Field(props: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  min?: string;
  defaultValue?: string;
}) {
  const { label, ...inputProps } = props;
  return (
    <label className="block text-sm font-medium">
      {label}
      <input {...inputProps} className="input mt-1" />
    </label>
  );
}
