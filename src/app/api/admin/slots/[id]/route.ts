import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminSession";
import { zonedDateTimeLocalToIso } from "@/lib/date";
import { createSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function PATCH(request: Request, context: RouteContext<"/api/admin/slots/[id]">) {
  if (!(await requireAdminSession())) return unauthorized();

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, string | boolean>;
    const updates: Record<string, string | number | boolean | null> = {};

    if (typeof body.title === "string") updates.title = body.title.trim();
    if (typeof body.startsAt === "string") updates.starts_at = zonedDateTimeLocalToIso(body.startsAt);
    if (typeof body.capacity === "string") {
      const capacity = Number(body.capacity);
      if (!Number.isInteger(capacity) || capacity < 1) return jsonError("Місткість має бути додатним числом.", 400);
      updates.capacity = capacity;
    }
    if (typeof body.note === "string") updates.note = body.note.trim() || null;
    if (typeof body.isActive === "boolean") updates.is_active = body.isActive;
    updates.updated_at = new Date().toISOString();

    const supabase = createSupabaseAdmin();
    const { error } = await supabase.from("slots").update(updates).eq("id", id);
    if (error) throw error;

    return NextResponse.json({ message: "Слот оновлено." });
  } catch {
    return jsonError("Не вдалося оновити слот.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext<"/api/admin/slots/[id]">) {
  if (!(await requireAdminSession())) return unauthorized();

  try {
    const { id } = await context.params;
    const supabase = createSupabaseAdmin();
    const { count, error: countError } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("slot_id", id);

    if (countError) throw countError;
    if ((count ?? 0) > 0) {
      return jsonError("У цього слота є записи. Замість видалення деактивуйте його.", 409);
    }

    const { error } = await supabase.from("slots").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ message: "Слот видалено." });
  } catch {
    return jsonError("Не вдалося видалити слот.", 500);
  }
}

function unauthorized() {
  return NextResponse.json({ message: "Потрібен вхід адміністратора." }, { status: 401 });
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}
