import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminSession";
import { createSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { PaymentStatus } from "@/lib/types";

const statuses: PaymentStatus[] = ["pending", "paid", "cancelled"];

export async function PATCH(request: Request, context: RouteContext<"/api/admin/bookings/[id]">) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ message: "Потрібен вхід адміністратора." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { paymentStatus?: PaymentStatus };
    if (!body.paymentStatus || !statuses.includes(body.paymentStatus)) {
      return NextResponse.json({ message: "Некоректний статус оплати." }, { status: 400 });
    }

    const supabase = createSupabaseAdmin();
    const { error } = await supabase
      .from("bookings")
      .update({ payment_status: body.paymentStatus, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
    return NextResponse.json({ message: "Статус запису оновлено." });
  } catch {
    return NextResponse.json({ message: "Не вдалося оновити запис." }, { status: 500 });
  }
}
