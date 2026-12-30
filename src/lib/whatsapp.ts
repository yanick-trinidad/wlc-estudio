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

export type PlantillaCRM =
  | "cotizacion"
  | "recordatorio"
  | "curacion"
  | "nueva_sesion";

/**
 * Genera mensajes de seguimiento personalizados para clientes del CRM.
 */
export function buildCrmFollowUpWhatsAppUrl(
  telefono: string | null | undefined,
  nombre: string,
  plantilla: PlantillaCRM,
  extra?: { estilo?: string | null; nota?: string | null }
): string | null {
  let digits = sanitizePhoneDigits(telefono);
  if (!digits || digits.length < 10) return null;
  if (digits.length === 10) digits = `52${digits}`;

  const estiloText = extra?.estilo ? ` en estilo ${extra.estilo}` : "";
  let message = "";

  switch (plantilla) {
    case "cotizacion":
      message = `Hola ${nombre}, te saludamos de *WLC ESTUDIO* ("Arte en tu piel"). Queríamos dar seguimiento a tu cotización${estiloText}. ¿Tienes alguna duda o deseas apartar fecha para tu sesión?`;
      break;
    case "recordatorio":
      message = `Hola ${nombre}, te escribimos de *WLC ESTUDIO* para confirmar tu próxima cita${extra?.nota ? ` (${extra.nota})` : ""}. Recuerda llegar descansado(a) y bien hidratado(a). ¡Te esperamos!`;
      break;
    case "curacion":
      message = `Hola ${nombre}, ¿cómo va la curación de tu tatuaje de *WLC ESTUDIO*? Si tienes cualquier duda sobre cuidados, hidratación o quieres que revisemos cómo está sanando, mándanos foto con toda confianza.`;
      break;
    case "nueva_sesion":
      message = `Hola ${nombre}, ¡qué gusto saludarte de parte de *WLC ESTUDIO*! Tenemos espacios disponibles próximamente por si deseas agendar tu siguiente pieza${estiloText} o un retoque. ¿Te compartimos horarios?`;
      break;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
