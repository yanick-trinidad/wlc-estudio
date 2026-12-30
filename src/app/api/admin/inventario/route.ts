import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import {
  CATEGORIAS_INVENTARIO,
  type CategoriaInventario,
  type InsumoInventario,
} from "@/types/erp-crm";

function isValidCategoria(v: unknown): v is CategoriaInventario {
  return (
    typeof v === "string" &&
    (CATEGORIAS_INVENTARIO as readonly string[]).includes(v)
  );
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("inventario")
      .select("*")
      .order("nombre", { ascending: true });

    if (error) {
      return handleSupabaseRouteError(error, "Error al consultar inventario");
    }

    const inventario: InsumoInventario[] = (data ?? []).map((row) => ({
      ...(row as InsumoInventario),
      stock_actual: Number(row.stock_actual ?? 0),
      stock_minimo: Number(row.stock_minimo ?? 0),
      costo_unitario: Number(row.costo_unitario ?? 0),
    }));

    return NextResponse.json({ inventario });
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
    const categoria: CategoriaInventario = isValidCategoria(body.categoria)
      ? body.categoria
      : "Insumos";
    const stockActual = Math.max(0, Math.round(Number(body.stock_actual ?? 0)));
    const stockMinimo = Math.max(0, Math.round(Number(body.stock_minimo ?? 5)));
    const unidad =
      typeof body.unidad === "string" && body.unidad.trim()
        ? body.unidad.trim()
        : "pzas";
    const costoUnitario = Number(body.costo_unitario ?? 0);
    const proveedor =
      typeof body.proveedor === "string" && body.proveedor.trim()
        ? body.proveedor.trim()
        : null;

    if (nombre.length < 2) {
      return NextResponse.json(
        { error: "Ingresa el nombre del insumo." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(costoUnitario) || costoUnitario < 0) {
      return NextResponse.json(
        { error: "El costo unitario debe ser mayor o igual a 0." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("inventario")
      .insert({
        nombre,
        categoria,
        stock_actual: stockActual,
        stock_minimo: stockMinimo,
        unidad,
        costo_unitario: Number(costoUnitario.toFixed(2)),
        proveedor,
      })
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al agregar insumo");
    }

    const insumo: InsumoInventario = {
      ...(data as InsumoInventario),
      stock_actual: Number(data.stock_actual ?? 0),
      stock_minimo: Number(data.stock_minimo ?? 0),
      costo_unitario: Number(data.costo_unitario ?? 0),
    };

    return NextResponse.json({ insumo }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
