import type { EstadoReservacion } from "@/types/reservacion";

const BADGE_STYLES: Record<EstadoReservacion, string> = {
  Pendiente: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  Confirmada: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  Realizado: "border-emerald-400/45 bg-emerald-500/15 text-emerald-300",
  Cancelado: "border-red-500/40 bg-red-500/10 text-red-300",
};

interface StatusBadgeProps {
  estado: EstadoReservacion;
}

export function StatusBadge({ estado }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${BADGE_STYLES[estado]}`}
    >
      {estado}
    </span>
  );
}
