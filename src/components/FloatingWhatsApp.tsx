import { MessageCircle, Instagram } from "lucide-react";
import { buildGeneralInquiryWhatsAppUrl } from "@/lib/whatsapp";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/social";

export function FloatingWhatsApp() {
  const href = buildGeneralInquiryWhatsAppUrl();

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Seguir a WLC ESTUDIO en Instagram (${INSTAGRAM_HANDLE})`}
        className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-charcoal/95 px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory shadow-gold-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:text-gold"
      >
        <Instagram className="h-4 w-4 text-gold" aria-hidden="true" />
        <span className="hidden sm:inline">Instagram</span>
      </a>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar a WLC ESTUDIO por WhatsApp"
        className="group inline-flex items-center gap-2.5 rounded-full border border-gold/60 bg-charcoal/95 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gold shadow-gold backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold hover:text-obsidian"
      >
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
