import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import {
  CATEGORIAS_INVENTARIO,
  type CategoriaInventario,
  type InsumoInventario,
} from "@/types/erp-crm";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidCategoria(v: unknown): v is CategoriaInventario {
  return (
    typeof v === "string" &&
    (CATEGORIAS_INVENTARIO as readonly string[]).includes(v)
  );
}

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
      return NextResponse.json({ error: "ID de insumo inválido." }, { status: 400 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (body.nombre !== undefined) {
      const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
      if (nombre.length < 2) {
        return NextResponse.json(
          { error: "El nombre del insumo es obligatorio." },
          { status: 400 }
        );
      }
      updates.nombre = nombre;
    }

    if (body.categoria !== undefined && isValidCategoria(body.categoria)) {
      updates.categoria = body.categoria;
    }

    if (body.stock_actual !== undefined) {
      const val = Math.round(Number(body.stock_actual));
      if (!Number.isFinite(val) || val < 0) {
        return NextResponse.json(
          { error: "El stock actual debe ser >= 0." },
          { status: 400 }
        );
      }
      updates.stock_actual = val;
    }

    if (body.stock_minimo !== undefined) {
      const val = Math.round(Number(body.stock_minimo));
      if (!Number.isFinite(val) || val < 0) {
        return NextResponse.json(
          { error: "El stock mínimo debe ser >= 0." },
          { status: 400 }
        );
      }
      updates.stock_minimo = val;
    }

    if (body.unidad !== undefined && typeof body.unidad === "string") {
      updates.unidad = body.unidad.trim() || "pzas";
    }

    if (body.costo_unitario !== undefined) {
      const val = Number(body.costo_unitario);
      if (!Number.isFinite(val) || val < 0) {
        return NextResponse.json(
          { error: "El costo unitario debe ser >= 0." },
          { status: 400 }
        );
      }
      updates.costo_unitario = Number(val.toFixed(2));
    }

    if (body.proveedor !== undefined) {
      updates.proveedor =
        typeof body.proveedor === "string" && body.proveedor.trim()
          ? body.proveedor.trim()
          : null;
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("inventario")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al actualizar insumo");
    }

    const insumo: InsumoInventario = {
      ...(data as InsumoInventario),
      stock_actual: Number(data.stock_actual ?? 0),
      stock_minimo: Number(data.stock_minimo ?? 0),
      costo_unitario: Number(data.costo_unitario ?? 0),
    };

    return NextResponse.json({ insumo });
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
      return NextResponse.json({ error: "ID de insumo inválido." }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("inventario").delete().eq("id", id);

    if (error) {
      return handleSupabaseRouteError(error, "Error al eliminar insumo");
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
