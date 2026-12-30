"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Instagram, ZoomIn, X, MessageCircle, Calendar } from "lucide-react";
import {
  GALLERY_ITEMS,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  type GalleryItem,
} from "@/lib/social";
import { buildGeneralInquiryWhatsAppUrl } from "@/lib/whatsapp";

const FILTERS = [
  "Todos",
  "Realismo",
  "Blackwork",
  "Fine Line",
  "Lettering",
  "Tradicional",
  "Coberturas",
] as const;

export function GallerySection() {
  const [selectedFilter, setSelectedFilter] = useState<string>("Todos");
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const visibleItems =
    selectedFilter === "Todos"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.style === selectedFilter);

  useEffect(() => {
    if (!activeItem) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveItem(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem]);

  return (
    <section
      id="galeria"
      className="relative border-t border-gold/15 bg-obsidian py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div className="max-w-xl">
            <p className="section-eyebrow justify-center md:justify-start">
              Portafolio · {INSTAGRAM_HANDLE}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[0.1em] text-white sm:text-4xl">
              Galería de <span className="text-gold">Trabajos</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slateink">
              Explora piezas por estilo y descubre nuestras publicaciones más
              recientes, promos flash y sesiones del día directamente en nuestro
              Instagram oficial.
            </p>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-gold shrink-0 px-5 py-3 text-xs uppercase tracking-[0.16em]"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
            Seguir {INSTAGRAM_HANDLE}
          </a>
        </div>

        {/* Filtros por estilo */}
        <div
          role="tablist"
          aria-label="Filtrar trabajos por estilo"
          className="mt-8 flex flex-wrap justify-center gap-2 md:justify-start"
        >
          {FILTERS.map((filter) => {
            const active = selectedFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedFilter(filter)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-wider transition-colors ${
                  active
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-white/10 bg-charcoal text-slateink hover:border-gold/35 hover:text-white"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Grid de trabajos */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="group luxury-card overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-gold"
            >
              <button
                type="button"
                onClick={() => setActiveItem(item)}
                className="relative block aspect-square w-full overflow-hidden bg-obsidian text-left focus-visible:outline-none"
                aria-label={`Ampliar ${item.title}`}
              >
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent opacity-80 transition-opacity group-hover:opacity-90" />

                <span className="absolute left-3.5 top-3.5 rounded-full border border-gold/40 bg-obsidian/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold backdrop-blur-sm">
                  {item.style}
                </span>

                <span className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 text-ivory opacity-85 transition-colors group-hover:border-gold group-hover:text-gold">
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="absolute inset-x-4 bottom-4">
                  <h3 className="font-serif text-lg font-semibold tracking-wide text-white">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-gold-muted">{item.zone}</p>
                </div>
              </button>

              <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
                <p className="line-clamp-1 text-xs text-slateink">
                  {item.caption}
                </p>
                <a
                  href={buildGeneralInquiryWhatsAppUrl(item.style)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-gold hover:underline"
                >
                  Cotizar
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Banner CTA hacia Instagram */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-gold/25 bg-charcoal p-6 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
              <Instagram className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-serif text-base font-semibold text-white">
                ¿Quieres ver más trabajos recientes y sesiones en video?
              </h3>
              <p className="mt-0.5 text-xs text-slateink">
                Síguenos en <strong className="text-ivory">{INSTAGRAM_HANDLE}</strong>{" "}
                para ver piezas recién terminadas, diseños disponibles y promociones.
              </p>
            </div>
          </div>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold shrink-0 px-5 py-2.5 text-xs uppercase tracking-[0.16em]"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
            Ir a Instagram
          </a>
        </div>
      </div>

      {/* Lightbox de vista ampliada */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-gold/40 bg-charcoal shadow-gold"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Cerrar imagen"
              className="absolute right-3 top-3 z-10 rounded-full border border-white/20 bg-obsidian/80 p-2 text-white hover:border-gold hover:text-gold"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative aspect-square w-full bg-obsidian">
              <Image
                src={activeItem.image}
                alt={activeItem.alt}
                fill
                sizes="(max-width: 640px) 100vw, 576px"
                className="object-cover"
              />
            </div>

            <div className="space-y-4 p-5">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                  {activeItem.style} · {activeItem.zone}
                </span>
                <h3 className="mt-1 font-serif text-xl font-semibold text-white">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slateink">
                  {activeItem.caption}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href="#reservar"
                  onClick={() => setActiveItem(null)}
                  className="btn-gold flex-1 py-2.5 text-xs uppercase tracking-wider"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Agendar este estilo
                </a>
                <a
                  href={buildGeneralInquiryWhatsAppUrl(activeItem.style)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-gold flex-1 py-2.5 text-xs uppercase tracking-wider"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Cotizar por WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
