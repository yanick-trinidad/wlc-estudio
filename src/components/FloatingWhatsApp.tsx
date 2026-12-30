import { MessageCircle } from "lucide-react";
import { buildGeneralInquiryWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingWhatsApp() {
  const href = buildGeneralInquiryWhatsAppUrl();

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar a WLC ESTUDIO por WhatsApp"
      className="group fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full border border-gold/60 bg-charcoal/95 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gold shadow-gold backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold hover:text-obsidian sm:bottom-6 sm:right-6"
    >
      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
      </span>
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
