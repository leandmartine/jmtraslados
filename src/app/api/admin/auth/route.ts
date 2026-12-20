import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ALLOWED_ADMIN_EMAIL,
  createAdminSessionToken,
  isCurrentRequestAdmin,
  verifyAdminCredentials,
} from "@/lib/adminAlerts";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await isCurrentRequestAdmin();
  return NextResponse.json(status);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; pin?: string };
    const email = String(body.email || "");
    const pin = String(body.pin || "");

    if (!verifyAdminCredentials(email, pin)) {
      return NextResponse.json(
        { error: `Acceso denegado. Solo autorizado para ${ALLOWED_ADMIN_EMAIL}.` },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken(email);
    const res = NextResponse.json({ ok: true, email: ALLOWED_ADMIN_EMAIL });
    res.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
