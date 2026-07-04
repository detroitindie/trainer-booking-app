import { redirect } from "next/navigation";
import { AdminDashboard } from "@/app/ui/AdminDashboard";
import { getAdminSlots } from "@/lib/data";
import { formatDateTime, toDateTimeLocalValue } from "@/lib/date";
import { isAdminSessionValid } from "@/lib/adminSession";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminSessionValid())) redirect("/admin/login");

  const slots = await getAdminSlots();
  const displaySlots = slots.map((slot) => ({
    ...slot,
    displayDateTime: formatDateTime(slot.starts_at),
    localDateTime: toDateTimeLocalValue(slot.starts_at),
    bookings: slot.bookings.map((booking) => ({
      ...booking,
      displayCreatedAt: formatDateTime(booking.created_at),
    })),
  }));

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 text-zinc-950 sm:px-6">
      <AdminDashboard slots={displaySlots} />
    </main>
  );
}
