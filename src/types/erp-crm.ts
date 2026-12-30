export const ETAPAS_CRM = [
  "Prospecto",
  "Cotizado",
  "Agendado",
  "Activo",
  "VIP",
] as const;

export type EtapaCRM = (typeof ETAPAS_CRM)[number];

export const TIPOS_INTERACCION = [
  "WhatsApp",
  "Llamada",
  "Boceto",
  "Anticipo",
  "Curación",
  "Visita",
  "Nota",
] as const;

export type TipoInteraccion = (typeof TIPOS_INTERACCION)[number];

export const CATEGORIAS_GASTO = [
  "Tintas y Agujas",
  "Higiene y Esterilización",
  "Renta y Servicios",
  "Equipo",
  "Marketing",
  "Comisiones",
  "Otros",
] as const;

export type CategoriaGasto = (typeof CATEGORIAS_GASTO)[number];

export const METODOS_PAGO = ["Efectivo", "Transferencia", "Tarjeta"] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

export const CATEGORIAS_INVENTARIO = [
  "Tintas",
  "Cartuchos y Agujas",
  "Higiene",
  "Aftercare",
  "Descartables",
  "Equipo",
  "Insumos",
] as const;

export type CategoriaInventario = (typeof CATEGORIAS_INVENTARIO)[number];

export interface Tatuador {
  id: string;
  nombre: string;
  especialidad: string | null;
  telefono: string | null;
  porcentaje_comision: number;
  activo: boolean;
  created_at: string;
}

export interface ClienteCRM {
  id: string;
  nombre: string;
  telefono: string | null;
  instagram: string | null;
  etapa: EtapaCRM;
  estilo_favorito: string | null;
  alergias_notas: string | null;
  proximo_seguimiento: string | null; // YYYY-MM-DD
  nota_seguimiento: string | null;
  origen: string;
  created_at: string;
  updated_at?: string;
  // Campos enriquecidos en consulta
  total_gastado?: number;
  total_citas?: number;
  ultima_cita?: string | null;
}

export interface InteraccionCRM {
  id: string;
  cliente_id: string;
  tipo: TipoInteraccion;
  resumen: string;
  created_at: string;
}

export interface GastoERP {
  id: string;
  fecha: string;
  categoria: CategoriaGasto;
  concepto: string;
  monto: number;
  metodo_pago: MetodoPago;
  notas: string | null;
  created_at: string;
}

export interface InsumoInventario {
  id: string;
  nombre: string;
  categoria: CategoriaInventario;
  stock_actual: number;
  stock_minimo: number;
  unidad: string;
  costo_unitario: number;
  proveedor: string | null;
  created_at: string;
  updated_at?: string;
}

export interface LiquidacionTatuador {
  tatuador_id: string;
  nombre: string;
  especialidad: string | null;
  porcentaje_default: number;
  trabajos_realizados: number;
  ingresos_brutos: number;
  comision_tatuador: number;
  utilidad_estudio: number;
}

export interface ResumenERP {
  periodo: "hoy" | "semana" | "mes" | "todo";
  desde: string | null;
  hasta: string | null;
  ingresosBrutos: number;
  totalComisiones: number;
  gastosOperativos: number;
  utilidadNeta: number;
  margenPorcentaje: number;
  trabajosRealizados: number;
  ticketPromedio: number;
  sinTatuadorAsignado: {
    trabajos: number;
    ingresos: number;
  };
  liquidacionTatuadores: LiquidacionTatuador[];
  gastosPorCategoria: Array<{ categoria: string; total: number }>;
  insumosBajoStock: number;
  valorInventario: number;
}
