import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { handleSupabaseRouteError } from "@/lib/supabase-errors";
import {
  TIPOS_INTERACCION,
  type InteraccionCRM,
  type TipoInteraccion,
} from "@/types/erp-crm";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidTipo(value: unknown): value is TipoInteraccion {
  return (
    typeof value === "string" &&
    (TIPOS_INTERACCION as readonly string[]).includes(value)
  );
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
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
    const { data, error } = await supabase
      .from("interacciones_crm")
      .select("*")
      .eq("cliente_id", id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return handleSupabaseRouteError(error, "Error al consultar bitácora");
    }

    return NextResponse.json({
      interacciones: (data ?? []) as InteraccionCRM[],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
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
    const tipo: TipoInteraccion = isValidTipo(body.tipo) ? body.tipo : "WhatsApp";
    const resumen = typeof body.resumen === "string" ? body.resumen.trim() : "";

    if (resumen.length < 2) {
      return NextResponse.json(
        { error: "Escribe un resumen breve de la interacción." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("interacciones_crm")
      .insert({
        cliente_id: id,
        tipo,
        resumen,
      })
      .select("*")
      .single();

    if (error) {
      return handleSupabaseRouteError(error, "Error al guardar interacción");
    }

    return NextResponse.json(
      { interaccion: data as InteraccionCRM },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado." },
      { status: 500 }
    );
  }
}
