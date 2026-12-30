import { NextResponse } from "next/server";

interface SupabaseLikeError {
  code?: string;
  message?: string;
}

export function isSchemaMissingError(error: SupabaseLikeError | null | undefined): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "42703" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("schema cache")
  );
}

export function handleSupabaseRouteError(
  error: SupabaseLikeError,
  fallbackMessage: string
) {
  if (isSchemaMissingError(error)) {
    return NextResponse.json(
      {
        error:
          "Falta ejecutar el script supabase/erp-crm-schema.sql en el SQL Editor de Supabase para activar las tablas del CRM y ERP.",
        migrationRequired: true,
      },
      { status: 503 }
    );
  }

  const detail = [error.code, error.message].filter(Boolean).join(" — ");
  return NextResponse.json(
    { error: detail ? `${fallbackMessage}: ${detail}` : fallbackMessage },
    { status: 500 }
  );
}
