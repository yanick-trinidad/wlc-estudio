"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  Bell,
  MessageCircle,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Instagram,
  Phone,
  History,
  Send,
  Sparkles,
  Download,
  CalendarClock,
} from "lucide-react";
import {
  ETAPAS_CRM,
  TIPOS_INTERACCION,
  type ClienteCRM,
  type EtapaCRM,
  type InteraccionCRM,
  type TipoInteraccion,
} from "@/types/erp-crm";
import { formatFechaES, formatMXN, getTodayDateString } from "@/lib/format";
import {
  buildCrmFollowUpWhatsAppUrl,
  type PlantillaCRM,
} from "@/lib/whatsapp";

const ETAPA_STYLES: Record<EtapaCRM, string> = {
  Prospecto: "border-slate-400/35 bg-slate-500/15 text-slate-200",
  Cotizado: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  Agendado: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  Activo: "border-emerald-400/45 bg-emerald-500/15 text-emerald-300",
  VIP: "border-gold/60 bg-gold/20 text-gold-bright",
};

const PLANTILLAS: Array<{ id: PlantillaCRM; label: string }> = [
  { id: "cotizacion", label: "Cotización" },
  { id: "recordatorio", label: "Cita" },
  { id: "curacion", label: "Curación" },
  { id: "nueva_sesion", label: "Nueva sesión" },
];

interface CrmModuleProps {
  onPendingCountChange?: (count: number) => void;
}

export function CrmModule({ onPendingCountChange }: CrmModuleProps) {
  const today = getTodayDateString();

  const [clientes, setClientes] = useState<ClienteCRM[]>([]);
  const [totalClientes, setTotalClientes] = useState(0);
  const [seguimientosPendientes, setSeguimientosPendientes] = useState(0);
  const [conteoEtapas, setConteoEtapas] = useState<Record<string, number>>({});

  const [etapaFilter, setEtapaFilter] = useState<string>("Todas");
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Modal crear/editar cliente
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClienteCRM | null>(null);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [instagram, setInstagram] = useState("");
  const [etapa, setEtapa] = useState<EtapaCRM>("Prospecto");
  const [estiloFavorito, setEstiloFavorito] = useState("");
  const [alergiasNotas, setAlergiasNotas] = useState("");
  const [proximoSeguimiento, setProximoSeguimiento] = useState("");
  const [notaSeguimiento, setNotaSeguimiento] = useState("");
  const [savingClient, setSavingClient] = useState(false);

  // Drawer de bitácora / seguimiento
  const [logClient, setLogClient] = useState<ClienteCRM | null>(null);
  const [interacciones, setInteracciones] = useState<InteraccionCRM[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [newLogTipo, setNewLogTipo] = useState<TipoInteraccion>("WhatsApp");
  const [newLogResumen, setNewLogResumen] = useState("");
  const [savingLog, setSavingLog] = useState(false);

  const fetchClientes = useCallback(async () => {
    setLoading(true);
    setError(null);
    setMigrationRequired(false);

    try {
      const params = new URLSearchParams();
      if (etapaFilter !== "Todas") params.set("etapa", etapaFilter);
      if (soloPendientes) params.set("seguimiento", "pendientes");
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const res = await fetch(`/api/admin/clientes?${params.toString()}`, {
        cache: "no-store",
      });
      const payload = (await res.json()) as {
        clientes?: ClienteCRM[];
        resumen?: {
          totalClientes: number;
          seguimientosVencidosOHoy: number;
          conteoEtapas: Record<string, number>;
        };
        error?: string;
        migrationRequired?: boolean;
      };

      if (!res.ok) {
        setMigrationRequired(Boolean(payload.migrationRequired));
        setError(payload.error || "Error al consultar el CRM.");
        return;
      }

      setClientes(payload.clientes ?? []);
      const pendientes = payload.resumen?.seguimientosVencidosOHoy ?? 0;
      setTotalClientes(payload.resumen?.totalClientes ?? 0);
      setSeguimientosPendientes(pendientes);
      setConteoEtapas(payload.resumen?.conteoEtapas ?? {});
      onPendingCountChange?.(pendientes);
    } catch {
      setError("Error de conexión al cargar el CRM.");
    } finally {
      setLoading(false);
    }
  }, [etapaFilter, soloPendientes, searchQuery, onPendingCountChange]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchClientes();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchClientes]);

  async function handleSyncFromReservas() {
    setSyncing(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/clientes/sincronizar", {
        method: "POST",
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        migrationRequired?: boolean;
      };
      if (!res.ok) {
        setMigrationRequired(Boolean(data.migrationRequired));
        setError(data.error || "No se pudo sincronizar.");
        return;
      }
      setNotice(data.message || "Sincronización completada.");
      await fetchClientes();
    } catch {
      setError("Error de conexión al sincronizar clientes.");
    } finally {
      setSyncing(false);
    }
  }

  function openNewClientModal() {
    setEditingClient(null);
    setNombre("");
    setTelefono("");
    setInstagram("");
    setEtapa("Prospecto");
    setEstiloFavorito("");
    setAlergiasNotas("");
    setProximoSeguimiento("");
    setNotaSeguimiento("");
    setFormOpen(true);
  }

  function openEditClientModal(c: ClienteCRM) {
    setEditingClient(c);
    setNombre(c.nombre);
    setTelefono(c.telefono ?? "");
    setInstagram(c.instagram ?? "");
    setEtapa(c.etapa);
    setEstiloFavorito(c.estilo_favorito ?? "");
    setAlergiasNotas(c.alergias_notas ?? "");
    setProximoSeguimiento(c.proximo_seguimiento ?? "");
    setNotaSeguimiento(c.nota_seguimiento ?? "");
    setFormOpen(true);
  }

  async function handleSaveClient(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingClient(true);
    setError(null);

    try {
      const url = editingClient
        ? `/api/admin/clientes/${editingClient.id}`
        : "/api/admin/clientes";
      const method = editingClient ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          telefono,
          instagram,
          etapa,
          estilo_favorito: estiloFavorito,
          alergias_notas: alergiasNotas,
          proximo_seguimiento: proximoSeguimiento || null,
          nota_seguimiento: notaSeguimiento,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No se pudo guardar el cliente.");
        return;
      }

      setFormOpen(false);
      await fetchClientes();
    } catch {
      setError("Error de red al guardar el cliente.");
    } finally {
      setSavingClient(false);
    }
  }

  async function handleDeleteClient(c: ClienteCRM) {
    if (
      !window.confirm(
        `¿Eliminar la ficha de ${c.nombre} del CRM? Sus reservaciones históricas se conservarán.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/clientes/${c.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "No se pudo eliminar el cliente.");
        return;
      }
      await fetchClientes();
    } catch {
      setError("Error de conexión al eliminar cliente.");
    }
  }

  async function openLogDrawer(c: ClienteCRM) {
    setLogClient(c);
    setNewLogResumen("");
    setNewLogTipo("WhatsApp");
    setLoadingLogs(true);
    try {
      const res = await fetch(`/api/admin/clientes/${c.id}/interacciones`, {
        cache: "no-store",
      });
      const data = (await res.json()) as { interacciones?: InteraccionCRM[] };
      setInteracciones(data.interacciones ?? []);
    } catch {
      setInteracciones([]);
    } finally {
      setLoadingLogs(false);
    }
  }

  async function handleAddInteraccion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!logClient || !newLogResumen.trim()) return;
    setSavingLog(true);
    try {
      const res = await fetch(
        `/api/admin/clientes/${logClient.id}/interacciones`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tipo: newLogTipo,
            resumen: newLogResumen.trim(),
          }),
        }
      );
      if (res.ok) {
        setNewLogResumen("");
        const refreshed = await fetch(
          `/api/admin/clientes/${logClient.id}/interacciones`,
          { cache: "no-store" }
        );
        const data = (await refreshed.json()) as {
          interacciones?: InteraccionCRM[];
        };
        setInteracciones(data.interacciones ?? []);
      }
    } finally {
      setSavingLog(false);
    }
  }

  async function handleQuickStageChange(c: ClienteCRM, nextEtapa: EtapaCRM) {
    await fetch(`/api/admin/clientes/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ etapa: nextEtapa }),
    });
    await fetchClientes();
  }

  if (migrationRequired) {
    return (
      <div className="luxury-card border-gold/45 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-1 h-6 w-6 shrink-0 text-gold" aria-hidden="true" />
          <div>
            <h2 className="font-serif text-xl font-semibold text-white">
              Activa las tablas del CRM en Supabase
            </h2>
            <p className="mt-2 text-sm text-slateink">
              Para comenzar a usar el CRM y los seguimientos de clientes, copia
              y ejecuta el archivo{" "}
              <code className="rounded bg-obsidian px-1.5 py-0.5 text-gold">
                supabase/erp-crm-schema.sql
              </code>{" "}
              en el <strong>SQL Editor</strong> de tu proyecto de Supabase. No
              afectará tus reservaciones actuales.
            </p>
            <button
              type="button"
              onClick={() => void fetchClientes()}
              className="btn-gold mt-5 px-5 py-2.5 text-xs uppercase tracking-wider"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Ya lo ejecuté, recargar CRM
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabecera CRM y acciones */}
      <section className="luxury-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
              CRM · Relación y Seguimiento de Clientes
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-semibold text-white">
              Embudo, Bitácora y Recordatorios
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSyncFromReservas()}
              disabled={syncing}
              className="btn-outline-gold px-3.5 py-2 text-xs uppercase tracking-wider"
            >
              {syncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Importar desde citas
            </button>

            <button
              type="button"
              onClick={openNewClientModal}
              className="btn-gold px-4 py-2 text-xs uppercase tracking-wider"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nuevo Cliente
            </button>
          </div>
        </div>
      </section>

      {/* KPIs del CRM */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="luxury-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-slateink">
              Clientes en CRM
            </span>
            <Users className="h-5 w-5 text-gold" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-white">
            {totalClientes}
          </p>
          <p className="mt-1 text-xs text-slateink">
            {conteoEtapas["VIP"] ?? 0} VIP · {conteoEtapas["Activo"] ?? 0} Activos
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSoloPendientes((prev) => !prev)}
          className={`luxury-card p-5 text-left transition-colors ${
            soloPendientes
              ? "border-amber-400 bg-amber-500/10"
              : seguimientosPendientes > 0
                ? "border-amber-400/50 hover:border-amber-400"
                : "hover:border-gold/40"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-slateink">
              Seguimientos Hoy / Vencidos
            </span>
            <Bell
              className={`h-5 w-5 ${
                seguimientosPendientes > 0 ? "text-amber-300" : "text-slateink"
              }`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`mt-2 font-serif text-3xl font-bold ${
              seguimientosPendientes > 0 ? "text-amber-300" : "text-white"
            }`}
          >
            {seguimientosPendientes}
          </p>
          <p className="mt-1 text-xs text-slateink">
            {soloPendientes
              ? "Mostrando solo pendientes (clic para ver todos)"
              : "Clic para filtrar seguimientos urgentes"}
          </p>
        </button>

        <div className="luxury-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-slateink">
              Embudo Activo
            </span>
            <CalendarClock className="h-5 w-5 text-sky-300" aria-hidden="true" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-white/10 bg-obsidian px-2.5 py-1 text-slate-200">
              {conteoEtapas["Prospecto"] ?? 0} Prospectos
            </span>
            <span className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-amber-300">
              {conteoEtapas["Cotizado"] ?? 0} Cotizados
            </span>
            <span className="rounded-lg border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 text-sky-300">
              {conteoEtapas["Agendado"] ?? 0} Agendados
            </span>
          </div>
        </div>
      </section>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Filtros y lista de clientes */}
      <section className="luxury-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Buscar cliente, teléfono, @instagram..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-obsidian py-2 pl-10 pr-3 text-xs text-white placeholder:text-slateink focus:border-gold/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {["Todas", ...ETAPAS_CRM].map((et) => (
              <button
                key={et}
                type="button"
                onClick={() => setEtapaFilter(et)}
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  etapaFilter === et
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-white/10 bg-obsidian text-slateink hover:border-gold/30 hover:text-ivory"
                }`}
              >
                {et}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-14 text-xs text-slateink">
            <RefreshCw className="h-6 w-6 animate-spin text-gold" aria-hidden="true" />
            <span>Cargando clientes...</span>
          </div>
        ) : clientes.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <Users className="h-10 w-10 text-gold/40" aria-hidden="true" />
            <h3 className="mt-3 font-serif text-base font-semibold text-white">
              Aún no hay clientes en esta vista
            </h3>
            <p className="mt-1 max-w-md text-xs text-slateink">
              Usa <strong>Importar desde citas</strong> para traer
              automáticamente a todos los clientes que ya solicitaron reserva o
              crea una ficha manual.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => void handleSyncFromReservas()}
                className="btn-outline-gold px-4 py-2 text-xs uppercase tracking-wider"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Importar desde citas
              </button>
              <button
                type="button"
                onClick={openNewClientModal}
                className="btn-gold px-4 py-2 text-xs uppercase tracking-wider"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Agregar cliente
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
            {clientes.map((c) => {
              const isOverdue = Boolean(
                c.proximo_seguimiento && c.proximo_seguimiento < today
              );
              const isToday = Boolean(
                c.proximo_seguimiento && c.proximo_seguimiento === today
              );

              return (
                <article
                  key={c.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-obsidian/90 p-5 transition-colors hover:border-gold/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-base font-semibold text-white">
                            {c.nombre}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${ETAPA_STYLES[c.etapa]}`}
                          >
                            {c.etapa}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slateink">
                          {c.telefono && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3 text-gold" aria-hidden="true" />
                              {c.telefono}
                            </span>
                          )}
                          {c.instagram && (
                            <span className="inline-flex items-center gap-1">
                              <Instagram className="h-3 w-3 text-gold" aria-hidden="true" />
                              {c.instagram.startsWith("@")
                                ? c.instagram
                                : `@${c.instagram}`}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="block text-[10px] uppercase tracking-wider text-slateink">
                          Histórico
                        </span>
                        <span className="font-serif text-sm font-bold text-gold">
                          {formatMXN(c.total_gastado ?? 0)}
                        </span>
                        <span className="block text-[10px] text-slateink">
                          {c.total_citas ?? 0} cita(s)
                        </span>
                      </div>
                    </div>

                    {/* Detalles clave */}
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                      {c.estilo_favorito && (
                        <span className="rounded-lg border border-gold/25 bg-gold/5 px-2 py-0.5 text-gold-muted">
                          Estilo: {c.estilo_favorito}
                        </span>
                      )}
                      {c.alergias_notas && (
                        <span className="rounded-lg border border-red-400/35 bg-red-500/10 px-2 py-0.5 text-red-200">
                          Nota/Alergia: {c.alergias_notas}
                        </span>
                      )}
                    </div>

                    {/* Próximo seguimiento */}
                    {(c.proximo_seguimiento || c.nota_seguimiento) && (
                      <div
                        className={`mt-3 rounded-xl border p-3 text-xs ${
                          isOverdue
                            ? "border-red-500/45 bg-red-950/30 text-red-200"
                            : isToday
                              ? "border-amber-400/45 bg-amber-950/30 text-amber-200"
                              : "border-white/10 bg-charcoal text-ivory"
                        }`}
                      >
                        {c.proximo_seguimiento && (
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider">
                            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {isOverdue
                                ? `Seguimiento vencido · ${formatFechaES(c.proximo_seguimiento)}`
                                : isToday
                                  ? "Seguimiento programado para HOY"
                                  : `Próximo seguimiento · ${formatFechaES(c.proximo_seguimiento)}`}
                            </span>
                          </div>
                        )}
                        {c.nota_seguimiento && (
                          <p className="leading-relaxed opacity-90">
                            {c.nota_seguimiento}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Plantillas rápidas de WhatsApp */}
                    {c.telefono && (
                      <div className="mt-3">
                        <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slateink">
                          Seguimiento rápido por WhatsApp:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {PLANTILLAS.map((tpl) => {
                            const url = buildCrmFollowUpWhatsAppUrl(
                              c.telefono,
                              c.nombre,
                              tpl.id,
                              {
                                estilo: c.estilo_favorito,
                                nota: c.nota_seguimiento,
                              }
                            );
                            if (!url) return null;
                            return (
                              <a
                                key={tpl.id}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
                              >
                                <MessageCircle
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                {tpl.label}
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Barra inferior de acciones */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <select
                      aria-label={`Cambiar etapa de ${c.nombre}`}
                      value={c.etapa}
                      onChange={(e) =>
                        void handleQuickStageChange(
                          c,
                          e.target.value as EtapaCRM
                        )
                      }
                      className="rounded-lg border border-white/10 bg-charcoal px-2.5 py-1.5 text-[11px] text-ivory focus:border-gold focus:outline-none"
                    >
                      {ETAPAS_CRM.map((et) => (
                        <option key={et} value={et} className="bg-obsidian">
                          Etapa: {et}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void openLogDrawer(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1.5 text-[11px] font-medium text-gold hover:bg-gold/20"
                      >
                        <History className="h-3.5 w-3.5" aria-hidden="true" />
                        Bitácora
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditClientModal(c)}
                        aria-label={`Editar ${c.nombre}`}
                        className="rounded-lg border border-white/10 bg-charcoal p-1.5 text-ivory hover:border-gold/40 hover:text-gold"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteClient(c)}
                        aria-label={`Eliminar ${c.nombre}`}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Crear / Editar Cliente */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-gold/35 bg-charcoal p-6 shadow-gold sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-serif text-lg font-semibold text-white">
                {editingClient ? `Editar Cliente · ${editingClient.nombre}` : "Nuevo Cliente CRM"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-white/10 p-1.5 text-slateink hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Nombre del cliente"
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="783 123 4567"
                    className="luxury-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                    Instagram / Red social
                  </label>
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@usuario"
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                    Etapa del embudo
                  </label>
                  <select
                    value={etapa}
                    onChange={(e) => setEtapa(e.target.value as EtapaCRM)}
                    className="luxury-input"
                  >
                    {ETAPAS_CRM.map((et) => (
                      <option key={et} value={et} className="bg-obsidian">
                        {et}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                    Estilo favorito
                  </label>
                  <input
                    type="text"
                    value={estiloFavorito}
                    onChange={(e) => setEstiloFavorito(e.target.value)}
                    placeholder="Blackwork, Fine Line, Realismo..."
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-gold">
                    Próximo seguimiento
                  </label>
                  <input
                    type="date"
                    value={proximoSeguimiento}
                    onChange={(e) => setProximoSeguimiento(e.target.value)}
                    className="luxury-input border-gold/35"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Alergias / Notas de piel
                </label>
                <input
                  type="text"
                  value={alergiasNotas}
                  onChange={(e) => setAlergiasNotas(e.target.value)}
                  placeholder="Ej. Piel sensible, alergia a látex, ninguna"
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Nota de seguimiento / Próximo paso
                </label>
                <textarea
                  rows={3}
                  value={notaSeguimiento}
                  onChange={(e) => setNotaSeguimiento(e.target.value)}
                  placeholder="Ej. Enviar boceto el viernes, confirmar anticipo de $500, revisar curación a los 10 días..."
                  className="luxury-input resize-y"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs uppercase tracking-wider text-ivory"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingClient}
                  className="btn-gold px-5 py-2 text-xs uppercase tracking-wider"
                >
                  {savingClient ? "Guardando..." : "Guardar Cliente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Bitácora de Seguimiento */}
      {logClient && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-gold/35 bg-charcoal p-6 shadow-gold sm:rounded-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  Bitácora de Seguimiento
                </p>
                <h3 className="font-serif text-lg font-semibold text-white">
                  {logClient.nombre}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLogClient(null)}
                className="rounded-lg border border-white/10 p-1.5 text-slateink hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddInteraccion} className="mt-4 space-y-3">
              <div className="flex gap-2">
                <select
                  value={newLogTipo}
                  onChange={(e) =>
                    setNewLogTipo(e.target.value as TipoInteraccion)
                  }
                  className="rounded-xl border border-white/10 bg-obsidian px-3 py-2 text-xs text-white focus:border-gold focus:outline-none"
                >
                  {TIPOS_INTERACCION.map((t) => (
                    <option key={t} value={t} className="bg-obsidian">
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={newLogResumen}
                  onChange={(e) => setNewLogResumen(e.target.value)}
                  placeholder="Ej. Se envió cotización de manga y aprobó boceto..."
                  className="luxury-input flex-1 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={savingLog}
                  aria-label="Registrar interacción"
                  className="btn-gold px-3.5 py-2"
                >
                  {savingLog ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>

            <div className="mt-5 space-y-2.5">
              {loadingLogs ? (
                <p className="py-6 text-center text-xs text-slateink">
                  Cargando historial...
                </p>
              ) : interacciones.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-obsidian py-6 text-center text-xs text-slateink">
                  Sin interacciones registradas todavía. Agrega tu primera nota
                  arriba.
                </p>
              ) : (
                interacciones.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-white/10 bg-obsidian p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-gold">{log.tipo}</span>
                      <span className="text-slateink">
                        {new Date(log.created_at).toLocaleString("es-MX", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ivory">
                      {log.resumen}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
