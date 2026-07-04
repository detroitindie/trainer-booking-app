import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminSession";
import { zonedDateTimeLocalToIso } from "@/lib/date";
import { createSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  if (!(await requireAdminSession())) return unauthorized();

  try {
    const body = (await request.json()) as Record<string, string>;
    const title = body.title?.trim();
    const startsAt = body.startsAt?.trim();
    const capacity = Number(body.capacity);
    const note = body.note?.trim() || null;

    if (!title || !startsAt || !Number.isInteger(capacity) || capacity < 1) {
      return jsonError("Заповніть назву, дату і коректну місткість.", 400);
    }

    const supabase = createSupabaseAdmin();
    const { error } = await supabase.from("slots").insert({
      title,
      starts_at: zonedDateTimeLocalToIso(startsAt),
      capacity,
      note,
      is_active: true,
    });

    if (error) throw error;
    return NextResponse.json({ message: "Слот створено." });
  } catch {
    return jsonError("Не вдалося створити слот.", 500);
  }
}

function unauthorized() {
  return NextResponse.json({ message: "Потрібен вхід адміністратора." }, { status: 401 });
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}
