import {
  Calendar,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Award,
  Instagram,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { buildGeneralInquiryWhatsAppUrl } from "@/lib/whatsapp";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/social";

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "Diseño de Autor",
    desc: "Cada pieza se boceta a medida respetando anatomía y composición.",
  },
  {
    icon: ShieldCheck,
    title: "Higiene Grado Clínico",
    desc: "Material 100 % desechable, estéril y tintas certificadas.",
  },
  {
    icon: Award,
    title: "Atención Personalizada",
    desc: "Asesoría previa, sesión privada y guía de cuidados posteriores.",
  },
];

export function HeroSection() {
  const whatsappUrl = buildGeneralInquiryWhatsAppUrl();

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-obsidian bg-obsidian-radial pb-20 pt-14 sm:pb-24 sm:pt-20"
    >
      {/* Líneas decorativas sutiles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 -z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/10 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        {/* Logotipo central con marco dorado */}
        <div className="mb-8 flex justify-center">
          <div className="rounded-full bg-gradient-to-b from-gold/45 via-gold/15 to-transparent p-1.5 shadow-gold">
            <BrandLogo size="lg" priority />
          </div>
        </div>

        <p className="section-eyebrow mb-4 justify-center">
          <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
          Tattoo Studio · Exclusividad y Precisión
          <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
        </p>

        <h1 className="font-serif text-4xl font-semibold tracking-[0.14em] text-white sm:text-6xl lg:text-7xl">
          WLC <span className="text-gold">ESTUDIO</span>
        </h1>

        <p className="mt-4 font-serif text-lg italic tracking-[0.22em] text-gold-bright sm:text-2xl">
          “Arte en tu piel”
        </p>

        <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-slateink sm:text-base">
          Transformamos tus ideas en piezas atemporales con técnica depurada,
          estética clásica y los más altos estándares de bioseguridad. Desde
          trazos delicados en Fine Line hasta proyectos de Blackwork y Realismo
          de alto contraste.
        </p>

        {/* Botones CTA */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:flex-wrap sm:gap-4">
          <a
            href="#reservar"
            className="btn-gold w-full px-7 py-3.5 text-xs uppercase tracking-[0.18em] sm:w-auto"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Solicitar Reservación
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-gold w-full px-7 py-3.5 text-xs uppercase tracking-[0.18em] sm:w-auto"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Cotizar por WhatsApp
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-charcoal/80 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold/55 hover:text-gold sm:w-auto"
          >
            <Instagram className="h-4 w-4 text-gold" aria-hidden="true" />
            {INSTAGRAM_HANDLE}
          </a>
        </div>

        {/* Pilares del estudio */}
        <div className="mt-14 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-charcoal/80 p-5 transition-colors hover:border-gold/35"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-serif text-sm font-semibold tracking-wider text-white">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slateink">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
