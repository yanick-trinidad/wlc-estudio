import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import { getTodayDateString, sanitizePhoneDigits } from "@/lib/format";
import {
  ETAPAS_CRM,
  type ClienteCRM,
  type EtapaCRM,
} from "@/types/erp-crm";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidEtapa(value: unknown): value is EtapaCRM {
  return (
    typeof value === "string" &&
    (ETAPAS_CRM as readonly string[]).includes(value)
  );
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const etapaFilter = searchParams.get("etapa") || "Todas";
    const soloPendientes = searchParams.get("seguimiento") === "pendientes";
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const today = getTodayDateString();

    const supabase = getSupabaseAdminClient();

    const [clientesRes, reservasRes] = await Promise.all([
      supabase
        .from("clientes")
        .select("*")
        .order("proximo_seguimiento", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("reservaciones")
        .select("id, cliente, telefono, fecha, cantidad, estado, cliente_id"),
    ]);

    if (clientesRes.error) {
      return handleSupabaseRouteError(
        clientesRes.error,
        "Error al consultar clientes del CRM"
      );
    }

    const reservas = reservasRes.error ? [] : reservasRes.data ?? [];

    // Enriquecer cada cliente con historial real de reservaciones (por cliente_id o teléfono/nombre)
    const enriched: ClienteCRM[] = (clientesRes.data ?? []).map((raw) => {
      const c = raw as ClienteCRM;
      const clientPhone = sanitizePhoneDigits(c.telefono);
      const clientNameNorm = c.nombre.trim().toLowerCase();

      let totalGastado = 0;
      let totalCitas = 0;
      let ultimaCita: string | null = null;

      for (const r of reservas) {
        const matchById = r.cliente_id && r.cliente_id === c.id;
        const rPhone = sanitizePhoneDigits(r.telefono);
        const matchByPhone =
          clientPhone.length >= 10 &&
          rPhone.length >= 10 &&
          clientPhone.slice(-10) === rPhone.slice(-10);
        const matchByName =
          !clientPhone &&
          typeof r.cliente === "string" &&
          r.cliente.trim().toLowerCase() === clientNameNorm;

        if (matchById || matchByPhone || matchByName) {
          totalCitas += 1;
          if (r.estado === "Realizado") {
            totalGastado += Number(r.cantidad ?? 0);
          }
          if (!ultimaCita || (typeof r.fecha === "string" && r.fecha > ultimaCita)) {
            ultimaCita = r.fecha;
          }
        }
      }

      return {
        ...c,
        total_gastado: Number(totalGastado.toFixed(2)),
        total_citas: totalCitas,
        ultima_cita: ultimaCita,
      };
    });

    // Resumen CRM global (antes de filtros)
    const seguimientosVencidosOHoy = enriched.filter(
      (c) => c.proximo_seguimiento && c.proximo_seguimiento <= today
    ).length;

    const conteoEtapas = ETAPAS_CRM.reduce<Record<string, number>>((acc, e) => {
      acc[e] = enriched.filter((c) => c.etapa === e).length;
      return acc;
    }, {});

    const filtrados = enriched.filter((c) => {
      if (etapaFilter !== "Todas" && c.etapa !== etapaFilter) return false;
      if (
        soloPendientes &&
        (!c.proximo_seguimiento || c.proximo_seguimiento > today)
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          c.nombre,
          c.telefono ?? "",
          c.instagram ?? "",
          c.estilo_favorito ?? "",
          c.nota_seguimiento ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    return NextResponse.json({
      clientes: filtrados,
      resumen: {
        totalClientes: enriched.length,
        seguimientosVencidosOHoy,
        conteoEtapas,
      },
    });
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
    const telefono =
      typeof body.telefono === "string" && body.telefono.trim()
        ? body.telefono.trim()
        : null;
    const instagram =
      typeof body.instagram === "string" && body.instagram.trim()
        ? body.instagram.trim()
        : null;
    const etapa: EtapaCRM = isValidEtapa(body.etapa) ? body.etapa : "Prospecto";
    const estiloFavorito =
      typeof body.estilo_favorito === "string" && body.estilo_favorito.trim()
        ? body.estilo_favorito.trim()
        : null;
    const alergiasNotas =
      typeof body.alergias_notas === "string" && body.alergias_notas.trim()
        ? body.alergias_notas.trim()
        : null;
    const proximoSeguimiento =
      typeof body.proximo_seguimiento === "string" &&
      DATE_REGEX.test(body.proximo_seguimiento.trim())
        ? body.proximo_seguimiento.trim()
        : null;
    const notaSeguimiento =
      typeof body.nota_seguimiento === "string" && body.nota_seguimiento.trim()
        ? body.nota_seguimiento.trim()
        : null;
    const origen =
      typeof body.origen === "string" && body.origen.trim()
        ? body.origen.trim()
        : "Estudio";

    if (nombre.length < 2) {
      return NextResponse.json(
        { error: "Ingresa el nombre del cliente (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("clientes")
      .insert({
        nombre,
        telefono,
        instagram,
        etapa,
        estilo_favorito: estiloFavorito,
        alergias_notas: alergiasNotas,
        proximo_seguimiento: proximoSeguimiento,
        nota_seguimiento: notaSeguimiento,
        origen,
      })
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al crear cliente");
    }

    return NextResponse.json({ cliente: data as ClienteCRM }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
