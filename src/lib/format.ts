const MXN_FORMATTER = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MESES_ES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

export function formatMXN(amount: number | string | null | undefined): string {
  const numeric = typeof amount === "number" ? amount : Number(amount ?? 0);
  return MXN_FORMATTER.format(Number.isFinite(numeric) ? numeric : 0);
}

/**
 * Formatea una fecha YYYY-MM-DD sin desfases por zona horaria.
 */
export function formatFechaES(fecha: string): string {
  if (!fecha) return "—";
  const parts = fecha.split("T")[0]?.split("-");
  if (!parts || parts.length !== 3) return fecha;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return fecha;
  return `${String(day).padStart(2, "0")} ${MESES_ES[monthIdx]} ${year}`;
}

/**
 * Normaliza HH:MM:SS a HH:MM (formato 24h) para inputs y tablas limpias.
 */
export function normalizeHoraInput(hora: string): string {
  if (!hora) return "12:00";
  const [hh = "12", mm = "00"] = hora.split(":");
  return `${hh.padStart(2, "0")}:${mm.padStart(2, "0")}`;
}

export function formatHora12h(hora: string): string {
  if (!hora) return "—";
  const [hhRaw, mmRaw] = hora.split(":");
  const hh = Number(hhRaw);
  const mm = Number(mmRaw);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return hora;
  const period = hh >= 12 ? "p. m." : "a. m.";
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hour12}:${String(mm).padStart(2, "0")} ${period}`;
}

/**
 * Retorna la fecha actual en formato YYYY-MM-DD respetando la zona horaria de México
 * (o local en navegador) para evitar saltos de día por UTC.
 */
export function getTodayDateString(timeZone = "America/Mexico_City"): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(new Date());
  } catch {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
}

export function sanitizePhoneDigits(phone: string | null | undefined): string {
  if (!phone) return "";
  return phone.replace(/\D/g, "");
}
