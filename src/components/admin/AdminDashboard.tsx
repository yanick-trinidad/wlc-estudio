"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  LogOut,
  Calendar,
  DollarSign,
  CheckCircle2,
  ClipboardList,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  MessageCircle,
  ExternalLink,
  AlertCircle,
  History,
  Users,
  BarChart3,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { StatusBadge } from "./StatusBadge";
import { ReservationModal, type ModalMode } from "./ReservationModal";
import { CrmModule } from "./CrmModule";
import { ErpModule } from "./ErpModule";
import {
  ESTADOS_RESERVACION,
  type Reservacion,
  type ResumenMetricasDia,
} from "@/types/reservacion";
import type { Tatuador } from "@/types/erp-crm";
import {
  formatFechaES,
  formatHora12h,
  formatMXN,
  getTodayDateString,
} from "@/lib/format";
import { buildClientWhatsAppUrl } from "@/lib/whatsapp";

interface AdminDashboardProps {
  adminUser: string;
}

function getOffsetDateString(daysOffset: number): string {
  const base = getTodayDateString();
  const [y, m, d] = base.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysOffset));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

const INITIAL_METRICS: ResumenMetricasDia = {
  totalVentasMxn: 0,
  totalRealizados: 0,
  totalCitas: 0,
  pendientes: 0,
  confirmadas: 0,
  canceladas: 0,
};

export function AdminDashboard({ adminUser }: AdminDashboardProps) {
  const router = useRouter();
  const today = getTodayDateString();
  const yesterday = getOffsetDateString(-1);

  const [activeTab, setActiveTab] = useState<"citas" | "crm" | "erp">("citas");
  const [crmPendingCount, setCrmPendingCount] = useState<number>(0);
  const [tatuadores, setTatuadores] = useState<Tatuador[]>([]);

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [estadoFilter, setEstadoFilter] = useState<string>("Todos");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [reservaciones, setReservaciones] = useState<Reservacion[]>([]);
  const [metricas, setMetricas] = useState<ResumenMetricasDia>(INITIAL_METRICS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Estado del Modal (Walk-in / Editar / Marcar como realizado)
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [activeReservacion, setActiveReservacion] =
    useState<Reservacion | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("fecha", selectedDate);
      if (estadoFilter !== "Todos") params.set("estado", estadoFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const res = await fetch(`/api/admin/reservaciones?${params.toString()}`, {
        cache: "no-store",
      });

      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const payload = (await res.json()) as {
        reservaciones?: Reservacion[];
        metricas?: ResumenMetricasDia;
        error?: string;
      };

      if (!res.ok) {
        setError(payload.error || "Error al cargar los datos del panel.");
        return;
      }

      setReservaciones(payload.reservaciones ?? []);
      setMetricas(payload.metricas ?? INITIAL_METRICS);
    } catch {
      setError("Error de conexión al consultar Supabase.");
    } finally {
      setLoading(false);
    }
  }, [selectedDate, estadoFilter, searchQuery, router]);

  const loadTatuadores = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/tatuadores", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { tatuadores?: Tatuador[] };
        setTatuadores(data.tatuadores ?? []);
      }
    } catch {
      // Silencioso si aún no se ejecuta la migración ERP
    }
  }, []);

  useEffect(() => {
    void loadTatuadores();
  }, [loadTatuadores]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchDashboard();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchDashboard]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  function openCreateModal() {
    setActiveReservacion(null);
    setModalMode("create");
    setModalOpen(true);
  }

  function openEditModal(item: Reservacion) {
    setActiveReservacion(item);
    setModalMode("edit");
    setModalOpen(true);
  }

  function openCompleteModal(item: Reservacion) {
    setActiveReservacion(item);
    setModalMode("complete");
    setModalOpen(true);
  }

  async function handleDelete(item: Reservacion) {
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar el registro ${item.codigo_cita} de ${item.cliente}? Esta acción no se puede deshacer.`
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    try {
      const res = await fetch(`/api/admin/reservaciones/${item.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "No se pudo eliminar el registro.");
        return;
      }
      await fetchDashboard();
    } catch {
      setError("Error de red al eliminar el registro.");
    } finally {
      setDeletingId(null);
    }
  }

  const periodoLabel =
    selectedDate === "all"
      ? "Historial completo"
      : selectedDate === today
        ? `Hoy · ${formatFechaES(today)}`
        : formatFechaES(selectedDate);

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      {/* Barra superior administrativa */}
      <header className="sticky top-0 z-30 border-b border-gold/20 bg-obsidian/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" priority />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-base font-semibold tracking-[0.16em] text-white sm:text-lg">
                  WLC <span className="text-gold">ESTUDIO</span>
                </h1>
                <span className="hidden rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-gold sm:inline-block">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-slateink">
                Sesión activa: <span className="text-ivory">{adminUser}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-slateink transition-colors hover:border-gold/40 hover:text-gold"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sitio público</span>
            </Link>

            <button
              type="button"
              onClick={openCreateModal}
              className="btn-gold px-3.5 py-2 text-xs uppercase tracking-wider sm:px-4"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Nueva Venta / Cita</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Navegación principal: Citas / CRM / ERP */}
        <nav
          aria-label="Módulos del panel de administración"
          className="grid grid-cols-3 gap-2 rounded-2xl border border-gold/25 bg-charcoal p-1.5"
        >
          <button
            type="button"
            onClick={() => setActiveTab("citas")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "citas"
                ? "bg-gold-gradient text-obsidian shadow-gold-sm"
                : "text-slateink hover:bg-obsidian hover:text-white"
            }`}
          >
            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Citas y Corte</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("crm")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "crm"
                ? "bg-gold-gradient text-obsidian shadow-gold-sm"
                : "text-slateink hover:bg-obsidian hover:text-white"
            }`}
          >
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">CRM Clientes</span>
            {crmPendingCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  activeTab === "crm"
                    ? "bg-obsidian text-gold"
                    : "bg-amber-400/20 text-amber-300"
                }`}
              >
                {crmPendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("erp")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "erp"
                ? "bg-gold-gradient text-obsidian shadow-gold-sm"
                : "text-slateink hover:bg-obsidian hover:text-white"
            }`}
          >
            <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">ERP Estudio</span>
          </button>
        </nav>

        {activeTab === "crm" && (
          <CrmModule onPendingCountChange={setCrmPendingCount} />
        )}

        {activeTab === "erp" && (
          <ErpModule onTatuadoresUpdated={() => void loadTatuadores()} />
        )}

        {activeTab === "citas" && (
          <>
        {/* Selector de Fecha / Corte de Caja */}
        <section className="luxury-card p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                Corte de Caja y Control Diario
              </p>
              <h2 className="mt-0.5 font-serif text-xl font-semibold text-white">
                {periodoLabel}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex items-center">
                <Calendar
                  className="pointer-events-none absolute left-3 h-4 w-4 text-gold"
                  aria-hidden="true"
                />
                <input
                  type="date"
                  aria-label="Seleccionar fecha para corte de caja"
                  value={selectedDate === "all" ? today : selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value || today)}
                  className="rounded-xl border border-gold/35 bg-obsidian py-2 pl-9 pr-3 text-xs font-medium text-white focus:border-gold focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setSelectedDate(today)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  selectedDate === today
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-white/10 bg-obsidian text-slateink hover:border-gold/40 hover:text-white"
                }`}
              >
                Hoy
              </button>

              <button
                type="button"
                onClick={() => setSelectedDate(yesterday)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  selectedDate === yesterday
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-white/10 bg-obsidian text-slateink hover:border-gold/40 hover:text-white"
                }`}
              >
                Ayer
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedDate((prev) => (prev === "all" ? today : "all"))
                }
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  selectedDate === "all"
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-white/10 bg-obsidian text-slateink hover:border-gold/40 hover:text-white"
                }`}
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Todos los días
              </button>

              <button
                type="button"
                onClick={() => void fetchDashboard()}
                aria-label="Actualizar datos"
                className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-obsidian p-2 text-slateink transition-colors hover:border-gold/40 hover:text-gold"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin text-gold" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </section>

        {/* Tarjetas de Métricas */}
        <section
          aria-label="Resumen de métricas"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {/* Total de Ventas del Día */}
          <div className="luxury-card border-gold/40 p-5 shadow-gold-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-slateink">
                {selectedDate === "all"
                  ? "Ventas Totales (MXN)"
                  : "Ventas del Día (MXN)"}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/40 bg-gold/15 text-gold">
                <DollarSign className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold tracking-wide text-gold">
              {formatMXN(metricas.totalVentasMxn)}
            </p>
            <p className="mt-1 text-xs text-slateink">
              Suma de trabajos en estado <strong className="text-emerald-300">Realizado</strong>
            </p>
          </div>

          {/* Trabajos Realizados */}
          <div className="luxury-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-slateink">
                Trabajos Realizados
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-white">
              {metricas.totalRealizados}
            </p>
            <p className="mt-1 text-xs text-slateink">
              Sesiones completadas en la fecha seleccionada
            </p>
          </div>

          {/* Total de Citas */}
          <div className="luxury-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-slateink">
                Total de Citas
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-obsidian text-ivory">
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-white">
              {metricas.totalCitas}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2 text-[11px]">
              <span className="text-amber-300">
                {metricas.pendientes} Pend.
              </span>
              <span className="text-slateink">·</span>
              <span className="text-sky-300">
                {metricas.confirmadas} Conf.
              </span>
              <span className="text-slateink">·</span>
              <span className="text-red-300">
                {metricas.canceladas} Canc.
              </span>
            </div>
          </div>
        </section>

        {/* Filtros de tabla y buscador */}
        <section className="luxury-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder="Buscar folio, cliente o tatuaje..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-obsidian py-2 pl-10 pr-3 text-xs text-white placeholder:text-slateink focus:border-gold/60 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {["Todos", ...ESTADOS_RESERVACION].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setEstadoFilter(st)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    estadoFilter === st
                      ? "border-gold bg-gold/15 text-gold"
                      : "border-white/10 bg-obsidian text-slateink hover:border-gold/30 hover:text-ivory"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="m-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-xs text-slateink">
              <RefreshCw
                className="h-6 w-6 animate-spin text-gold"
                aria-hidden="true"
              />
              <span>Cargando reservaciones...</span>
            </div>
          ) : reservaciones.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <ClipboardList
                className="h-10 w-10 text-gold/40"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-serif text-base font-semibold text-white">
                Sin registros para esta selección
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slateink">
                No hay citas ni trabajos registrados en{" "}
                <strong className="text-ivory">{periodoLabel}</strong> con el
                filtro actual.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="btn-outline-gold mt-5 px-4 py-2 text-xs uppercase tracking-wider"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Registrar venta o cita
              </button>
            </div>
          ) : (
            <>
              {/* Tabla Desktop (columnas exactas solicitadas) */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-gold/20 bg-obsidian/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-muted">
                      <th className="px-4 py-3.5">ID</th>
                      <th className="px-4 py-3.5">Fecha</th>
                      <th className="px-4 py-3.5">Hora</th>
                      <th className="px-4 py-3.5">Cliente</th>
                      <th className="px-4 py-3.5">Trabajo realizado</th>
                      <th className="px-4 py-3.5 text-right">
                        Cantidad / Precio ($ MXN)
                      </th>
                      <th className="px-4 py-3.5">Estado</th>
                      <th className="px-4 py-3.5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {reservaciones.map((item) => {
                      const waClientUrl = buildClientWhatsAppUrl(item);

                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-obsidian/60"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 font-serif text-xs font-bold tracking-wider text-gold">
                            {item.codigo_cita}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ivory">
                            {formatFechaES(item.fecha)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slateink">
                            {formatHora12h(item.hora)}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-medium text-white">
                              {item.cliente}
                            </div>
                            {item.telefono && (
                              <div className="text-[11px] text-slateink">
                                {item.telefono}
                              </div>
                            )}
                          </td>
                          <td className="max-w-xs px-4 py-3.5 text-xs leading-relaxed text-ivory/90">
                            <p className="line-clamp-2">
                              {item.trabajo_realizado}
                            </p>
                            {item.tatuador_nombre && (
                              <span className="mt-1 inline-block rounded border border-gold/25 bg-gold/5 px-1.5 py-0.5 text-[10px] text-gold-muted">
                                Tatuador: {item.tatuador_nombre}
                                {item.porcentaje_comision
                                  ? ` (${item.porcentaje_comision}%)`
                                  : ""}
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-white">
                            {formatMXN(item.cantidad)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <StatusBadge estado={item.estado} />
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <div className="flex items-center justify-end gap-1.5">
                              {item.estado !== "Realizado" && (
                                <button
                                  type="button"
                                  onClick={() => openCompleteModal(item)}
                                  title="Marcar como realizado y cobrar"
                                  aria-label={`Marcar ${item.codigo_cita} como realizado`}
                                  className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-1.5 text-emerald-300 transition-colors hover:bg-emerald-500/25"
                                >
                                  <CheckCircle2
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                title="Editar registro"
                                aria-label={`Editar ${item.codigo_cita}`}
                                className="rounded-lg border border-gold/30 bg-gold/10 p-1.5 text-gold transition-colors hover:bg-gold/25"
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>

                              {waClientUrl ? (
                                <a
                                  href={waClientUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={`Enviar WhatsApp a ${item.cliente}`}
                                  aria-label={`Enviar WhatsApp a ${item.cliente}`}
                                  className="rounded-lg border border-emerald-400/30 bg-obsidian p-1.5 text-emerald-400 transition-colors hover:border-emerald-400 hover:bg-emerald-500/15"
                                >
                                  <MessageCircle
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </a>
                              ) : (
                                <span
                                  title="Sin teléfono registrado"
                                  className="cursor-not-allowed rounded-lg border border-white/5 bg-obsidian p-1.5 text-slateink/35"
                                >
                                  <MessageCircle
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={() => void handleDelete(item)}
                                disabled={deletingId === item.id}
                                title="Eliminar registro"
                                aria-label={`Eliminar ${item.codigo_cita}`}
                                className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 transition-colors hover:bg-red-500/25 disabled:opacity-50"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Vista Tarjetas Móvil / Tablet */}
              <div className="divide-y divide-white/10 lg:hidden">
                {reservaciones.map((item) => {
                  const waClientUrl = buildClientWhatsAppUrl(item);

                  return (
                    <article key={item.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-xs font-bold tracking-wider text-gold">
                              {item.codigo_cita}
                            </span>
                            <StatusBadge estado={item.estado} />
                          </div>
                          <h3 className="mt-1 text-base font-semibold text-white">
                            {item.cliente}
                          </h3>
                          {item.telefono && (
                            <p className="text-xs text-slateink">
                              {item.telefono}
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <span className="block text-[10px] uppercase tracking-wider text-slateink">
                            Monto
                          </span>
                          <span className="font-serif text-base font-bold text-gold">
                            {formatMXN(item.cantidad)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs text-slateink">
                        <span>{formatFechaES(item.fecha)}</span>
                        <span>·</span>
                        <span>{formatHora12h(item.hora)}</span>
                      </div>

                      <p className="rounded-xl border border-white/10 bg-obsidian p-3 text-xs leading-relaxed text-ivory">
                        {item.trabajo_realizado}
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {item.estado !== "Realizado" && (
                          <button
                            type="button"
                            onClick={() => openCompleteModal(item)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300"
                          >
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Realizado
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gold/35 bg-gold/10 px-3 py-2 text-xs font-semibold text-gold"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Editar
                        </button>

                        {waClientUrl && (
                          <a
                            href={waClientUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-obsidian px-3 py-2 text-xs font-medium text-emerald-400"
                          >
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            WhatsApp
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          disabled={deletingId === item.id}
                          aria-label={`Eliminar ${item.codigo_cita}`}
                          className="inline-flex items-center justify-center rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-300 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
          </>
        )}
      </main>

      <ReservationModal
        open={modalOpen}
        mode={modalMode}
        defaultDate={selectedDate}
        reservacion={activeReservacion}
        tatuadores={tatuadores}
        onClose={() => setModalOpen(false)}
        onSaved={() => void fetchDashboard()}
      />
    </div>
  );
}
