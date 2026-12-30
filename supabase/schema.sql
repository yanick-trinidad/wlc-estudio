-- ============================================================================
-- WLC ESTUDIO — "Arte en tu piel"
-- Esquema de Base de Datos para Supabase (PostgreSQL)
-- Instrucciones: Copia y pega este script completo en el SQL Editor de Supabase
-- y ejecútalo una sola vez.
-- ============================================================================

-- 1. Extensión para generación de UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Secuencia autoincremental para folios legibles (WLC-0001, WLC-0002, ...)
CREATE SEQUENCE IF NOT EXISTS public.reservaciones_folio_seq
  START WITH 1
  INCREMENT BY 1
  NO MINVALUE
  NO MAXVALUE
  CACHE 1;

-- 3. Tabla principal de reservaciones y trabajos
CREATE TABLE IF NOT EXISTS public.reservaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_cita TEXT NOT NULL UNIQUE DEFAULT (
    'WLC-' || LPAD(nextval('public.reservaciones_folio_seq')::TEXT, 4, '0')
  ),
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  cliente TEXT NOT NULL CHECK (char_length(trim(cliente)) >= 2),
  telefono TEXT,
  trabajo_realizado TEXT NOT NULL CHECK (char_length(trim(trabajo_realizado)) >= 3),
  cantidad NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (cantidad >= 0),
  estado TEXT NOT NULL DEFAULT 'Pendiente' CHECK (
    estado IN ('Pendiente', 'Confirmada', 'Realizado', 'Cancelado')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Índices para acelerar consultas del dashboard por fecha, estado y folio
CREATE INDEX IF NOT EXISTS idx_reservaciones_fecha ON public.reservaciones (fecha DESC, hora ASC);
CREATE INDEX IF NOT EXISTS idx_reservaciones_estado ON public.reservaciones (estado);
CREATE INDEX IF NOT EXISTS idx_reservaciones_codigo ON public.reservaciones (codigo_cita);

-- 5. Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.set_reservaciones_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reservaciones_updated_at ON public.reservaciones;
CREATE TRIGGER trg_reservaciones_updated_at
  BEFORE UPDATE ON public.reservaciones
  FOR EACH ROW
  EXECUTE FUNCTION public.set_reservaciones_updated_at();

-- 6. Función segura (RPC) para crear reservaciones desde el formulario público
-- Permite registrar una solicitud sin exponer lectura pública de otros clientes.
CREATE OR REPLACE FUNCTION public.crear_reservacion_publica(
  p_cliente TEXT,
  p_telefono TEXT,
  p_fecha DATE,
  p_hora TIME,
  p_trabajo_realizado TEXT
)
RETURNS TABLE (
  id UUID,
  codigo_cita TEXT,
  fecha DATE,
  hora TIME,
  cliente TEXT,
  telefono TEXT,
  trabajo_realizado TEXT,
  cantidad NUMERIC(10, 2),
  estado TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  INSERT INTO public.reservaciones (
    cliente,
    telefono,
    fecha,
    hora,
    trabajo_realizado,
    cantidad,
    estado
  )
  VALUES (
    trim(p_cliente),
    NULLIF(trim(COALESCE(p_telefono, '')), ''),
    p_fecha,
    p_hora,
    trim(p_trabajo_realizado),
    0.00,
    'Pendiente'
  )
  RETURNING
    reservaciones.id,
    reservaciones.codigo_cita,
    reservaciones.fecha,
    reservaciones.hora,
    reservaciones.cliente,
    reservaciones.telefono,
    reservaciones.trabajo_realizado,
    reservaciones.cantidad,
    reservaciones.estado,
    reservaciones.created_at;
END;
$$;

-- 7. Seguridad a nivel de fila (Row Level Security)
ALTER TABLE public.reservaciones ENABLE ROW LEVEL SECURITY;

-- Revocamos acceso directo anónimo para proteger la privacidad de los clientes;
-- las solicitudes públicas se crean mediante la función RPC crear_reservacion_publica,
-- y el panel /admin opera desde el servidor de Next.js con SUPABASE_SERVICE_ROLE_KEY.
REVOKE ALL ON TABLE public.reservaciones FROM anon;
REVOKE ALL ON TABLE public.reservaciones FROM authenticated;

GRANT EXECUTE ON FUNCTION public.crear_reservacion_publica(TEXT, TEXT, DATE, TIME, TEXT)
  TO anon, authenticated, service_role;

-- Política adicional de respaldo por si en el futuro se habilita Supabase Auth para admins
DROP POLICY IF EXISTS "Admins autenticados tienen control total" ON public.reservaciones;
CREATE POLICY "Admins autenticados tienen control total"
  ON public.reservaciones
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Comentarios de documentación en el esquema
COMMENT ON TABLE public.reservaciones IS 'Reservaciones de clientes y registro de trabajos/ventas de WLC ESTUDIO';
COMMENT ON COLUMN public.reservaciones.codigo_cita IS 'Folio legible autoincremental con formato WLC-0001';
COMMENT ON COLUMN public.reservaciones.cantidad IS 'Monto cobrado en MXN por el trabajo realizado';
