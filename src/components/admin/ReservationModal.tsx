"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X, Loader2, AlertCircle, DollarSign, CheckCircle2 } from "lucide-react";
import {
  ESTADOS_RESERVACION,
  type EstadoReservacion,
  type Reservacion,
} from "@/types/reservacion";
import type { Tatuador } from "@/types/erp-crm";
import {
  formatMXN,
  getTodayDateString,
  normalizeHoraInput,
} from "@/lib/format";

export type ModalMode = "create" | "edit" | "complete";

interface ReservationModalProps {
  open: boolean;
  mode: ModalMode;
  defaultDate: string;
  reservacion: Reservacion | null;
  tatuadores?: Tatuador[];
  onClose: () => void;
  onSaved: () => void;
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function ReservationModal({
  open,
  mode,
  defaultDate,
  reservacion,
  tatuadores = [],
  onClose,
  onSaved,
}: ReservationModalProps) {
  const [cliente, setCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [fecha, setFecha] = useState(defaultDate || getTodayDateString());
  const [hora, setHora] = useState("13:00");
  const [trabajoRealizado, setTrabajoRealizado] = useState("");
  const [cantidad, setCantidad] = useState("0");
  const [estado, setEstado] = useState<EstadoReservacion>("Realizado");
  const [tatuadorId, setTatuadorId] = useState<string>("");
  const [porcentajeComision, setPorcentajeComision] = useState<string>("0");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amountInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);

    const defaultArtist = tatuadores.find((t) => t.activo) ?? tatuadores[0] ?? null;

    if (mode === "create") {
      setCliente("");
      setTelefono("");
      setFecha(defaultDate === "all" ? getTodayDateString() : defaultDate);
      setHora(getCurrentTimeHHMM());
      setTrabajoRealizado("");
      setCantidad("");
      setEstado("Realizado");
      setTatuadorId(defaultArtist?.id ?? "");
      setPorcentajeComision(
        defaultArtist ? String(defaultArtist.porcentaje_comision) : "0"
      );
    } else if (reservacion) {
      setCliente(reservacion.cliente);
      setTelefono(reservacion.telefono ?? "");
      setFecha(reservacion.fecha);
      setHora(normalizeHoraInput(reservacion.hora));
      setTrabajoRealizado(reservacion.trabajo_realizado);
      setCantidad(
        reservacion.cantidad > 0 ? String(reservacion.cantidad) : ""
      );
      setEstado(mode === "complete" ? "Realizado" : reservacion.estado);
      const assignedId = reservacion.tatuador_id ?? defaultArtist?.id ?? "";
      const assignedPct = reservacion.tatuador_id
        ? Number(reservacion.porcentaje_comision ?? 0)
        : defaultArtist
          ? defaultArtist.porcentaje_comision
          : 0;
      setTatuadorId(assignedId);
      setPorcentajeComision(String(assignedPct));
    }
  }, [open, mode, reservacion, defaultDate, tatuadores]);

  useEffect(() => {
    if (open && mode === "complete") {
      const timer = setTimeout(() => {
        amountInputRef.current?.focus();
        amountInputRef.current?.select();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const parsedCantidad = cantidad.trim() === "" ? 0 : Number(cantidad);
    if (!Number.isFinite(parsedCantidad) || parsedCantidad < 0) {
      setError("Ingresa un monto válido en MXN (mayor o igual a 0).");
      setSaving(false);
      return;
    }

    try {
      const url =
        mode === "create"
          ? "/api/admin/reservaciones"
          : `/api/admin/reservaciones/${reservacion?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const bodyPayload: Record<string, unknown> = {
        cliente,
        telefono,
        fecha,
        hora,
        trabajo_realizado: trabajoRealizado,
        cantidad: parsedCantidad,
        estado,
      };

      if (tatuadores.length > 0) {
        bodyPayload.tatuador_id = tatuadorId || null;
        bodyPayload.porcentaje_comision = tatuadorId
          ? Number(porcentajeComision || 0)
          : 0;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(payload.error || "No se pudieron guardar los cambios.");
        return;
      }

      onSaved();
      onClose();
    } catch {
      setError("Error de conexión al guardar en la base de datos.");
    } finally {
      setSaving(false);
    }
  }

  const title =
    mode === "create"
      ? "Registrar Venta / Cita (Walk-in)"
      : mode === "complete"
        ? `Finalizar Trabajo · ${reservacion?.codigo_cita ?? ""}`
        : `Editar Registro · ${reservacion?.codigo_cita ?? ""}`;

  const subtitle =
    mode === "create"
      ? "Agrega un cliente sin cita previa o agenda manualmente."
      : mode === "complete"
        ? "Confirma el monto final cobrado para sumarlo al corte de caja del día."
        : "Actualiza los datos del cliente, estado o monto final.";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-gold/35 bg-charcoal p-6 shadow-gold sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2
              id="modal-title"
              className="font-serif text-lg font-semibold tracking-wider text-white"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-slateink">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-lg border border-white/10 p-1.5 text-slateink transition-colors hover:border-gold/40 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Monto destacado cuando se marca como realizado */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="admin-cantidad"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold"
              >
                <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                Cantidad / Precio ($ MXN)
              </label>
              <input
                ref={amountInputRef}
                id="admin-cantidad"
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="0.00"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                className="luxury-input border-gold/40 text-base font-semibold text-gold"
              />
            </div>

            <div>
              <label
                htmlFor="admin-estado"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ivory"
              >
                Estado
              </label>
              <select
                id="admin-estado"
                value={estado}
                onChange={(e) =>
                  setEstado(e.target.value as EstadoReservacion)
                }
                className="luxury-input"
              >
                {ESTADOS_RESERVACION.map((st) => (
                  <option key={st} value={st} className="bg-obsidian text-white">
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="admin-cliente"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ivory"
              >
                Cliente
              </label>
              <input
                id="admin-cliente"
                type="text"
                required
                placeholder="Nombre del cliente"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                className="luxury-input"
              />
            </div>

            <div>
              <label
                htmlFor="admin-telefono"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ivory"
              >
                Teléfono (opcional)
              </label>
              <input
                id="admin-telefono"
                type="tel"
                placeholder="783 123 4567"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="luxury-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="admin-fecha"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ivory"
              >
                Fecha
              </label>
              <input
                id="admin-fecha"
                type="date"
                required
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="luxury-input"
              />
            </div>

            <div>
              <label
                htmlFor="admin-hora"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ivory"
              >
                Hora
              </label>
              <input
                id="admin-hora"
                type="time"
                required
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                className="luxury-input"
              />
            </div>
          </div>

          {tatuadores.length > 0 && (
            <div className="rounded-xl border border-gold/20 bg-obsidian/70 p-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="admin-tatuador"
                    className="mb-1 block text-xs font-medium uppercase tracking-wider text-ivory"
                  >
                    Tatuador asignado (ERP)
                  </label>
                  <select
                    id="admin-tatuador"
                    value={tatuadorId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setTatuadorId(nextId);
                      const found = tatuadores.find((t) => t.id === nextId);
                      setPorcentajeComision(
                        found ? String(found.porcentaje_comision) : "0"
                      );
                    }}
                    className="luxury-input py-2"
                  >
                    <option value="" className="bg-obsidian">
                      Sin asignar (100 % estudio)
                    </option>
                    {tatuadores
                      .filter((t) => t.activo || t.id === tatuadorId)
                      .map((t) => (
                        <option key={t.id} value={t.id} className="bg-obsidian">
                          {t.nombre} ({t.porcentaje_comision}%)
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-comision"
                    className="mb-1 block text-xs font-medium uppercase tracking-wider text-gold"
                  >
                    Comisión (%)
                  </label>
                  <input
                    id="admin-comision"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    disabled={!tatuadorId}
                    value={porcentajeComision}
                    onChange={(e) => setPorcentajeComision(e.target.value)}
                    className="luxury-input py-2 disabled:opacity-50"
                  />
                </div>
              </div>

              {tatuadorId && Number(cantidad || 0) > 0 && (
                <p className="mt-2 text-[11px] text-slateink">
                  Pago tatuador:{" "}
                  <strong className="text-sky-300">
                    {formatMXN(
                      (Number(cantidad) * Number(porcentajeComision || 0)) / 100
                    )}
                  </strong>{" "}
                  · Para estudio:{" "}
                  <strong className="text-gold">
                    {formatMXN(
                      Number(cantidad) -
                        (Number(cantidad) * Number(porcentajeComision || 0)) /
                          100
                    )}
                  </strong>
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-trabajo"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ivory"
            >
              Trabajo realizado / Descripción
            </label>
            <textarea
              id="admin-trabajo"
              rows={3}
              required
              placeholder="Ej. Fine Line floral en antebrazo 12cm"
              value={trabajoRealizado}
              onChange={(e) => setTrabajoRealizado(e.target.value)}
              className="luxury-input resize-y"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory transition-colors hover:border-white/30"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-gold px-6 py-2.5 text-xs uppercase tracking-wider"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Guardando...
                </>
              ) : mode === "complete" ? (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Confirmar Realizado
                </>
              ) : mode === "create" ? (
                "Guardar Registro"
              ) : (
                "Guardar Cambios"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
