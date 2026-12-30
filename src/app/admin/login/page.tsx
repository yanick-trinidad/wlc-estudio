"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, User, KeyRound, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setError(data.error || "No se pudo iniciar sesión.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Error de conexión al validar credenciales.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian bg-obsidian-radial px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo size="md" priority />
          <h1 className="mt-4 font-serif text-2xl font-semibold tracking-[0.16em] text-white">
            WLC <span className="text-gold">ESTUDIO</span>
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.24em] text-slateink">
            Acceso Administrativo
          </p>
        </div>

        <div className="luxury-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-2.5 border-b border-white/10 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/35 bg-gold/10 text-gold">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-base font-semibold tracking-wider text-white">
                Iniciar Sesión
              </h2>
              <p className="text-xs text-slateink">
                Control de citas, trabajos y corte de caja
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ivory"
              >
                <User className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Usuario
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="luxury-input"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ivory"
              >
                <KeyRound className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="luxury-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold mt-2 w-full py-3.5 text-xs uppercase tracking-[0.18em]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Verificando acceso...
                </>
              ) : (
                "Entrar al Panel"
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slateink transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Volver a WLC ESTUDIO
          </Link>
        </div>
      </div>
    </div>
  );
}
