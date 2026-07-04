import "server-only";

import { createSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { AdminSlot, Booking, PublicSlot, Slot } from "@/lib/types";

export async function getPublicSlots(): Promise<PublicSlot[]> {
  const supabase = createSupabaseAdmin();
  const now = new Date().toISOString();

  const { data: slots, error } = await supabase
    .from("slots")
    .select("*")
    .eq("is_active", true)
    .gte("starts_at", now)
    .order("starts_at", { ascending: true });

  if (error) throw error;

  return addBookedCounts((slots ?? []) as Slot[]);
}

export async function getAdminSlots(): Promise<AdminSlot[]> {
  const supabase = createSupabaseAdmin();
  const recentFrom = new Date();
  recentFrom.setDate(recentFrom.getDate() - 30);

  const { data: slots, error } = await supabase
    .from("slots")
    .select("*")
    .gte("starts_at", recentFrom.toISOString())
    .order("starts_at", { ascending: true });

  if (error) throw error;

  const slotsWithCounts = await addBookedCounts((slots ?? []) as Slot[]);
  const slotIds = slotsWithCounts.map((slot) => slot.id);
  if (slotIds.length === 0) return [];

  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select("*")
    .in("slot_id", slotIds)
    .order("created_at", { ascending: true });

  if (bookingsError) throw bookingsError;

  const bookingsBySlot = ((bookings ?? []) as Booking[]).reduce<Record<string, Booking[]>>(
    (acc, booking) => {
      acc[booking.slot_id] = [...(acc[booking.slot_id] ?? []), booking];
      return acc;
    },
    {},
  );

  return slotsWithCounts.map((slot) => ({
    ...slot,
    bookings: bookingsBySlot[slot.id] ?? [],
  }));
}

async function addBookedCounts(slots: Slot[]): Promise<PublicSlot[]> {
  const supabase = createSupabaseAdmin();
  const slotIds = slots.map((slot) => slot.id);
  if (slotIds.length === 0) return [];

  const { data, error } = await supabase
    .from("bookings")
    .select("slot_id")
    .in("slot_id", slotIds)
    .neq("payment_status", "cancelled");

  if (error) throw error;

  const counts = ((data ?? []) as Pick<Booking, "slot_id">[]).reduce<Record<string, number>>(
    (acc, booking) => {
      acc[booking.slot_id] = (acc[booking.slot_id] ?? 0) + 1;
      return acc;
    },
    {},
  );

  return slots.map((slot) => ({
    ...slot,
    bookedCount: counts[slot.id] ?? 0,
  }));
}
