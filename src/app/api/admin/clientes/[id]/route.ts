import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import { ETAPAS_CRM, type ClienteCRM, type EtapaCRM } from "@/types/erp-crm";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidEtapa(value: unknown): value is EtapaCRM {
  return (
    typeof value === "string" &&
    (ETAPAS_CRM as readonly string[]).includes(value)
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
      return NextResponse.json({ error: "ID de cliente inválido." }, { status: 400 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    if (body.nombre !== undefined) {
      const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
      if (nombre.length < 2) {
        return NextResponse.json(
          { error: "El nombre debe tener al menos 2 caracteres." },
          { status: 400 }
        );
      }
      updates.nombre = nombre;
    }

    if (body.telefono !== undefined) {
      updates.telefono =
        typeof body.telefono === "string" && body.telefono.trim()
          ? body.telefono.trim()
          : null;
    }

    if (body.instagram !== undefined) {
      updates.instagram =
        typeof body.instagram === "string" && body.instagram.trim()
          ? body.instagram.trim()
          : null;
    }

    if (body.etapa !== undefined) {
      if (!isValidEtapa(body.etapa)) {
        return NextResponse.json({ error: "Etapa CRM inválida." }, { status: 400 });
      }
      updates.etapa = body.etapa;
    }

    if (body.estilo_favorito !== undefined) {
      updates.estilo_favorito =
        typeof body.estilo_favorito === "string" && body.estilo_favorito.trim()
          ? body.estilo_favorito.trim()
          : null;
    }

    if (body.alergias_notas !== undefined) {
      updates.alergias_notas =
        typeof body.alergias_notas === "string" && body.alergias_notas.trim()
          ? body.alergias_notas.trim()
          : null;
    }

    if (body.proximo_seguimiento !== undefined) {
      if (body.proximo_seguimiento === null || body.proximo_seguimiento === "") {
        updates.proximo_seguimiento = null;
      } else if (
        typeof body.proximo_seguimiento === "string" &&
        DATE_REGEX.test(body.proximo_seguimiento.trim())
      ) {
        updates.proximo_seguimiento = body.proximo_seguimiento.trim();
      } else {
        return NextResponse.json(
          { error: "Fecha de próximo seguimiento inválida." },
          { status: 400 }
        );
      }
    }

    if (body.nota_seguimiento !== undefined) {
      updates.nota_seguimiento =
        typeof body.nota_seguimiento === "string" && body.nota_seguimiento.trim()
          ? body.nota_seguimiento.trim()
          : null;
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("clientes")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al actualizar cliente");
    }

    return NextResponse.json({ cliente: data as ClienteCRM });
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
      return NextResponse.json({ error: "ID de cliente inválido." }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("clientes").delete().eq("id", id);

    if (error) {
      return handleSupabaseRouteError(error, "Error al eliminar cliente");
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
