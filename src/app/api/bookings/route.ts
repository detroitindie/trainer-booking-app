import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabaseAdmin";
import { formatDate, formatTime } from "@/lib/date";
import type { Slot } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, string>;
    const slotId = body.slotId?.trim();
    const clientName = body.clientName?.trim();
    const phone = body.phone?.trim();
    const telegramUsername = body.telegramUsername?.trim() || null;
    const comment = body.comment?.trim() || null;

    if (!slotId || !clientName || !phone) {
      return jsonError("Заповніть ім'я, телефон і слот.", 400);
    }

    const supabase = createSupabaseAdmin();
    const { data: slot, error: slotError } = await supabase
      .from("slots")
      .select("*")
      .eq("id", slotId)
      .single();

    if (slotError || !slot) return jsonError("Слот не знайдено.", 404);

    const selectedSlot = slot as Slot;
    if (!selectedSlot.is_active) return jsonError("Цей слот уже неактивний.", 409);
    if (new Date(selectedSlot.starts_at).getTime() <= Date.now()) {
      return jsonError("Цей слот уже в минулому.", 409);
    }

    const { data: duplicate } = await supabase
      .from("bookings")
      .select("id")
      .eq("slot_id", slotId)
      .eq("phone", phone)
      .neq("payment_status", "cancelled")
      .maybeSingle();

    if (duplicate) {
      return jsonError("Ви вже записані на цей слот з цим номером телефону.", 409);
    }

    const { count, error: countError } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("slot_id", slotId)
      .neq("payment_status", "cancelled");

    if (countError) throw countError;
    if ((count ?? 0) >= selectedSlot.capacity) return jsonError("На цей слот уже немає місць.", 409);

    const { error: rpcError } = await supabase.rpc("create_booking", {
      p_slot_id: slotId,
      p_client_name: clientName,
      p_phone: phone,
      p_telegram_username: telegramUsername,
      p_comment: comment,
    });

    if (rpcError) {
      return jsonError(mapBookingError(rpcError.message), 409);
    }

    return NextResponse.json({
      booking: {
        slotTitle: selectedSlot.title,
        slotDate: formatDate(selectedSlot.starts_at),
        slotTime: formatTime(selectedSlot.starts_at),
        cardNumber: process.env.TRAINER_CARD_NUMBER || "Картку не налаштовано",
      },
    });
  } catch {
    return jsonError("Не вдалося створити запис. Спробуйте ще раз.", 500);
  }
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function mapBookingError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("full") || normalized.includes("capacity")) return "На цей слот уже немає місць.";
  if (normalized.includes("inactive")) return "Цей слот уже неактивний.";
  if (normalized.includes("past")) return "Цей слот уже в минулому.";
  if (normalized.includes("duplicate") || normalized.includes("already")) {
    return "Ви вже записані на цей слот з цим номером телефону.";
  }
  return "Не вдалося створити запис. Спробуйте ще раз.";
}
