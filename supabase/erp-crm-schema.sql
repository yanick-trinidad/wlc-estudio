-- ============================================================================
-- WLC ESTUDIO — "Arte en tu piel"
-- Migración incremental: CRM de Clientes + ERP (Finanzas, Tatuadores, Inventario)
-- Instrucciones: Copia y pega este script en el SQL Editor de Supabase y ejecútalo.
-- NO borra ni modifica tus reservaciones existentes.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TATUADORES Y COMISIONES (%)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tatuadores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 2),
  especialidad TEXT,
  telefono TEXT,
  porcentaje_comision NUMERIC(5, 2) NOT NULL DEFAULT 50.00
    CHECK (porcentaje_comision >= 0 AND porcentaje_comision <= 100),
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tatuadores_activo ON public.tatuadores (activo, nombre);

-- ----------------------------------------------------------------------------
-- 2. CRM — DIRECTORIO DE CLIENTES Y SEGUIMIENTO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 2),
  telefono TEXT,
  instagram TEXT,
  etapa TEXT NOT NULL DEFAULT 'Prospecto' CHECK (
    etapa IN ('Prospecto', 'Cotizado', 'Agendado', 'Activo', 'VIP')
  ),
  estilo_favorito TEXT,
  alergias_notas TEXT,
  proximo_seguimiento DATE,
  nota_seguimiento TEXT,
  origen TEXT NOT NULL DEFAULT 'Web',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clientes_etapa ON public.clientes (etapa);
CREATE INDEX IF NOT EXISTS idx_clientes_seguimiento ON public.clientes (proximo_seguimiento ASC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_clientes_telefono ON public.clientes (telefono);

CREATE OR REPLACE FUNCTION public.set_generic_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_clientes_updated_at ON public.clientes;
CREATE TRIGGER trg_clientes_updated_at
  BEFORE UPDATE ON public.clientes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_generic_updated_at();

-- ----------------------------------------------------------------------------
-- 3. CRM — BITÁCORA DE INTERACCIONES / SEGUIMIENTOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.interacciones_crm (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL DEFAULT 'WhatsApp' CHECK (
    tipo IN ('WhatsApp', 'Llamada', 'Boceto', 'Anticipo', 'Curación', 'Visita', 'Nota')
  ),
  resumen TEXT NOT NULL CHECK (char_length(trim(resumen)) >= 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interacciones_cliente ON public.interacciones_crm (cliente_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. ERP — GASTOS OPERATIVOS DEL ESTUDIO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gastos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  categoria TEXT NOT NULL DEFAULT 'Tintas y Agujas' CHECK (
    categoria IN (
      'Tintas y Agujas',
      'Higiene y Esterilización',
      'Renta y Servicios',
      'Equipo',
      'Marketing',
      'Comisiones',
      'Otros'
    )
  ),
  concepto TEXT NOT NULL CHECK (char_length(trim(concepto)) >= 2),
  monto NUMERIC(10, 2) NOT NULL CHECK (monto >= 0),
  metodo_pago TEXT NOT NULL DEFAULT 'Efectivo' CHECK (
    metodo_pago IN ('Efectivo', 'Transferencia', 'Tarjeta')
  ),
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON public.gastos (fecha DESC);
CREATE INDEX IF NOT EXISTS idx_gastos_categoria ON public.gastos (categoria);

-- ----------------------------------------------------------------------------
-- 5. ERP — INVENTARIO DE INSUMOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inventario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 2),
  categoria TEXT NOT NULL DEFAULT 'Insumos' CHECK (
    categoria IN (
      'Tintas',
      'Cartuchos y Agujas',
      'Higiene',
      'Aftercare',
      'Descartables',
      'Equipo',
      'Insumos'
    )
  ),
  stock_actual INTEGER NOT NULL DEFAULT 0 CHECK (stock_actual >= 0),
  stock_minimo INTEGER NOT NULL DEFAULT 5 CHECK (stock_minimo >= 0),
  unidad TEXT NOT NULL DEFAULT 'pzas',
  costo_unitario NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (costo_unitario >= 0),
  proveedor TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventario_stock ON public.inventario (stock_actual, stock_minimo);

DROP TRIGGER IF EXISTS trg_inventario_updated_at ON public.inventario;
CREATE TRIGGER trg_inventario_updated_at
  BEFORE UPDATE ON public.inventario
  FOR EACH ROW
  EXECUTE FUNCTION public.set_generic_updated_at();

-- ----------------------------------------------------------------------------
-- 6. VINCULAR RESERVACIONES EXISTENTES CON TATUADORES Y CLIENTES CRM
-- ----------------------------------------------------------------------------
ALTER TABLE public.reservaciones
  ADD COLUMN IF NOT EXISTS tatuador_id UUID REFERENCES public.tatuadores(id) ON DELETE SET NULL;

ALTER TABLE public.reservaciones
  ADD COLUMN IF NOT EXISTS porcentaje_comision NUMERIC(5, 2) NOT NULL DEFAULT 0.00
    CHECK (porcentaje_comision >= 0 AND porcentaje_comision <= 100);

ALTER TABLE public.reservaciones
  ADD COLUMN IF NOT EXISTS cliente_id UUID REFERENCES public.clientes(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_reservaciones_tatuador ON public.reservaciones (tatuador_id);
CREATE INDEX IF NOT EXISTS idx_reservaciones_cliente ON public.reservaciones (cliente_id);

-- ----------------------------------------------------------------------------
-- 7. SEGURIDAD RLS Y PERMISOS EXPLÍCITOS PARA SERVICE_ROLE
-- ----------------------------------------------------------------------------
ALTER TABLE public.tatuadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interacciones_crm ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gastos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventario ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.tatuadores FROM anon, authenticated;
REVOKE ALL ON TABLE public.clientes FROM anon, authenticated;
REVOKE ALL ON TABLE public.interacciones_crm FROM anon, authenticated;
REVOKE ALL ON TABLE public.gastos FROM anon, authenticated;
REVOKE ALL ON TABLE public.inventario FROM anon, authenticated;

GRANT ALL ON TABLE public.reservaciones TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.reservaciones_folio_seq TO service_role;
GRANT ALL ON TABLE public.tatuadores TO service_role;
GRANT ALL ON TABLE public.clientes TO service_role;
GRANT ALL ON TABLE public.interacciones_crm TO service_role;
GRANT ALL ON TABLE public.gastos TO service_role;
GRANT ALL ON TABLE public.inventario TO service_role;
