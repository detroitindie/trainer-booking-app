"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { PublicSlot } from "@/lib/types";

type DisplaySlot = PublicSlot & {
  displayDate: string;
  displayTime: string;
};

type BookingSuccess = {
  slotTitle: string;
  slotDate: string;
  slotTime: string;
  cardNumber: string;
};

export function BookingForm({ slots }: { slots: DisplaySlot[] }) {
  const router = useRouter();
  const [selectedSlotId, setSelectedSlotId] = useState(slots.find((slot) => slot.bookedCount < slot.capacity)?.id ?? "");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState<BookingSuccess | null>(null);

  const selectedSlot = useMemo(
    () => slots.find((slot) => slot.id === selectedSlotId) ?? null,
    [selectedSlotId, slots],
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("submitting");
    setMessage("");
    setSuccess(null);

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/bookings", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(formData)),
      headers: { "Content-Type": "application/json" },
    });
    const payload = (await response.json()) as {
      message?: string;
      booking?: BookingSuccess;
    };

    if (!response.ok) {
      setStatus("error");
      setMessage(payload.message ?? "Не вдалося створити запис. Спробуйте ще раз.");
      return;
    }

    setStatus("success");
    setSuccess(payload.booking ?? null);
    form.reset();
    router.refresh();
  }

  if (slots.length === 0) {
    return (
      <section className="rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-600 shadow-sm">
        Наразі немає доступних майбутніх тренувань. Перевірте розклад пізніше.
      </section>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Доступні слоти</h2>
        <div className="space-y-3">
          {slots.map((slot) => {
            const isFull = slot.bookedCount >= slot.capacity;
            const isSelected = slot.id === selectedSlotId;
            return (
              <button
                key={slot.id}
                type="button"
                disabled={isFull}
                onClick={() => setSelectedSlotId(slot.id)}
                className={`w-full rounded-lg border bg-white p-4 text-left shadow-sm transition ${
                  isSelected ? "border-teal-600 ring-2 ring-teal-100" : "border-zinc-200"
                } ${isFull ? "cursor-not-allowed opacity-60" : "hover:border-teal-500"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{slot.title}</h3>
                    <p className="mt-1 text-sm text-zinc-600">
                      {slot.displayDate}, {slot.displayTime}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded px-2 py-1 text-xs font-semibold ${isFull ? "bg-zinc-200 text-zinc-700" : "bg-teal-50 text-teal-700"}`}>
                    {isFull ? "Заповнено" : `${slot.bookedCount}/${slot.capacity} місця`}
                  </span>
                </div>
                {slot.note ? <p className="mt-3 text-sm text-zinc-500">{slot.note}</p> : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Ваш запис</h2>
        {selectedSlot ? (
          <p className="mt-2 text-sm text-zinc-600">
            Обрано: {selectedSlot.title}, {selectedSlot.displayDate} о {selectedSlot.displayTime}
          </p>
        ) : (
          <p className="mt-2 text-sm text-zinc-600">Оберіть вільний слот для запису.</p>
        )}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <input type="hidden" name="slotId" value={selectedSlotId} />
          <Field label="Ім'я" name="clientName" required autoComplete="name" />
          <Field label="Телефон" name="phone" required autoComplete="tel" type="tel" />
          <Field label="Telegram" name="telegramUsername" placeholder="@username" />
          <label className="block text-sm font-medium">
            Коментар
            <textarea
              name="comment"
              rows={3}
              className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <button
            type="submit"
            disabled={!selectedSlotId || status === "submitting"}
            className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            {status === "submitting" ? "Записуємо..." : "Записатися"}
          </button>
        </form>

        {status === "error" ? (
          <p className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{message}</p>
        ) : null}

        {status === "success" && success ? (
          <div className="mt-4 rounded border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950">
            <p className="font-semibold">Запис підтверджено.</p>
            <p className="mt-2">
              {success.slotTitle}, {success.slotDate} о {success.slotTime}
            </p>
            <p className="mt-3">Номер картки тренера: <span className="font-semibold">{success.cardNumber}</span></p>
            <p className="mt-2">Після оплати надішліть скріншот переказу тренеру.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function Field({
  label,
  name,
  required,
  type = "text",
  placeholder,
  autoComplete,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        name={name}
        required={required}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
      />
    </label>
  );
}
