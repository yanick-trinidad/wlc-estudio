import {
  Contrast,
  Eye,
  Feather,
  Anchor,
  Layers,
  Sparkles,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { buildGeneralInquiryWhatsAppUrl } from "@/lib/whatsapp";

export interface TattooStyle {
  id: string;
  name: string;
  tag: string;
  description: string;
  icon: typeof Contrast;
}

export const TATTOO_STYLES: TattooStyle[] = [
  {
    id: "blackwork",
    name: "Blackwork",
    tag: "Alto Contraste",
    description:
      "Tinta negra sólida de saturación profunda, geometría sagrada, ornamentación y composiciones dramáticas pensadas para durar intactas.",
    icon: Contrast,
  },
  {
    id: "realismo",
    name: "Realismo",
    tag: "Sombras & Detalle",
    description:
      "Retratos, fauna y composiciones fotográficas en blanco y negro o color con transiciones suaves y volumen tridimensional.",
    icon: Eye,
  },
  {
    id: "fine-line",
    name: "Fine Line",
    tag: "Precisión Milimétrica",
    description:
      "Líneas ultrafinas, botánica delicada, micro-diseños y tipografía limpia con acabados elegantes y sutiles.",
    icon: Feather,
  },
  {
    id: "tradicional",
    name: "Tradicional",
    tag: "Clásico Atemporal",
    description:
      "Trazos firmes, sombreado clásico e iconografía icónica que conserva su fuerza y carácter a lo largo de los años.",
    icon: Anchor,
  },
  {
    id: "coberturas",
    name: "Coberturas",
    tag: "Cover-Up & Renovación",
    description:
      "Evaluación experta y diseño estratégico para cubrir tatuajes antiguos o cicatrices, convirtiéndolos en una obra completamente nueva.",
    icon: Layers,
  },
  {
    id: "proyecto-personalizado",
    name: "Diseño a Medida",
    tag: "Sesiones Especiales",
    description:
      "Mangas completas, espaldas y piezas conceptuales desarrolladas contigo paso a paso desde el boceto hasta el acabado final.",
    icon: Sparkles,
  },
];

export function ServicesSection() {
  return (
    <section
      id="estilos"
      className="relative border-t border-gold/15 bg-obsidian py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="section-eyebrow justify-center">
            Especialidades del Estudio
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[0.1em] text-white sm:text-4xl">
            Servicios &amp; <span className="text-gold">Estilos</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slateink sm:text-base">
            Dominamos las técnicas más solicitadas del tatuaje contemporáneo y
            clásico. Elige tu estilo y agenda una valoración personalizada.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TATTOO_STYLES.map((style) => {
            const Icon = style.icon;
            const waLink = buildGeneralInquiryWhatsAppUrl(style.name);

            return (
              <article
                key={style.id}
                className="group luxury-card flex flex-col justify-between p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-gold"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 text-gold transition-colors group-hover:bg-gold group-hover:text-obsidian">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-gold/25 bg-obsidian px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-muted">
                      {style.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-semibold tracking-wider text-white">
                    {style.name}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slateink">
                    {style.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <a
                    href={`#reservar`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold transition-colors hover:text-gold-bright"
                  >
                    Reservar
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-ivory transition-colors hover:border-gold/50 hover:text-gold"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
