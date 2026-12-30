import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error(
      "Falta configurar NEXT_PUBLIC_SUPABASE_URL en las variables de entorno."
    );
  }
  return url;
}

/**
 * Cliente público (publishable key o anon key) utilizado para el RPC controlado de reservaciones.
 */
export function getSupabasePublicClient(): SupabaseClient {
  const url = getSupabaseUrl();
  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!publicKey) {
    throw new Error(
      "Falta configurar NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en las variables de entorno."
    );
  }

  return createClient(url, publicKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Cliente administrativo de solo servidor (secret key o service_role key).
 * Nunca debe importarse desde componentes con "use client".
 */
export function getSupabaseAdminClient(): SupabaseClient {
  const url = getSupabaseUrl();
  const serverKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serverKey) {
    throw new Error(
      "Falta configurar SUPABASE_SECRET_KEY (o SUPABASE_SERVICE_ROLE_KEY) en las variables de entorno del servidor para el panel administrativo."
    );
  }

  return createClient(url, serverKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
