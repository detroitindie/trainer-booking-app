import { BookingForm } from "@/app/ui/BookingForm";
import { getPublicSlots } from "@/lib/data";
import { formatDate, formatTime } from "@/lib/date";

export const dynamic = "force-dynamic";

export default async function Home() {
  const slots = await getPublicSlots();
  const displaySlots = slots.map((slot) => ({
    ...slot,
    displayDate: formatDate(slot.starts_at),
    displayTime: formatTime(slot.starts_at),
  }));

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 text-zinc-950 sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-teal-700">Групові заняття з тренером</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal">Запис на тренування</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Оберіть зручний час, залиште контакти та завершіть оплату переказом після підтвердження.
          </p>
        </header>

        <BookingForm slots={displaySlots} />
      </div>
    </main>
  );
}
