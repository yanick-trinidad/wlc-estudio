import Link from "next/link";
import { MessageCircle, Lock, Clock, Instagram } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { buildGeneralInquiryWhatsAppUrl } from "@/lib/whatsapp";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/social";

export function Footer() {
  const whatsappUrl = buildGeneralInquiryWhatsAppUrl();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold/20 bg-charcoal">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-center">
          {/* Marca y logo */}
          <div className="flex items-center gap-4">
            <BrandLogo size="md" />
            <div>
              <p className="font-serif text-lg font-semibold tracking-[0.18em] text-white">
                WLC <span className="text-gold">ESTUDIO</span>
              </p>
              <p className="text-xs italic tracking-[0.2em] text-gold-muted">
                “Arte en tu piel”
              </p>
            </div>
          </div>

          {/* Horario y contacto */}
          <div className="space-y-2 text-xs text-slateink md:text-center">
            <p className="inline-flex items-center gap-2 text-ivory">
              <Clock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Atención previa cita · Lunes a Sábado
            </p>
            <p>
              WhatsApp directo:{" "}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gold hover:underline"
              >
                +52 783 148 7663
              </a>
            </p>
          </div>

          {/* Enlaces rápidos */}
          <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold/35 bg-obsidian px-3.5 py-2 text-xs font-medium text-gold transition-colors hover:bg-gold hover:text-obsidian"
            >
              <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
              {INSTAGRAM_HANDLE}
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold/35 bg-obsidian px-3.5 py-2 text-xs font-medium text-gold transition-colors hover:bg-gold hover:text-obsidian"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-obsidian px-3.5 py-2 text-xs font-medium text-slateink transition-colors hover:border-gold/40 hover:text-gold"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Panel Admin
            </Link>
          </div>
        </div>

        <div className="gold-divider my-8" />

        <div className="flex flex-col items-center justify-between gap-2 text-center text-[11px] text-slateink sm:flex-row">
          <p>
            © {year} WLC ESTUDIO. Todos los derechos reservados.
          </p>
          <p className="tracking-wider text-slateink/80">
            Estudio profesional de tatuajes · Higiene y arte personalizado
          </p>
        </div>
      </div>
    </footer>
  );
}
