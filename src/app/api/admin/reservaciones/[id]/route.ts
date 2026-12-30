import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import {
  ESTADOS_RESERVACION,
  type EstadoReservacion,
  type Reservacion,
} from "@/types/reservacion";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}(:\d{2})?$/;

function isValidEstado(value: unknown): value is EstadoReservacion {
  return (
    typeof value === "string" &&
    (ESTADOS_RESERVACION as readonly string[]).includes(value)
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
      return NextResponse.json(
        { error: "Identificador de reservación inválido." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (body.cliente !== undefined) {
      const cliente =
        typeof body.cliente === "string" ? body.cliente.trim() : "";
      if (cliente.length < 2) {
        return NextResponse.json(
          { error: "El nombre del cliente debe tener al menos 2 caracteres." },
          { status: 400 }
        );
      }
      updates.cliente = cliente;
    }

    if (body.telefono !== undefined) {
      updates.telefono =
        typeof body.telefono === "string" && body.telefono.trim()
          ? body.telefono.trim()
          : null;
    }

    if (body.fecha !== undefined) {
      const fecha = typeof body.fecha === "string" ? body.fecha.trim() : "";
      if (!DATE_REGEX.test(fecha)) {
        return NextResponse.json(
          { error: "Formato de fecha inválido." },
          { status: 400 }
        );
      }
      updates.fecha = fecha;
    }

    if (body.hora !== undefined) {
      const hora = typeof body.hora === "string" ? body.hora.trim() : "";
      if (!TIME_REGEX.test(hora)) {
        return NextResponse.json(
          { error: "Formato de hora inválido." },
          { status: 400 }
        );
      }
      updates.hora = hora.length === 5 ? `${hora}:00` : hora;
    }

    if (body.trabajo_realizado !== undefined) {
      const trabajo =
        typeof body.trabajo_realizado === "string"
          ? body.trabajo_realizado.trim()
          : "";
      if (trabajo.length < 3) {
        return NextResponse.json(
          { error: "Describe el trabajo realizado." },
          { status: 400 }
        );
      }
      updates.trabajo_realizado = trabajo;
    }

    if (body.cantidad !== undefined) {
      const cantidadNum = Number(body.cantidad);
      if (!Number.isFinite(cantidadNum) || cantidadNum < 0) {
        return NextResponse.json(
          { error: "La cantidad debe ser un monto válido mayor o igual a 0." },
          { status: 400 }
        );
      }
      updates.cantidad = Number(cantidadNum.toFixed(2));
    }

    if (body.estado !== undefined) {
      if (!isValidEstado(body.estado)) {
        return NextResponse.json(
          { error: "Estado de reservación no permitido." },
          { status: 400 }
        );
      }
      updates.estado = body.estado;
    }

    if (body.tatuador_id !== undefined) {
      if (body.tatuador_id === null || body.tatuador_id === "") {
        updates.tatuador_id = null;
      } else if (
        typeof body.tatuador_id === "string" &&
        UUID_REGEX.test(body.tatuador_id)
      ) {
        updates.tatuador_id = body.tatuador_id;
      } else {
        return NextResponse.json(
          { error: "Identificador de tatuador inválido." },
          { status: 400 }
        );
      }
    }

    if (body.porcentaje_comision !== undefined) {
      const pct = Number(body.porcentaje_comision);
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        return NextResponse.json(
          { error: "El porcentaje de comisión debe estar entre 0 y 100." },
          { status: 400 }
        );
      }
      updates.porcentaje_comision = Number(pct.toFixed(2));
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No se enviaron campos para actualizar." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("reservaciones")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      console.error("[PATCH /api/admin/reservaciones/[id]] Error:", error);
      const detail = [error.code, error.message].filter(Boolean).join(" — ");
      return NextResponse.json(
        {
          error: detail
            ? `Error al actualizar en Supabase: ${detail}`
            : "No se pudo actualizar la reservación.",
        },
        { status: 500 }
      );
    }

    const reservacion: Reservacion = {
      ...(data as Reservacion),
      cantidad: Number(data.cantidad ?? 0),
    };

    return NextResponse.json({ reservacion });
  } catch (err) {
    console.error("[PATCH /api/admin/reservaciones/[id]] Error inesperado:", err);
    const message =
      err instanceof Error ? err.message : "Error al actualizar.";
    return NextResponse.json({ error: message }, { status: 500 });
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
      return NextResponse.json(
        { error: "Identificador de reservación inválido." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("reservaciones")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("[DELETE /api/admin/reservaciones/[id]] Error:", error);
      return NextResponse.json(
        { error: "No se pudo eliminar la reservación." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("[DELETE /api/admin/reservaciones/[id]] Error inesperado:", err);
    const message = err instanceof Error ? err.message : "Error al eliminar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
