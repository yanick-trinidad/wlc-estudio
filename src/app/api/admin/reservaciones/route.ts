import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { getTodayDateString } from "@/lib/format";
import {
  ESTADOS_RESERVACION,
  type EstadoReservacion,
  type Reservacion,
  type ResumenMetricasDia,
} from "@/types/reservacion";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}(:\d{2})?$/;

function isValidEstado(value: unknown): value is EstadoReservacion {
  return (
    typeof value === "string" &&
    (ESTADOS_RESERVACION as readonly string[]).includes(value)
  );
}

function calcularMetricas(rows: Reservacion[]): ResumenMetricasDia {
  let totalVentasMxn = 0;
  let totalRealizados = 0;
  let pendientes = 0;
  let confirmadas = 0;
  let canceladas = 0;

  for (const row of rows) {
    const monto = Number(row.cantidad ?? 0);
    if (row.estado === "Realizado") {
      totalRealizados += 1;
      totalVentasMxn += Number.isFinite(monto) ? monto : 0;
    } else if (row.estado === "Pendiente") {
      pendientes += 1;
    } else if (row.estado === "Confirmada") {
      confirmadas += 1;
    } else if (row.estado === "Cancelado") {
      canceladas += 1;
    }
  }

  return {
    totalVentasMxn,
    totalRealizados,
    totalCitas: rows.length,
    pendientes,
    confirmadas,
    canceladas,
  };
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const fechaParam = searchParams.get("fecha") || getTodayDateString();
    const estadoParam = searchParams.get("estado") || "Todos";
    const queryParam = (searchParams.get("q") || "").trim().toLowerCase();

    const supabase = getSupabaseAdminClient();
    let query = supabase.from("reservaciones").select("*");

    if (fechaParam !== "all") {
      if (!DATE_REGEX.test(fechaParam)) {
        return NextResponse.json(
          { error: "Formato de fecha inválido. Usa AAAA-MM-DD." },
          { status: 400 }
        );
      }
      query = query
        .eq("fecha", fechaParam)
        .order("hora", { ascending: true })
        .order("created_at", { ascending: true });
    } else {
      query = query
        .order("fecha", { ascending: false })
        .order("hora", { ascending: true })
        .limit(300);
    }

    const { data, error } = await query;

    if (error) {
      console.error("[GET /api/admin/reservaciones] Supabase error:", error);
      const detail = [error.code, error.message].filter(Boolean).join(" — ");
      return NextResponse.json(
        {
          error: detail
            ? `Error al consultar Supabase: ${detail}`
            : "Error al consultar las reservaciones en Supabase.",
        },
        { status: 500 }
      );
    }

    // Cargar mapa de tatuadores si la tabla ya existe (no bloquea si aún no se corre el SQL incremental)
    const tatuadoresMap = new Map<string, string>();
    const { data: tatData, error: tatErr } = await supabase
      .from("tatuadores")
      .select("id, nombre");
    if (!tatErr && tatData) {
      for (const t of tatData) {
        tatuadoresMap.set(t.id, t.nombre);
      }
    }

    const allRows: Reservacion[] = (data ?? []).map((row) => ({
      ...(row as Reservacion),
      cantidad: Number(row.cantidad ?? 0),
      porcentaje_comision:
        row.porcentaje_comision !== undefined && row.porcentaje_comision !== null
          ? Number(row.porcentaje_comision)
          : 0,
      tatuador_nombre:
        row.tatuador_id && tatuadoresMap.has(row.tatuador_id)
          ? tatuadoresMap.get(row.tatuador_id) ?? null
          : null,
    }));

    // Métricas se calculan sobre todas las citas del día/periodo seleccionado
    const metricas = calcularMetricas(allRows);

    // Filtros de vista (estado y búsqueda de texto)
    const filtradas = allRows.filter((item) => {
      if (estadoParam !== "Todos" && item.estado !== estadoParam) {
        return false;
      }
      if (queryParam) {
        const haystack = [
          item.codigo_cita,
          item.cliente,
          item.telefono ?? "",
          item.trabajo_realizado,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(queryParam);
      }
      return true;
    });

    return NextResponse.json({
      fecha: fechaParam,
      metricas,
      reservaciones: filtradas,
    });
  } catch (err) {
    console.error("[GET /api/admin/reservaciones] Error inesperado:", err);
    const message =
      err instanceof Error ? err.message : "Error al cargar el panel.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const cliente = typeof body.cliente === "string" ? body.cliente.trim() : "";
    const telefono =
      typeof body.telefono === "string" && body.telefono.trim()
        ? body.telefono.trim()
        : null;
    const fecha = typeof body.fecha === "string" ? body.fecha.trim() : "";
    const hora = typeof body.hora === "string" ? body.hora.trim() : "";
    const trabajoRealizado =
      typeof body.trabajo_realizado === "string"
        ? body.trabajo_realizado.trim()
        : "";
    const cantidadNum = Number(body.cantidad ?? 0);
    const estado: EstadoReservacion = isValidEstado(body.estado)
      ? body.estado
      : "Realizado";
    const tatuadorId =
      typeof body.tatuador_id === "string" && body.tatuador_id.trim()
        ? body.tatuador_id.trim()
        : null;
    const porcentajeComision =
      body.porcentaje_comision !== undefined &&
      body.porcentaje_comision !== null &&
      body.porcentaje_comision !== ""
        ? Number(body.porcentaje_comision)
        : 0;

    if (cliente.length < 2) {
      return NextResponse.json(
        { error: "El nombre del cliente debe tener al menos 2 caracteres." },
        { status: 400 }
      );
    }

    if (!DATE_REGEX.test(fecha)) {
      return NextResponse.json(
        { error: "Selecciona una fecha válida." },
        { status: 400 }
      );
    }

    if (!TIME_REGEX.test(hora)) {
      return NextResponse.json(
        { error: "Selecciona una hora válida." },
        { status: 400 }
      );
    }

    if (trabajoRealizado.length < 3) {
      return NextResponse.json(
        { error: "Describe el trabajo realizado o cotizado." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(cantidadNum) || cantidadNum < 0) {
      return NextResponse.json(
        { error: "La cantidad / precio debe ser un número mayor o igual a 0." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(porcentajeComision) ||
      porcentajeComision < 0 ||
      porcentajeComision > 100
    ) {
      return NextResponse.json(
        { error: "El porcentaje de comisión debe estar entre 0 y 100." },
        { status: 400 }
      );
    }

    const insertPayload: Record<string, unknown> = {
      cliente,
      telefono,
      fecha,
      hora: hora.length === 5 ? `${hora}:00` : hora,
      trabajo_realizado: trabajoRealizado,
      cantidad: Number(cantidadNum.toFixed(2)),
      estado,
    };

    if (tatuadorId) {
      insertPayload.tatuador_id = tatuadorId;
      insertPayload.porcentaje_comision = Number(porcentajeComision.toFixed(2));
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("reservaciones")
      .insert(insertPayload)
      .select("*")
      .single();

    if (error) {
      console.error("[POST /api/admin/reservaciones] Supabase error:", error);
      const detail = [error.code, error.message].filter(Boolean).join(" — ");
      return NextResponse.json(
        {
          error: detail
            ? `Error al guardar en Supabase: ${detail}`
            : "No se pudo registrar el trabajo en la base de datos.",
        },
        { status: 500 }
      );
    }

    const reservacion: Reservacion = {
      ...(data as Reservacion),
      cantidad: Number(data.cantidad ?? 0),
    };

    return NextResponse.json({ reservacion }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/reservaciones] Error inesperado:", err);
    const message =
      err instanceof Error ? err.message : "Error al crear registro.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
