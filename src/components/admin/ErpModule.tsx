"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  Users,
  Receipt,
  Package,
  Plus,
  Minus,
  Trash2,
  RefreshCw,
  AlertTriangle,
  AlertCircle,
  Sparkles,
  Pencil,
  X,
} from "lucide-react";
import {
  CATEGORIAS_GASTO,
  CATEGORIAS_INVENTARIO,
  METODOS_PAGO,
  type CategoriaGasto,
  type CategoriaInventario,
  type GastoERP,
  type InsumoInventario,
  type MetodoPago,
  type ResumenERP,
  type Tatuador,
} from "@/types/erp-crm";
import { formatFechaES, formatMXN, getTodayDateString } from "@/lib/format";

type PeriodoERP = "hoy" | "semana" | "mes" | "todo";
type ErpSubTab = "resumen" | "tatuadores" | "gastos" | "inventario";

interface ErpModuleProps {
  onTatuadoresUpdated?: () => void;
}

export function ErpModule({ onTatuadoresUpdated }: ErpModuleProps) {
  const today = getTodayDateString();
  const [periodo, setPeriodo] = useState<PeriodoERP>("mes");
  const [subTab, setSubTab] = useState<ErpSubTab>("resumen");

  const [resumen, setResumen] = useState<ResumenERP | null>(null);
  const [tatuadores, setTatuadores] = useState<Tatuador[]>([]);
  const [gastos, setGastos] = useState<GastoERP[]>([]);
  const [inventario, setInventario] = useState<InsumoInventario[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [migrationRequired, setMigrationRequired] = useState(false);

  // Formulario Tatuador
  const [editingTat, setEditingTat] = useState<Tatuador | null>(null);
  const [tatNombre, setTatNombre] = useState("");
  const [tatEsp, setTatEsp] = useState("");
  const [tatTel, setTatTel] = useState("");
  const [tatPct, setTatPct] = useState("50");
  const [savingTat, setSavingTat] = useState(false);

  // Formulario Gasto
  const [gastoFecha, setGastoFecha] = useState(today);
  const [gastoCat, setGastoCat] = useState<CategoriaGasto>("Tintas y Agujas");
  const [gastoConcepto, setGastoConcepto] = useState("");
  const [gastoMonto, setGastoMonto] = useState("");
  const [gastoMetodo, setGastoMetodo] = useState<MetodoPago>("Efectivo");
  const [savingGasto, setSavingGasto] = useState(false);

  // Formulario Insumo
  const [insNombre, setInsNombre] = useState("");
  const [insCat, setInsCat] = useState<CategoriaInventario>("Tintas");
  const [insStock, setInsStock] = useState("10");
  const [insMin, setInsMin] = useState("3");
  const [insUnidad, setInsUnidad] = useState("pzas");
  const [insCosto, setInsCosto] = useState("0");
  const [insProv, setInsProv] = useState("");
  const [savingIns, setSavingIns] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    setMigrationRequired(false);

    try {
      const [resRes, tatRes, invRes] = await Promise.all([
        fetch(`/api/admin/erp/resumen?periodo=${periodo}`, { cache: "no-store" }),
        fetch("/api/admin/tatuadores", { cache: "no-store" }),
        fetch("/api/admin/inventario", { cache: "no-store" }),
      ]);

      const resData = (await resRes.json()) as {
        resumen?: ResumenERP;
        error?: string;
        migrationRequired?: boolean;
      };

      if (!resRes.ok) {
        setMigrationRequired(Boolean(resData.migrationRequired));
        setError(resData.error || "Error al consultar el ERP.");
        return;
      }

      const tatData = (await tatRes.json()) as { tatuadores?: Tatuador[] };
      const invData = (await invRes.json()) as {
        inventario?: InsumoInventario[];
      };

      const activeResumen = resData.resumen ?? null;
      setResumen(activeResumen);
      setTatuadores(tatData.tatuadores ?? []);
      setInventario(invData.inventario ?? []);

      // Cargar gastos del mismo rango
      const gParams = new URLSearchParams();
      if (activeResumen?.desde) gParams.set("desde", activeResumen.desde);
      if (activeResumen?.hasta) gParams.set("hasta", activeResumen.hasta);
      const gastosRes = await fetch(
        `/api/admin/gastos?${gParams.toString()}`,
        { cache: "no-store" }
      );
      const gastosData = (await gastosRes.json()) as { gastos?: GastoERP[] };
      setGastos(gastosData.gastos ?? []);
    } catch {
      setError("Error de conexión al cargar el ERP.");
    } finally {
      setLoading(false);
    }
  }, [periodo]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function startEditTatuador(t: Tatuador) {
    setEditingTat(t);
    setTatNombre(t.nombre);
    setTatEsp(t.especialidad ?? "");
    setTatTel(t.telefono ?? "");
    setTatPct(String(t.porcentaje_comision));
  }

  function resetTatuadorForm() {
    setEditingTat(null);
    setTatNombre("");
    setTatEsp("");
    setTatTel("");
    setTatPct("50");
  }

  async function handleSaveTatuador(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingTat(true);
    setError(null);
    try {
      const url = editingTat
        ? `/api/admin/tatuadores/${editingTat.id}`
        : "/api/admin/tatuadores";
      const method = editingTat ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: tatNombre,
          especialidad: tatEsp,
          telefono: tatTel,
          porcentaje_comision: Number(tatPct),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No se pudo guardar el tatuador.");
        return;
      }
      resetTatuadorForm();
      await loadAll();
      onTatuadoresUpdated?.();
    } finally {
      setSavingTat(false);
    }
  }

  async function handleDeleteTatuador(t: Tatuador) {
    if (!window.confirm(`¿Eliminar al tatuador ${t.nombre}?`)) return;
    await fetch(`/api/admin/tatuadores/${t.id}`, { method: "DELETE" });
    await loadAll();
    onTatuadoresUpdated?.();
  }

  async function handleAddGasto(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingGasto(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/gastos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: gastoFecha,
          categoria: gastoCat,
          concepto: gastoConcepto,
          monto: Number(gastoMonto),
          metodo_pago: gastoMetodo,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No se pudo registrar el gasto.");
        return;
      }
      setGastoConcepto("");
      setGastoMonto("");
      await loadAll();
    } finally {
      setSavingGasto(false);
    }
  }

  async function handleDeleteGasto(id: string) {
    if (!window.confirm("¿Eliminar este gasto?")) return;
    await fetch(`/api/admin/gastos/${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function handleAddInsumo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingIns(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/inventario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: insNombre,
          categoria: insCat,
          stock_actual: Number(insStock),
          stock_minimo: Number(insMin),
          unidad: insUnidad,
          costo_unitario: Number(insCosto),
          proveedor: insProv,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "No se pudo agregar el insumo.");
        return;
      }
      setInsNombre("");
      setInsStock("10");
      setInsMin("3");
      setInsCosto("0");
      setInsProv("");
      await loadAll();
    } finally {
      setSavingIns(false);
    }
  }

  async function handleAdjustStock(item: InsumoInventario, delta: number) {
    const nextStock = Math.max(0, item.stock_actual + delta);
    // Actualización optimista para fluidez en móvil
    setInventario((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, stock_actual: nextStock } : i
      )
    );
    await fetch(`/api/admin/inventario/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock_actual: nextStock }),
    });
    await loadAll();
  }

  async function handleDeleteInsumo(item: InsumoInventario) {
    if (!window.confirm(`¿Eliminar "${item.nombre}" del inventario?`)) return;
    await fetch(`/api/admin/inventario/${item.id}`, { method: "DELETE" });
    await loadAll();
  }

  if (migrationRequired) {
    return (
      <div className="luxury-card border-gold/45 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-1 h-6 w-6 shrink-0 text-gold" aria-hidden="true" />
          <div>
            <h2 className="font-serif text-xl font-semibold text-white">
              Activa las tablas del ERP en Supabase
            </h2>
            <p className="mt-2 text-sm text-slateink">
              Para usar el módulo de finanzas, tatuadores/comisiones, gastos e
              inventario, copia y ejecuta{" "}
              <code className="rounded bg-obsidian px-1.5 py-0.5 text-gold">
                supabase/erp-crm-schema.sql
              </code>{" "}
              en el <strong>SQL Editor</strong> de Supabase.
            </p>
            <button
              type="button"
              onClick={() => void loadAll()}
              className="btn-gold mt-5 px-5 py-2.5 text-xs uppercase tracking-wider"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Ya lo ejecuté, recargar ERP
            </button>
          </div>
        </div>
      </div>
    );
  }

  const utilidadPositiva = (resumen?.utilidadNeta ?? 0) >= 0;

  return (
    <div className="space-y-6">
      {/* Cabecera ERP + Selector de Período */}
      <section className="luxury-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
              ERP · Gestión Financiera, Comisiones e Inventario
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-semibold text-white">
              Control Operativo de WLC ESTUDIO
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "hoy", label: "Hoy" },
                { id: "semana", label: "7 días" },
                { id: "mes", label: "Mes actual" },
                { id: "todo", label: "Todo" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriodo(p.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  periodo === p.id
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-white/10 bg-obsidian text-slateink hover:border-gold/40 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => void loadAll()}
              aria-label="Actualizar ERP"
              className="rounded-xl border border-white/10 bg-obsidian p-2 text-slateink hover:border-gold/40 hover:text-gold"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin text-gold" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 KPIs Financieros */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="luxury-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-slateink">
              Ingresos Brutos
            </span>
            <DollarSign className="h-4 w-4 text-gold" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-white">
            {formatMXN(resumen?.ingresosBrutos ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slateink">
            {resumen?.trabajosRealizados ?? 0} trabajos · Ticket prom.{" "}
            {formatMXN(resumen?.ticketPromedio ?? 0)}
          </p>
        </div>

        <div className="luxury-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-slateink">
              Comisiones Tatuadores
            </span>
            <Percent className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-sky-300">
            {formatMXN(resumen?.totalComisiones ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slateink">
            Cálculo automático por tatuador
          </p>
        </div>

        <div className="luxury-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-slateink">
              Gastos Operativos
            </span>
            <TrendingDown className="h-4 w-4 text-red-300" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-red-300">
            {formatMXN(resumen?.gastosOperativos ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slateink">
            {gastos.length} registro(s) en el período
          </p>
        </div>

        <div className="luxury-card border-gold/45 p-5 shadow-gold-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
              Utilidad Neta Estudio
            </span>
            <TrendingUp
              className={`h-4 w-4 ${utilidadPositiva ? "text-emerald-400" : "text-red-400"}`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`mt-2 font-serif text-2xl font-bold ${
              utilidadPositiva ? "text-gold" : "text-red-300"
            }`}
          >
            {formatMXN(resumen?.utilidadNeta ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slateink">
            Margen neto:{" "}
            <strong className="text-ivory">
              {resumen?.margenPorcentaje ?? 0}%
            </strong>
          </p>
        </div>
      </section>

      {/* Sub-pestañas ERP */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "resumen", label: "Liquidación y Resumen", icon: TrendingUp },
            { id: "tatuadores", label: `Tatuadores (${tatuadores.length})`, icon: Users },
            { id: "gastos", label: `Gastos (${gastos.length})`, icon: Receipt },
            {
              id: "inventario",
              label: `Inventario${
                (resumen?.insumosBajoStock ?? 0) > 0
                  ? ` · ${resumen?.insumosBajoStock} bajo`
                  : ""
              }`,
              icon: Package,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-white/10 bg-charcoal text-slateink hover:border-gold/35 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: LIQUIDACIÓN POR TATUADOR Y DESGLOSE DE GASTOS */}
      {subTab === "resumen" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="luxury-card p-5 lg:col-span-8">
            <h3 className="font-serif text-base font-semibold text-white">
              Liquidación de Comisiones por Tatuador
            </h3>
            <p className="mt-1 text-xs text-slateink">
              Calculada automáticamente sobre trabajos en estado{" "}
              <strong className="text-emerald-300">Realizado</strong>.
            </p>

            {(resumen?.liquidacionTatuadores.length ?? 0) === 0 ? (
              <div className="mt-5 rounded-xl border border-white/10 bg-obsidian p-6 text-center text-xs text-slateink">
                Aún no hay tatuadores registrados. Crea tu equipo en la pestaña{" "}
                <button
                  type="button"
                  onClick={() => setSubTab("tatuadores")}
                  className="font-semibold text-gold underline"
                >
                  Tatuadores
                </button>{" "}
                y asígnalos al editar o finalizar cada cita.
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-gold/20 text-[10px] uppercase tracking-wider text-gold-muted">
                      <th className="py-2.5 pr-3">Tatuador</th>
                      <th className="px-2 py-2.5 text-center">Trabajos</th>
                      <th className="px-2 py-2.5 text-right">Bruto</th>
                      <th className="px-2 py-2.5 text-right">Pago Tatuador</th>
                      <th className="py-2.5 pl-2 text-right">Para Estudio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {resumen?.liquidacionTatuadores.map((row) => (
                      <tr key={row.tatuador_id}>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-white">{row.nombre}</p>
                          <p className="text-[11px] text-slateink">
                            Base {row.porcentaje_default}%
                            {row.especialidad ? ` · ${row.especialidad}` : ""}
                          </p>
                        </td>
                        <td className="px-2 py-3 text-center text-ivory">
                          {row.trabajos_realizados}
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-right text-ivory">
                          {formatMXN(row.ingresos_brutos)}
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-right font-semibold text-sky-300">
                          {formatMXN(row.comision_tatuador)}
                        </td>
                        <td className="whitespace-nowrap py-3 pl-2 text-right font-semibold text-gold">
                          {formatMXN(row.utilidad_estudio)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {(resumen?.sinTatuadorAsignado.trabajos ?? 0) > 0 && (
              <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/5 px-3.5 py-2.5 text-xs text-amber-200">
                Nota: Hay{" "}
                <strong>{resumen?.sinTatuadorAsignado.trabajos}</strong>{" "}
                trabajo(s) realizados (
                {formatMXN(resumen?.sinTatuadorAsignado.ingresos ?? 0)}) sin
                tatuador asignado (100 % contado para el estudio).
              </p>
            )}
          </div>

          <div className="luxury-card p-5 lg:col-span-4">
            <h3 className="font-serif text-base font-semibold text-white">
              Gastos por Categoría
            </h3>
            <p className="mt-1 text-xs text-slateink">
              Valor total de inventario:{" "}
              <strong className="text-gold">
                {formatMXN(resumen?.valorInventario ?? 0)}
              </strong>
            </p>

            {(resumen?.gastosPorCategoria.length ?? 0) === 0 ? (
              <p className="mt-5 rounded-xl border border-white/10 bg-obsidian p-5 text-center text-xs text-slateink">
                Sin gastos registrados en este período.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {resumen?.gastosPorCategoria.map((item) => {
                  const pct =
                    (resumen?.gastosOperativos ?? 0) > 0
                      ? Math.round(
                          (item.total / (resumen?.gastosOperativos ?? 1)) * 100
                        )
                      : 0;
                  return (
                    <li
                      key={item.categoria}
                      className="rounded-xl border border-white/10 bg-obsidian p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ivory">
                          {item.categoria}
                        </span>
                        <span className="font-semibold text-red-300">
                          {formatMXN(item.total)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gold"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: GESTIÓN DE TATUADORES Y % COMISIÓN */}
      {subTab === "tatuadores" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveTatuador}
            className="luxury-card space-y-4 p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-white">
                {editingTat
                  ? `Editar: ${editingTat.nombre}`
                  : "Agregar Tatuador"}
              </h3>
              {editingTat && (
                <button
                  type="button"
                  onClick={resetTatuadorForm}
                  className="text-xs text-slateink hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                Nombre artístico / completo *
              </label>
              <input
                type="text"
                required
                value={tatNombre}
                onChange={(e) => setTatNombre(e.target.value)}
                placeholder="Ej. Alex Ink"
                className="luxury-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gold">
                  Comisión (%) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  required
                  value={tatPct}
                  onChange={(e) => setTatPct(e.target.value)}
                  className="luxury-input border-gold/40 font-semibold text-gold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={tatTel}
                  onChange={(e) => setTatTel(e.target.value)}
                  placeholder="783 000 0000"
                  className="luxury-input"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                Especialidad
              </label>
              <input
                type="text"
                value={tatEsp}
                onChange={(e) => setTatEsp(e.target.value)}
                placeholder="Blackwork, Realismo, Fine Line..."
                className="luxury-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingTat}
              className="btn-gold w-full py-2.5 text-xs uppercase tracking-wider"
            >
              {savingTat
                ? "Guardando..."
                : editingTat
                  ? "Guardar Cambios"
                  : "Registrar Tatuador"}
            </button>
          </form>

          <div className="luxury-card p-5 lg:col-span-7">
            <h3 className="font-serif text-base font-semibold text-white">
              Equipo de Tatuadores
            </h3>
            {tatuadores.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-obsidian p-6 text-center text-xs text-slateink">
                Registra a los tatuadores del estudio para asignarles citas y
                calcular sus comisiones automáticamente.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {tatuadores.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-obsidian p-4"
                  >
                    <div>
                      <p className="font-serif text-sm font-semibold text-white">
                        {t.nombre}
                      </p>
                      <p className="text-xs text-slateink">
                        {t.especialidad || "General"}
                        {t.telefono ? ` · ${t.telefono}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
                        {t.porcentaje_comision}% comisión
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditTatuador(t)}
                        aria-label={`Editar ${t.nombre}`}
                        className="rounded-lg border border-white/10 p-1.5 text-ivory hover:border-gold/40 hover:text-gold"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTatuador(t)}
                        aria-label={`Eliminar ${t.nombre}`}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: GASTOS OPERATIVOS */}
      {subTab === "gastos" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddGasto}
            className="luxury-card space-y-4 p-5 lg:col-span-5"
          >
            <h3 className="font-serif text-base font-semibold text-white">
              Registrar Gasto
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Fecha
                </label>
                <input
                  type="date"
                  required
                  value={gastoFecha}
                  onChange={(e) => setGastoFecha(e.target.value)}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gold">
                  Monto ($ MXN) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={gastoMonto}
                  onChange={(e) => setGastoMonto(e.target.value)}
                  placeholder="0.00"
                  className="luxury-input border-gold/40 font-semibold text-gold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Categoría
                </label>
                <select
                  value={gastoCat}
                  onChange={(e) => setGastoCat(e.target.value as CategoriaGasto)}
                  className="luxury-input"
                >
                  {CATEGORIAS_GASTO.map((c) => (
                    <option key={c} value={c} className="bg-obsidian">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Método de pago
                </label>
                <select
                  value={gastoMetodo}
                  onChange={(e) => setGastoMetodo(e.target.value as MetodoPago)}
                  className="luxury-input"
                >
                  {METODOS_PAGO.map((m) => (
                    <option key={m} value={m} className="bg-obsidian">
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                Concepto *
              </label>
              <input
                type="text"
                required
                value={gastoConcepto}
                onChange={(e) => setGastoConcepto(e.target.value)}
                placeholder="Ej. Caja de cartuchos 3RL y tinta negra Dynamic"
                className="luxury-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingGasto}
              className="btn-gold w-full py-2.5 text-xs uppercase tracking-wider"
            >
              {savingGasto ? "Registrando..." : "Guardar Gasto"}
            </button>
          </form>

          <div className="luxury-card p-5 lg:col-span-7">
            <h3 className="font-serif text-base font-semibold text-white">
              Historial de Gastos del Período
            </h3>
            {gastos.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-obsidian p-6 text-center text-xs text-slateink">
                No hay gastos registrados en este rango de fechas.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {gastos.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-obsidian p-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">
                        {g.concepto}
                      </p>
                      <p className="text-[11px] text-slateink">
                        {formatFechaES(g.fecha)} · {g.categoria} ·{" "}
                        {g.metodo_pago}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="whitespace-nowrap font-serif text-sm font-bold text-red-300">
                        -{formatMXN(g.monto)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteGasto(g.id)}
                        aria-label="Eliminar gasto"
                        className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: INVENTARIO DE INSUMOS */}
      {subTab === "inventario" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddInsumo}
            className="luxury-card space-y-4 p-5 lg:col-span-5"
          >
            <h3 className="font-serif text-base font-semibold text-white">
              Agregar Insumo
            </h3>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                Nombre del insumo *
              </label>
              <input
                type="text"
                required
                value={insNombre}
                onChange={(e) => setInsNombre(e.target.value)}
                placeholder="Ej. Tinta Dynamic Triple Black 8oz"
                className="luxury-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Categoría
                </label>
                <select
                  value={insCat}
                  onChange={(e) =>
                    setInsCat(e.target.value as CategoriaInventario)
                  }
                  className="luxury-input"
                >
                  {CATEGORIAS_INVENTARIO.map((c) => (
                    <option key={c} value={c} className="bg-obsidian">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Unidad
                </label>
                <input
                  type="text"
                  value={insUnidad}
                  onChange={(e) => setInsUnidad(e.target.value)}
                  placeholder="pzas, cajas, frascos"
                  className="luxury-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gold">
                  Stock
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={insStock}
                  onChange={(e) => setInsStock(e.target.value)}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Mínimo
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={insMin}
                  onChange={(e) => setInsMin(e.target.value)}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                  Costo $
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={insCosto}
                  onChange={(e) => setInsCosto(e.target.value)}
                  className="luxury-input"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-ivory">
                Proveedor (opcional)
              </label>
              <input
                type="text"
                value={insProv}
                onChange={(e) => setInsProv(e.target.value)}
                placeholder="Ej. Tattoo Supply MX"
                className="luxury-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingIns}
              className="btn-gold w-full py-2.5 text-xs uppercase tracking-wider"
            >
              {savingIns ? "Agregando..." : "Agregar al Inventario"}
            </button>
          </form>

          <div className="luxury-card p-5 lg:col-span-7">
            <h3 className="font-serif text-base font-semibold text-white">
              Stock Actual del Estudio
            </h3>
            {inventario.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-obsidian p-6 text-center text-xs text-slateink">
                Agrega tus tintas, cartuchos, guantes y cremas para recibir
                alertas cuando necesites resurtir.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {inventario.map((item) => {
                  const lowStock = item.stock_actual <= item.stock_minimo;
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                        lowStock
                          ? "border-amber-400/50 bg-amber-950/20"
                          : "border-white/10 bg-obsidian"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-white">
                            {item.nombre}
                          </p>
                          {lowStock && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                              <AlertTriangle
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              Stock bajo
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slateink">
                          {item.categoria} · Mín. {item.stock_minimo}{" "}
                          {item.unidad}
                          {item.costo_unitario > 0
                            ? ` · ${formatMXN(item.costo_unitario)} c/u`
                            : ""}
                          {item.proveedor ? ` · ${item.proveedor}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleAdjustStock(item, -1)}
                          aria-label={`Restar 1 a ${item.nombre}`}
                          className="rounded-lg border border-white/15 bg-charcoal p-1.5 text-ivory hover:border-gold hover:text-gold"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[4.5rem] text-center font-serif text-sm font-bold text-white">
                          {item.stock_actual}{" "}
                          <span className="font-sans text-[11px] font-normal text-slateink">
                            {item.unidad}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleAdjustStock(item, 1)}
                          aria-label={`Sumar 1 a ${item.nombre}`}
                          className="rounded-lg border border-white/15 bg-charcoal p-1.5 text-ivory hover:border-gold hover:text-gold"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteInsumo(item)}
                          aria-label={`Eliminar ${item.nombre}`}
                          className="ml-1 rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
