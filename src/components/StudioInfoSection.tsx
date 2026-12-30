"use client";

import { useState } from "react";
import {
  ShieldCheck,
  HeartHandshake,
  Droplets,
  ChevronDown,
  Sparkles,
} from "lucide-react";

const PROCESS_CARDS = [
  {
    icon: Sparkles,
    step: "Antes de tu cita",
    title: "Preparación de tu piel",
    points: [
      "Duerme bien y come 1–2 horas antes de llegar al estudio.",
      "Hidrata tu piel y toma suficiente agua los días previos.",
      "Evita alcohol o anticoagulantes 24 h antes de tu sesión.",
    ],
  },
  {
    icon: ShieldCheck,
    step: "Durante la sesión",
    title: "Bioseguridad clínica",
    points: [
      "Cartuchos y agujas 100 % nuevos y desechables abiertos frente a ti.",
      "Tintas profesionales certificadas y áreas sanitizadas.",
      "Pausas cómodas y acompañamiento en todo momento.",
    ],
  },
  {
    icon: Droplets,
    step: "Curación (Aftercare)",
    title: "Cuidado de tu tatuaje",
    points: [
      "Lava suavemente con agua tibia y jabón neutro sin perfume.",
      "Aplica capa delgada de crema recomendada; no rasques costras.",
      "Evita sol directo, alberca, playa y gym intenso por 2 semanas.",
    ],
  },
];

const FAQS = [
  {
    q: "¿Cómo se calcula el precio de un tatuaje?",
    a: "Depende del tamaño en centímetros, estilo (Fine Line, Blackwork, Realismo, Tradicional o Cobertura), complejidad del diseño y zona del cuerpo. Puedes solicitar tu cotización sin compromiso llenando el formulario de reserva o enviándonos tu referencia por WhatsApp.",
  },
  {
    q: "¿Necesito cita previa para tatuarme en WLC ESTUDIO?",
    a: "Sí, trabajamos principalmente previa cita de Lunes a Sábado para dedicar el tiempo necesario al diseño y preparación de tu pieza. Al registrar tu solicitud en esta página generas tu folio único y confirmamos horario por WhatsApp.",
  },
  {
    q: "¿Qué necesito enviar si quiero cubrir un tatuaje antiguo (Cover-Up)?",
    a: "Envíanos una foto clara con buena luz natural de tu tatuaje actual, indicando medidas aproximadas e ideas de lo que te gustaría encima. Así evaluamos viabilidad, contraste y la mejor estrategia de diseño.",
  },
  {
    q: "¿Puedo llevar mi propia referencia o diseñan algo personalizado?",
    a: "Ambas opciones son bienvenidas. Puedes compartir referencias de inspiración y nosotros adaptamos o bocetamos un diseño exclusivo respetando la anatomía de la zona donde irá tu tatuaje.",
  },
];

export function StudioInfoSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="guia"
      className="relative border-t border-gold/15 bg-charcoal/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="section-eyebrow justify-center">
            Experiencia WLC ESTUDIO
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[0.1em] text-white sm:text-4xl">
            Guía de Sesión &amp; <span className="text-gold">Cuidados</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slateink">
            Todo lo que necesitas saber antes, durante y después de tu tatuaje
            para obtener una curación limpia y duradera.
          </p>
        </div>

        {/* 3 tarjetas informativas */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PROCESS_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.title} className="luxury-card p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-muted">
                    {card.step}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-white">
                  {card.title}
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slateink">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Preguntas frecuentes */}
        <div className="mx-auto mt-14 max-w-3xl">
          <div className="mb-5 flex items-center justify-center gap-2 text-center">
            <HeartHandshake className="h-4 w-4 text-gold" aria-hidden="true" />
            <h3 className="font-serif text-xl font-semibold tracking-wider text-white">
              Preguntas Frecuentes
            </h3>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-obsidian transition-colors hover:border-gold/35"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-medium text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-gold transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-slateink">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
