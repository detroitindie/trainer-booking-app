import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { setAdminSession } from "@/lib/adminSession";

export async function POST(request: Request) {
  const body = (await request.json()) as { password?: string };
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) {
    return NextResponse.json({ message: "ADMIN_PASSWORD не налаштовано." }, { status: 500 });
  }

  const password = body.password ?? "";
  if (!safeEqual(password, configured)) {
    return NextResponse.json({ message: "Невірний пароль." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  setAdminSession(response);
  return response;
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}
