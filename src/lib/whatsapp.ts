import { formatFechaES, formatHora12h, sanitizePhoneDigits } from "./format";
import type { Reservacion } from "@/types/reservacion";

export const DEFAULT_WHATSAPP_NUMBER = "527831487663";

export function getStudioWhatsAppNumber(): string {
  const configured = sanitizePhoneDigits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
  return configured || DEFAULT_WHATSAPP_NUMBER;
}

export function buildStudioWhatsAppUrl(message: string): string {
  const number = getStudioWhatsAppNumber();
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralInquiryWhatsAppUrl(estilo?: string): string {
  const baseMessage = estilo
    ? `Hola WLC ESTUDIO, me interesa cotizar un tatuaje en estilo *${estilo}*. ¿Me podrían brindar información y disponibilidad?`
    : "Hola WLC ESTUDIO, me gustaría solicitar información y agendar una cita para un tatuaje.";
  return buildStudioWhatsAppUrl(baseMessage);
}

export function buildReservationWhatsAppUrl(params: {
  codigoCita?: string;
  cliente: string;
  telefono?: string;
  fecha: string;
  hora: string;
  trabajoRealizado: string;
}): string {
  const lines = [
    "Hola *WLC ESTUDIO*, acabo de registrar mi solicitud de reservación:",
    "",
    params.codigoCita ? `*Folio:* ${params.codigoCita}` : null,
    `*Nombre:* ${params.cliente}`,
    params.telefono ? `*Teléfono:* ${params.telefono}` : null,
    `*Fecha deseada:* ${formatFechaES(params.fecha)} (${params.fecha})`,
    `*Hora aproximada:* ${formatHora12h(params.hora)}`,
    `*Descripción del tatuaje:* ${params.trabajoRealizado}`,
    "",
    "Quedo atento(a) para confirmar mi cita. ¡Gracias!",
  ].filter(Boolean);

  return buildStudioWhatsAppUrl(lines.join("\n"));
}

/**
 * Construye un enlace directo de WhatsApp hacia el teléfono del cliente
 * desde el panel de administración.
 */
export function buildClientWhatsAppUrl(reservacion: Reservacion): string | null {
  let digits = sanitizePhoneDigits(reservacion.telefono);
  if (!digits || digits.length < 10) return null;

  // Si es número mexicano de 10 dígitos sin código de país, anteponemos 52
  if (digits.length === 10) {
    digits = `52${digits}`;
  }

  const message = [
    `Hola ${reservacion.cliente}, te escribimos de *WLC ESTUDIO* ("Arte en tu piel").`,
    "",
    `Respecto a tu solicitud *${reservacion.codigo_cita}* programada para el *${formatFechaES(reservacion.fecha)}* a las *${formatHora12h(reservacion.hora)}*:`,
    `• Trabajo: ${reservacion.trabajo_realizado}`,
    `• Estado actual: ${reservacion.estado}`,
    "",
    "¿Nos confirmas tu asistencia o tienes alguna referencia adicional?",
  ].join("\n");

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
