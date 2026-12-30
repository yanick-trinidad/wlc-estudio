import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import type { Tatuador } from "@/types/erp-crm";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("tatuadores")
      .select("*")
      .order("activo", { ascending: false })
      .order("nombre", { ascending: true });

    if (error) {
      return handleSupabaseRouteError(error, "Error al consultar tatuadores");
    }

    const tatuadores: Tatuador[] = (data ?? []).map((row) => ({
      ...(row as Tatuador),
      porcentaje_comision: Number(row.porcentaje_comision ?? 50),
    }));

    return NextResponse.json({ tatuadores });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
    const especialidad =
      typeof body.especialidad === "string" && body.especialidad.trim()
        ? body.especialidad.trim()
        : null;
    const telefono =
      typeof body.telefono === "string" && body.telefono.trim()
        ? body.telefono.trim()
        : null;
    const porcentaje = Number(body.porcentaje_comision ?? 50);
    const activo = typeof body.activo === "boolean" ? body.activo : true;

    if (nombre.length < 2) {
      return NextResponse.json(
        { error: "Ingresa el nombre del tatuador (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(porcentaje) || porcentaje < 0 || porcentaje > 100) {
      return NextResponse.json(
        { error: "El porcentaje de comisión debe estar entre 0 y 100." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("tatuadores")
      .insert({
        nombre,
        especialidad,
        telefono,
        porcentaje_comision: Number(porcentaje.toFixed(2)),
        activo,
      })
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al registrar tatuador");
    }

    const tatuador: Tatuador = {
      ...(data as Tatuador),
      porcentaje_comision: Number(data.porcentaje_comision ?? 50),
    };

    return NextResponse.json({ tatuador }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
