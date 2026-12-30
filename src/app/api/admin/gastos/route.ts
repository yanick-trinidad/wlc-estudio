import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import { getTodayDateString } from "@/lib/format";
import {
  CATEGORIAS_GASTO,
  METODOS_PAGO,
  type CategoriaGasto,
  type GastoERP,
  type MetodoPago,
} from "@/types/erp-crm";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidCategoria(v: unknown): v is CategoriaGasto {
  return (
    typeof v === "string" &&
    (CATEGORIAS_GASTO as readonly string[]).includes(v)
  );
}

function isValidMetodo(v: unknown): v is MetodoPago {
  return (
    typeof v === "string" && (METODOS_PAGO as readonly string[]).includes(v)
  );
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const desde = searchParams.get("desde");
    const hasta = searchParams.get("hasta");

    const supabase = getSupabaseAdminClient();
    let query = supabase
      .from("gastos")
      .select("*")
      .order("fecha", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(250);

    if (desde && DATE_REGEX.test(desde)) query = query.gte("fecha", desde);
    if (hasta && DATE_REGEX.test(hasta)) query = query.lte("fecha", hasta);

    const { data, error } = await query;
    if (error) {
      return handleSupabaseRouteError(error, "Error al consultar gastos");
    }

    const gastos: GastoERP[] = (data ?? []).map((row) => ({
      ...(row as GastoERP),
      monto: Number(row.monto ?? 0),
    }));

    return NextResponse.json({ gastos });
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
    const fecha =
      typeof body.fecha === "string" && DATE_REGEX.test(body.fecha.trim())
        ? body.fecha.trim()
        : getTodayDateString();
    const categoria: CategoriaGasto = isValidCategoria(body.categoria)
      ? body.categoria
      : "Tintas y Agujas";
    const concepto =
      typeof body.concepto === "string" ? body.concepto.trim() : "";
    const monto = Number(body.monto);
    const metodoPago: MetodoPago = isValidMetodo(body.metodo_pago)
      ? body.metodo_pago
      : "Efectivo";
    const notas =
      typeof body.notas === "string" && body.notas.trim()
        ? body.notas.trim()
        : null;

    if (concepto.length < 2) {
      return NextResponse.json(
        { error: "Describe el concepto del gasto." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(monto) || monto < 0) {
      return NextResponse.json(
        { error: "Ingresa un monto válido mayor o igual a 0." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("gastos")
      .insert({
        fecha,
        categoria,
        concepto,
        monto: Number(monto.toFixed(2)),
        metodo_pago: metodoPago,
        notas,
      })
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al registrar gasto");
    }

    const gasto: GastoERP = {
      ...(data as GastoERP),
      monto: Number(data.monto ?? 0),
    };

    return NextResponse.json({ gasto }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
