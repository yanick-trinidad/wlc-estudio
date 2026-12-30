import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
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
  const publicKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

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
  const serverKey = (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();

  if (!serverKey || serverKey.startsWith("PEGA_AQUI")) {
    throw new Error(
      "Falta configurar una clave real en SUPABASE_SECRET_KEY (Project Settings -> API Keys -> Secret key en Supabase) dentro de las variables de entorno de Vercel."
    );
  }

  return createClient(url, serverKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
