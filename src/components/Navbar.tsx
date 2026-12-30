"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Lock, Calendar, Instagram } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/social";

const NAV_LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#estilos", label: "Estilos" },
  { href: "#galeria", label: "Galería" },
  { href: "#guia", label: "Guía" },
  { href: "#reservar", label: "Reservar" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="#inicio"
          className="group flex items-center gap-3 focus-visible:rounded-lg"
          onClick={() => setOpen(false)}
        >
          <BrandLogo
            size="sm"
            priority
            className="transition-transform duration-300 group-hover:scale-105"
          />
          <div className="leading-tight">
            <span className="block font-serif text-base font-semibold tracking-[0.18em] text-white sm:text-lg">
              WLC <span className="text-gold">ESTUDIO</span>
            </span>
            <span className="block text-[10px] uppercase tracking-[0.28em] text-slateink">
              Arte en tu piel
            </span>
          </div>
        </Link>

        {/* Navegación Desktop */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium uppercase tracking-[0.2em] text-ivory/80 transition-colors hover:text-gold"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={`Instagram ${INSTAGRAM_HANDLE}`}
            aria-label={`Visitar Instagram ${INSTAGRAM_HANDLE}`}
            className="inline-flex items-center justify-center rounded-lg border border-gold/30 bg-gold/5 p-2 text-gold transition-colors hover:border-gold hover:bg-gold hover:text-obsidian"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slateink transition-colors hover:border-gold/40 hover:text-gold"
            title="Panel de Administración"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Admin
          </Link>
          <a href="#reservar" className="btn-gold px-4 py-2 text-xs uppercase tracking-wider">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Agendar cita
          </a>
        </div>

        {/* Botón Menú Móvil */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? "Cerrar menú" : "Abrir menú de navegación"}
          className="inline-flex items-center justify-center rounded-lg border border-gold/30 p-2 text-gold transition-colors hover:bg-gold/10 md:hidden"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Menú Desplegable Móvil */}
      {open && (
        <div className="border-t border-gold/15 bg-charcoal px-4 pb-5 pt-4 md:hidden">
          <nav aria-label="Menú móvil" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-obsidian hover:text-gold"
              >
                {item.label}
              </a>
            ))}
            <div className="my-1 h-px bg-white/10" />
            <a
              href="#reservar"
              onClick={() => setOpen(false)}
              className="btn-gold w-full py-3 text-xs uppercase tracking-wider"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Agendar mi cita
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="btn-outline-gold w-full py-2.5 text-xs uppercase tracking-wider"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              Instagram {INSTAGRAM_HANDLE}
            </a>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-medium text-slateink transition-colors hover:border-gold/40 hover:text-gold"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Panel de Administración
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
