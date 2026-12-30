export const ESTADOS_RESERVACION = [
  "Pendiente",
  "Confirmada",
  "Realizado",
  "Cancelado",
] as const;

export type EstadoReservacion = (typeof ESTADOS_RESERVACION)[number];

export interface Reservacion {
  id: string;
  codigo_cita: string;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:MM o HH:MM:SS
  cliente: string;
  telefono: string | null;
  trabajo_realizado: string;
  cantidad: number;
  estado: EstadoReservacion;
  tatuador_id?: string | null;
  porcentaje_comision?: number;
  cliente_id?: string | null;
  tatuador_nombre?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CrearReservacionPublicaInput {
  cliente: string;
  telefono: string;
  fecha: string;
  hora: string;
  trabajo_realizado: string;
}

export interface CrearReservacionAdminInput {
  cliente: string;
  telefono?: string;
  fecha: string;
  hora: string;
  trabajo_realizado: string;
  cantidad: number;
  estado: EstadoReservacion;
  tatuador_id?: string | null;
  porcentaje_comision?: number;
}

export interface ActualizarReservacionInput {
  cliente?: string;
  telefono?: string | null;
  fecha?: string;
  hora?: string;
  trabajo_realizado?: string;
  cantidad?: number;
  estado?: EstadoReservacion;
  tatuador_id?: string | null;
  porcentaje_comision?: number;
}

export interface ResumenMetricasDia {
  totalVentasMxn: number;
  totalRealizados: number;
  totalCitas: number;
  pendientes: number;
  confirmadas: number;
  canceladas: number;
}
