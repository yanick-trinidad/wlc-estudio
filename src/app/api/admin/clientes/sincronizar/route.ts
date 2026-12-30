import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import { sanitizePhoneDigits } from "@/lib/format";
import type { EtapaCRM } from "@/types/erp-crm";

function inferEtapaFromReservas(estados: string[]): EtapaCRM {
  const realizados = estados.filter((e) => e === "Realizado").length;
  if (realizados >= 2) return "VIP";
  if (realizados === 1) return "Activo";
  if (estados.includes("Confirmada")) return "Agendado";
  return "Prospecto";
}

/**
 * Sincroniza automáticamente clientes únicos desde la tabla `reservaciones` hacia `clientes`
 * sin duplicar teléfonos o nombres existentes.
 */
export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdminClient();
    const [reservasRes, clientesRes] = await Promise.all([
      supabase
        .from("reservaciones")
        .select("id, cliente, telefono, trabajo_realizado, estado, cliente_id")
        .order("created_at", { ascending: true }),
      supabase.from("clientes").select("id, nombre, telefono"),
    ]);

    if (clientesRes.error) {
      return handleSupabaseRouteError(
        clientesRes.error,
        "Error al consultar clientes para sincronizar"
      );
    }

    if (reservasRes.error) {
      return handleSupabaseRouteError(
        reservasRes.error,
        "Error al consultar reservaciones"
      );
    }

    const existing = clientesRes.data ?? [];
    const byPhone = new Map<string, string>();
    const byName = new Map<string, string>();

    for (const c of existing) {
      const p = sanitizePhoneDigits(c.telefono);
      if (p.length >= 10) byPhone.set(p.slice(-10), c.id);
      if (c.nombre) byName.set(c.nombre.trim().toLowerCase(), c.id);
    }

    // Agrupar reservaciones nuevas por clave de cliente
    const groups = new Map<
      string,
      {
        nombre: string;
        telefono: string | null;
        estados: string[];
        reservaIds: string[];
        nota: string;
      }
    >();

    for (const r of reservasRes.data ?? []) {
      const nombre = typeof r.cliente === "string" ? r.cliente.trim() : "";
      if (nombre.length < 2) continue;

      const phone = sanitizePhoneDigits(r.telefono);
      const phoneKey = phone.length >= 10 ? phone.slice(-10) : "";
      const nameKey = nombre.toLowerCase();

      const existingId =
        r.cliente_id ||
        (phoneKey ? byPhone.get(phoneKey) : undefined) ||
        byName.get(nameKey);

      if (existingId) {
        if (!r.cliente_id) {
          await supabase
            .from("reservaciones")
            .update({ cliente_id: existingId })
            .eq("id", r.id);
        }
        continue;
      }

      const groupKey = phoneKey ? `p:${phoneKey}` : `n:${nameKey}`;
      const prev = groups.get(groupKey);
      if (prev) {
        prev.estados.push(r.estado);
        prev.reservaIds.push(r.id);
      } else {
        groups.set(groupKey, {
          nombre,
          telefono: r.telefono || null,
          estados: [r.estado],
          reservaIds: [r.id],
          nota: r.trabajo_realizado || "",
        });
      }
    }

    let creados = 0;

    for (const group of groups.values()) {
      const { data: created, error: insErr } = await supabase
        .from("clientes")
        .insert({
          nombre: group.nombre,
          telefono: group.telefono,
          etapa: inferEtapaFromReservas(group.estados),
          nota_seguimiento: group.nota
            ? `Importado de cita: ${group.nota.slice(0, 140)}`
            : null,
          origen: "Reservación Web",
        })
        .select("id")
        .single();

      if (!insErr && created?.id) {
        creados += 1;
        await supabase
          .from("reservaciones")
          .update({ cliente_id: created.id })
          .in("id", group.reservaIds);
      }
    }

    return NextResponse.json({
      ok: true,
      creados,
      message:
        creados > 0
          ? `Se importaron ${creados} cliente(s) nuevo(s) desde tus reservaciones.`
          : "Todos los clientes de tus reservaciones ya estaban sincronizados en el CRM.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
