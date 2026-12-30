"use client";

import { useState, type FormEvent } from "react";
import {
  Calendar,
  Clock,
  User,
  Phone,
  FileText,
  MessageCircle,
  CheckCircle2,
  Loader2,
  AlertCircle,
  RotateCcw,
  Instagram,
} from "lucide-react";
import type { Reservacion } from "@/types/reservacion";
import { formatFechaES, formatHora12h, getTodayDateString } from "@/lib/format";
import {
  buildReservationWhatsAppUrl,
  buildGeneralInquiryWhatsAppUrl,
} from "@/lib/whatsapp";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/social";

const STYLE_CHIPS = [
  "Blackwork",
  "Realismo",
  "Fine Line",
  "Tradicional",
  "Cobertura",
];

export function ReservationSection() {
  const today = getTodayDateString();

  const [cliente, setCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [fecha, setFecha] = useState(today);
  const [hora, setHora] = useState("13:00");
  const [trabajoRealizado, setTrabajoRealizado] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Reservacion | null>(null);

  function appendStyleTag(style: string) {
    setTrabajoRealizado((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return `Estilo ${style}: `;
      if (trimmed.toLowerCase().includes(style.toLowerCase())) return prev;
      return `${trimmed} — Estilo ${style}`;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reservaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente,
          telefono,
          fecha,
          hora,
          trabajo_realizado: trabajoRealizado,
        }),
      });

      const payload = (await res.json()) as {
        reservacion?: Reservacion;
        error?: string;
      };

      if (!res.ok || !payload.reservacion) {
        setError(
          payload.error ||
            "No pudimos registrar tu solicitud. Intenta nuevamente o contáctanos por WhatsApp."
        );
        return;
      }

      setCreated(payload.reservacion);
    } catch {
      setError(
        "Error de conexión al guardar tu solicitud. Puedes enviarnos tu mensaje directo por WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setCreated(null);
    setError(null);
    setCliente("");
    setTelefono("");
    setFecha(today);
    setHora("13:00");
    setTrabajoRealizado("");
  }

  const draftWhatsAppUrl =
    cliente.trim() && trabajoRealizado.trim()
      ? buildReservationWhatsAppUrl({
          cliente: cliente.trim(),
          telefono: telefono.trim() || undefined,
          fecha,
          hora,
          trabajoRealizado: trabajoRealizado.trim(),
        })
      : buildGeneralInquiryWhatsAppUrl();

  const confirmedWhatsAppUrl = created
    ? buildReservationWhatsAppUrl({
        codigoCita: created.codigo_cita,
        cliente: created.cliente,
        telefono: created.telefono ?? undefined,
        fecha: created.fecha,
        hora: created.hora,
        trabajoRealizado: created.trabajo_realizado,
      })
    : "";

  return (
    <section
      id="reservar"
      className="relative border-t border-gold/15 bg-obsidian py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Columna Izquierda: Información comercial y WhatsApp directo */}
          <div className="lg:col-span-5">
            <p className="section-eyebrow">Reserva tu Sesión</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[0.1em] text-white sm:text-4xl">
              Agenda tu <span className="text-gold">Cita</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slateink">
              Completa tus datos y cuéntanos la idea de tu tatuaje. Al enviar tu
              solicitud generaremos un{" "}
              <strong className="font-medium text-ivory">
                folio único de reservación
              </strong>{" "}
              y podrás confirmarla de inmediato por WhatsApp.
            </p>

            <div className="mt-7 space-y-4 rounded-2xl border border-gold/20 bg-charcoal p-5">
              <h3 className="font-serif text-sm font-semibold uppercase tracking-[0.18em] text-gold">
                ¿Cómo funciona?
              </h3>
              <ol className="space-y-3 text-xs leading-relaxed text-ivory/90">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/10 font-serif text-[11px] font-semibold text-gold">
                    1
                  </span>
                  <span>
                    Registra tu fecha deseada, hora aproximada y descripción del
                    tatuaje (zona y tamaño).
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/10 font-serif text-[11px] font-semibold text-gold">
                    2
                  </span>
                  <span>
                    Recibe al instante tu folio único (ej.{" "}
                    <code className="rounded bg-obsidian px-1.5 py-0.5 text-gold">
                      WLC-0001
                    </code>
                    ) en estado Pendiente.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/10 font-serif text-[11px] font-semibold text-gold">
                    3
                  </span>
                  <span>
                    Envía tu folio directo a nuestro WhatsApp para compartir
                    referencias y confirmar tu espacio.
                  </span>
                </li>
              </ol>

              <div className="space-y-2.5 pt-2">
                <a
                  href={draftWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-gold w-full py-3 text-xs uppercase tracking-[0.16em]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Hablar directo por WhatsApp
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-obsidian px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors hover:border-gold/55 hover:text-gold"
                >
                  <Instagram className="h-4 w-4 text-gold" aria-hidden="true" />
                  Contactar en Instagram ({INSTAGRAM_HANDLE})
                </a>
              </div>
            </div>
          </div>

          {/* Columna Derecha: Formulario o Tarjeta de Confirmación */}
          <div className="lg:col-span-7">
            <div className="luxury-card p-6 sm:p-8">
              {created ? (
                <div className="space-y-6">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/15 text-gold">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                        Solicitud Registrada
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-white">
                        ¡Gracias, {created.cliente}!
                      </h3>
                      <p className="mt-1 text-sm text-slateink">
                        Tu solicitud fue guardada con éxito. Envíala ahora por
                        WhatsApp para confirmar horario y cotización.
                      </p>
                    </div>
                  </div>

                  {/* Tarjeta del Folio */}
                  <div className="rounded-xl border border-gold/40 bg-obsidian p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <span className="block text-[11px] uppercase tracking-[0.2em] text-slateink">
                          ID de Solicitud
                        </span>
                        <span className="font-serif text-2xl font-bold tracking-widest text-gold">
                          {created.codigo_cita}
                        </span>
                      </div>
                      <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                        {created.estado}
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-slateink">Fecha deseada</dt>
                        <dd className="font-medium text-white">
                          {formatFechaES(created.fecha)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slateink">
                          Hora aproximada
                        </dt>
                        <dd className="font-medium text-white">
                          {formatHora12h(created.hora)}
                        </dd>
                      </div>
                      {created.telefono && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-slateink">Teléfono</dt>
                          <dd className="font-medium text-white">
                            {created.telefono}
                          </dd>
                        </div>
                      )}
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-slateink">
                          Descripción del tatuaje
                        </dt>
                        <dd className="mt-0.5 text-ivory">
                          {created.trabajo_realizado}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <a
                      href={confirmedWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold flex-1 py-3.5 text-xs uppercase tracking-[0.16em]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Confirmar por WhatsApp ahora
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-3.5 text-xs font-medium uppercase tracking-wider text-ivory transition-colors hover:border-gold/50 hover:text-gold"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Nueva solicitud
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="border-b border-white/10 pb-4">
                    <h3 className="font-serif text-xl font-semibold tracking-wider text-white">
                      Formulario de Reservación
                    </h3>
                    <p className="mt-1 text-xs text-slateink">
                      Todos los campos son obligatorios para agendar tu
                      valoración.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-200"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                        aria-hidden="true"
                      />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cliente"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ivory"
                      >
                        <User className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        Nombre completo
                      </label>
                      <input
                        id="cliente"
                        name="cliente"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Ej. Carlos Hernández"
                        value={cliente}
                        onChange={(e) => setCliente(e.target.value)}
                        className="luxury-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="telefono"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ivory"
                      >
                        <Phone className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        Teléfono / WhatsApp
                      </label>
                      <input
                        id="telefono"
                        name="telefono"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="Ej. 783 123 4567"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        className="luxury-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="fecha"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ivory"
                      >
                        <Calendar
                          className="h-3.5 w-3.5 text-gold"
                          aria-hidden="true"
                        />
                        Fecha deseada
                      </label>
                      <input
                        id="fecha"
                        name="fecha"
                        type="date"
                        required
                        min={today}
                        value={fecha}
                        onChange={(e) => setFecha(e.target.value)}
                        className="luxury-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="hora"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ivory"
                      >
                        <Clock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        Hora aproximada
                      </label>
                      <input
                        id="hora"
                        name="hora"
                        type="time"
                        required
                        value={hora}
                        onChange={(e) => setHora(e.target.value)}
                        className="luxury-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="trabajo_realizado"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ivory"
                    >
                      <FileText
                        className="h-3.5 w-3.5 text-gold"
                        aria-hidden="true"
                      />
                      Descripción del trabajo / tatuaje
                    </label>

                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {STYLE_CHIPS.map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => appendStyleTag(style)}
                          className="rounded-full border border-gold/25 bg-obsidian px-2.5 py-1 text-[11px] text-gold-muted transition-colors hover:border-gold hover:text-gold"
                        >
                          + {style}
                        </button>
                      ))}
                    </div>

                    <textarea
                      id="trabajo_realizado"
                      name="trabajo_realizado"
                      rows={4}
                      required
                      placeholder="Cuéntanos tu idea: estilo, zona del cuerpo, tamaño aproximado en cm y si es tu primer tatuaje o cobertura..."
                      value={trabajoRealizado}
                      onChange={(e) => setTrabajoRealizado(e.target.value)}
                      className="luxury-input resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full py-3.5 text-xs uppercase tracking-[0.18em]"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        Generando folio de solicitud...
                      </>
                    ) : (
                      <>
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        Registrar Reservación y Generar Folio
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
