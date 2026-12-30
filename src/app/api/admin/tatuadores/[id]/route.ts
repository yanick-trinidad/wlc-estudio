import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import type { Tatuador } from "@/types/erp-crm";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (body.nombre !== undefined) {
      const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
      if (nombre.length < 2) {
        return NextResponse.json(
          { error: "El nombre debe tener al menos 2 caracteres." },
          { status: 400 }
        );
      }
      updates.nombre = nombre;
    }

    if (body.especialidad !== undefined) {
      updates.especialidad =
        typeof body.especialidad === "string" && body.especialidad.trim()
          ? body.especialidad.trim()
          : null;
    }

    if (body.telefono !== undefined) {
      updates.telefono =
        typeof body.telefono === "string" && body.telefono.trim()
          ? body.telefono.trim()
          : null;
    }

    if (body.porcentaje_comision !== undefined) {
      const pct = Number(body.porcentaje_comision);
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        return NextResponse.json(
          { error: "La comisión debe estar entre 0 y 100 %." },
          { status: 400 }
        );
      }
      updates.porcentaje_comision = Number(pct.toFixed(2));
    }

    if (typeof body.activo === "boolean") {
      updates.activo = body.activo;
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("tatuadores")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al actualizar tatuador");
    }

    const tatuador: Tatuador = {
      ...(data as Tatuador),
      porcentaje_comision: Number(data.porcentaje_comision ?? 50),
    };

    return NextResponse.json({ tatuador });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("tatuadores").delete().eq("id", id);

    if (error) {
      return handleSupabaseRouteError(error, "Error al eliminar tatuador");
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
