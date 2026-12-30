import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import { getTodayDateString } from "@/lib/format";
import type {
  LiquidacionTatuador,
  ResumenERP,
  Tatuador,
} from "@/types/erp-crm";

type Periodo = "hoy" | "semana" | "mes" | "todo";

function computeDateRange(periodo: Periodo): {
  desde: string | null;
  hasta: string | null;
} {
  const today = getTodayDateString();
  const [y, m, d] = today.split("-").map(Number);

  if (periodo === "hoy") {
    return { desde: today, hasta: today };
  }

  if (periodo === "semana") {
    const start = new Date(Date.UTC(y, m - 1, d - 6));
    const sy = start.getUTCFullYear();
    const sm = String(start.getUTCMonth() + 1).padStart(2, "0");
    const sd = String(start.getUTCDate()).padStart(2, "0");
    return { desde: `${sy}-${sm}-${sd}`, hasta: today };
  }

  if (periodo === "mes") {
    const firstOfMonth = `${y}-${String(m).padStart(2, "0")}-01`;
    return { desde: firstOfMonth, hasta: today };
  }

  return { desde: null, hasta: null };
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const rawPeriodo = searchParams.get("periodo") || "mes";
    const periodo: Periodo =
      rawPeriodo === "hoy" ||
      rawPeriodo === "semana" ||
      rawPeriodo === "mes" ||
      rawPeriodo === "todo"
        ? rawPeriodo
        : "mes";

    const { desde, hasta } = computeDateRange(periodo);
    const supabase = getSupabaseAdminClient();

    let resQuery = supabase
      .from("reservaciones")
      .select("id, fecha, cantidad, estado, tatuador_id, porcentaje_comision")
      .eq("estado", "Realizado");

    let gastosQuery = supabase
      .from("gastos")
      .select("id, fecha, categoria, monto");

    if (desde) {
      resQuery = resQuery.gte("fecha", desde);
      gastosQuery = gastosQuery.gte("fecha", desde);
    }
    if (hasta) {
      resQuery = resQuery.lte("fecha", hasta);
      gastosQuery = gastosQuery.lte("fecha", hasta);
    }

    const [resResult, gastosResult, tatuadoresResult, inventarioResult] =
      await Promise.all([
        resQuery,
        gastosQuery,
        supabase
          .from("tatuadores")
          .select("*")
          .order("activo", { ascending: false })
          .order("nombre", { ascending: true }),
        supabase
          .from("inventario")
          .select("id, stock_actual, stock_minimo, costo_unitario"),
      ]);

    const firstError =
      tatuadoresResult.error ||
      gastosResult.error ||
      inventarioResult.error ||
      resResult.error;

    if (firstError) {
      return handleSupabaseRouteError(
        firstError,
        "Error al calcular el resumen del ERP"
      );
    }

    const tatuadores = (tatuadoresResult.data ?? []) as Tatuador[];
    const liquidacionMap = new Map<string, LiquidacionTatuador>();

    for (const t of tatuadores) {
      liquidacionMap.set(t.id, {
        tatuador_id: t.id,
        nombre: t.nombre,
        especialidad: t.especialidad,
        porcentaje_default: Number(t.porcentaje_comision ?? 50),
        trabajos_realizados: 0,
        ingresos_brutos: 0,
        comision_tatuador: 0,
        utilidad_estudio: 0,
      });
    }

    let ingresosBrutos = 0;
    let totalComisiones = 0;
    let trabajosRealizados = 0;
    let sinTatuadorTrabajos = 0;
    let sinTatuadorIngresos = 0;

    for (const r of resResult.data ?? []) {
      const monto = Number(r.cantidad ?? 0);
      ingresosBrutos += monto;
      trabajosRealizados += 1;

      if (r.tatuador_id && liquidacionMap.has(r.tatuador_id)) {
        const entry = liquidacionMap.get(r.tatuador_id)!;
        const pct =
          r.porcentaje_comision !== null &&
          r.porcentaje_comision !== undefined &&
          Number(r.porcentaje_comision) > 0
            ? Number(r.porcentaje_comision)
            : entry.porcentaje_default;
        const comision = (monto * pct) / 100;
        const estudio = monto - comision;

        entry.trabajos_realizados += 1;
        entry.ingresos_brutos += monto;
        entry.comision_tatuador += comision;
        entry.utilidad_estudio += estudio;
        totalComisiones += comision;
      } else {
        sinTatuadorTrabajos += 1;
        sinTatuadorIngresos += monto;
      }
    }

    let gastosOperativos = 0;
    const catMap = new Map<string, number>();

    for (const g of gastosResult.data ?? []) {
      const monto = Number(g.monto ?? 0);
      gastosOperativos += monto;
      const cat = String(g.categoria || "Otros");
      catMap.set(cat, (catMap.get(cat) ?? 0) + monto);
    }

    const gastosPorCategoria = Array.from(catMap.entries())
      .map(([categoria, total]) => ({
        categoria,
        total: Number(total.toFixed(2)),
      }))
      .sort((a, b) => b.total - a.total);

    const utilidadNeta = ingresosBrutos - totalComisiones - gastosOperativos;
    const margenPorcentaje =
      ingresosBrutos > 0 ? (utilidadNeta / ingresosBrutos) * 100 : 0;
    const ticketPromedio =
      trabajosRealizados > 0 ? ingresosBrutos / trabajosRealizados : 0;

    let insumosBajoStock = 0;
    let valorInventario = 0;
    for (const item of inventarioResult.data ?? []) {
      const stock = Number(item.stock_actual ?? 0);
      const min = Number(item.stock_minimo ?? 0);
      const costo = Number(item.costo_unitario ?? 0);
      if (stock <= min) insumosBajoStock += 1;
      valorInventario += stock * costo;
    }

    const resumen: ResumenERP = {
      periodo,
      desde,
      hasta,
      ingresosBrutos: Number(ingresosBrutos.toFixed(2)),
      totalComisiones: Number(totalComisiones.toFixed(2)),
      gastosOperativos: Number(gastosOperativos.toFixed(2)),
      utilidadNeta: Number(utilidadNeta.toFixed(2)),
      margenPorcentaje: Number(margenPorcentaje.toFixed(1)),
      trabajosRealizados,
      ticketPromedio: Number(ticketPromedio.toFixed(2)),
      sinTatuadorAsignado: {
        trabajos: sinTatuadorTrabajos,
        ingresos: Number(sinTatuadorIngresos.toFixed(2)),
      },
      liquidacionTatuadores: Array.from(liquidacionMap.values()).map((l) => ({
        ...l,
        ingresos_brutos: Number(l.ingresos_brutos.toFixed(2)),
        comision_tatuador: Number(l.comision_tatuador.toFixed(2)),
        utilidad_estudio: Number(l.utilidad_estudio.toFixed(2)),
      })),
      gastosPorCategoria,
      insumosBajoStock,
      valorInventario: Number(valorInventario.toFixed(2)),
    };

    return NextResponse.json({ resumen });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
