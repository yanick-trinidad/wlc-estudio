import { NextResponse } from "next/server";
import { getSupabasePublicClient } from "@/lib/supabase";
import type { Reservacion } from "@/types/reservacion";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}(:\d{2})?$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const cliente = typeof body.cliente === "string" ? body.cliente.trim() : "";
    const telefono =
      typeof body.telefono === "string" ? body.telefono.trim() : "";
    const fecha = typeof body.fecha === "string" ? body.fecha.trim() : "";
    const hora = typeof body.hora === "string" ? body.hora.trim() : "";
    const trabajoRealizado =
      typeof body.trabajo_realizado === "string"
        ? body.trabajo_realizado.trim()
        : "";

    if (cliente.length < 2 || cliente.length > 120) {
      return NextResponse.json(
        { error: "Ingresa tu nombre completo (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }

    if (telefono.length < 7 || telefono.length > 25) {
      return NextResponse.json(
        { error: "Ingresa un número de teléfono o WhatsApp válido." },
        { status: 400 }
      );
    }

    if (!DATE_REGEX.test(fecha)) {
      return NextResponse.json(
        { error: "Selecciona una fecha válida (AAAA-MM-DD)." },
        { status: 400 }
      );
    }

    if (!TIME_REGEX.test(hora)) {
      return NextResponse.json(
        { error: "Selecciona una hora aproximada válida." },
        { status: 400 }
      );
    }

    if (trabajoRealizado.length < 4 || trabajoRealizado.length > 1000) {
      return NextResponse.json(
        {
          error:
            "Describe brevemente la idea de tu tatuaje (estilo, zona y tamaño aproximado).",
        },
        { status: 400 }
      );
    }

    const supabase = getSupabasePublicClient();

    const { data, error } = await supabase.rpc("crear_reservacion_publica", {
      p_cliente: cliente,
      p_telefono: telefono,
      p_fecha: fecha,
      p_hora: hora.length === 5 ? `${hora}:00` : hora,
      p_trabajo_realizado: trabajoRealizado,
    });

    if (error) {
      console.error("[POST /api/reservaciones] Supabase RPC error:", error);
      return NextResponse.json(
        {
          error:
            "No pudimos guardar tu solicitud en la base de datos. Verifica la configuración de Supabase o contáctanos directo por WhatsApp.",
        },
        { status: 500 }
      );
    }

    const createdRow = Array.isArray(data) ? data[0] : data;
    if (!createdRow) {
      return NextResponse.json(
        { error: "No se recibió respuesta al crear la reservación." },
        { status: 500 }
      );
    }

    const reservacion: Reservacion = {
      ...createdRow,
      cantidad: Number(createdRow.cantidad ?? 0),
    };

    return NextResponse.json({ reservacion }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/reservaciones] Error inesperado:", err);
    const message =
      err instanceof Error
        ? err.message
        : "Ocurrió un error al procesar tu reservación.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
