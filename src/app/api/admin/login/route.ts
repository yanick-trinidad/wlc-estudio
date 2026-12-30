import { NextResponse } from "next/server";
import {
  createSessionToken,
  getAdminCookieOptions,
  verifyAdminCredentials,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const username =
      typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Ingresa tu usuario y contraseña de administrador." },
        { status: 400 }
      );
    }

    const valid = verifyAdminCredentials(username, password);
    if (!valid) {
      return NextResponse.json(
        { error: "Credenciales incorrectas. Verifica tus datos." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(username);
    const response = NextResponse.json({ ok: true, user: username });
    response.cookies.set({
      ...getAdminCookieOptions(),
      value: token,
    });

    return response;
  } catch (err) {
    console.error("[POST /api/admin/login] Error:", err);
    const message =
      err instanceof Error
        ? err.message
        : "Error interno al iniciar sesión.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
