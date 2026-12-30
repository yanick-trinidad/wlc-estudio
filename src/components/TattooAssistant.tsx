"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  MessageCircle,
  Instagram,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import { buildGeneralInquiryWhatsAppUrl } from "@/lib/whatsapp";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/social";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const INITIAL_SUGGESTIONS = [
  "¿Cuánto cuesta un tatuaje?",
  "¿Cómo debo curar mi tatuaje?",
  "¿Duele mucho tatuarse?",
  "¿Cómo agendo mi cita?",
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "¡Hola! Soy el **Asistente IA de WLC ESTUDIO** (*“Arte en tu piel”*). Pregúntame sobre estilos, preparación, cuidados de curación, coberturas o cómo cotizar y agendar tu cita.",
};

/**
 * Renderiza texto con **negritas** y *cursivas* de forma segura sin dangerouslySetInnerHTML.
 */
function FormattedText({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-1.5">
      {lines.map((line, lineIdx) => {
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return (
          <p key={lineIdx} className="leading-relaxed">
            {parts.map((part, partIdx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={partIdx} className="font-semibold text-white">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("*") && part.endsWith("*")) {
                return (
                  <em key={partIdx} className="italic text-gold-bright">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              return <span key={partIdx}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export function TattooAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open, messages]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/asistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => m.id !== "welcome")
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        suggestions?: string[];
        error?: string;
      };

      const replyText =
        data.reply ||
        data.error ||
        "No pude procesar tu pregunta en este momento. Puedes escribirnos directo por WhatsApp.";

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: replyText,
        },
      ]);

      if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Hubo un problema de conexión. Puedes contactarnos directamente por WhatsApp (+52 783 148 7663) o Instagram (@wlc_estudio).",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendQuestion(input);
  }

  const whatsappUrl = buildGeneralInquiryWhatsAppUrl();

  return (
    <>
      {/* Botón flotante para abrir el Asistente IA */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir asistente de IA de WLC ESTUDIO"
          className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-full border border-gold/65 bg-gold-gradient px-4 py-3 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-110 sm:bottom-6 sm:left-6"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Asistente IA</span>
        </button>
      )}

      {/* Ventana de Chat del Asistente IA */}
      {open && (
        <section
          role="dialog"
          aria-label="Asistente IA de WLC ESTUDIO"
          className="fixed bottom-4 left-4 right-4 z-50 flex max-h-[82vh] flex-col overflow-hidden rounded-2xl border border-gold/45 bg-charcoal shadow-gold sm:bottom-6 sm:left-6 sm:right-auto sm:w-[390px]"
        >
          {/* Cabecera */}
          <div className="flex items-center justify-between gap-3 border-b border-gold/25 bg-obsidian px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/45 bg-gold/15 text-gold">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-serif text-sm font-semibold tracking-wider text-white">
                  Asistente <span className="text-gold">WLC IA</span>
                </h2>
                <p className="flex items-center gap-1 text-[10px] text-slateink">
                  <ShieldCheck className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  Dudas de tatuajes, cuidados y citas
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar asistente IA"
              className="rounded-lg border border-white/10 p-1.5 text-slateink transition-colors hover:border-gold/40 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mensajes */}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs ${
                      isUser
                        ? "rounded-br-sm bg-gold-gradient font-medium text-obsidian"
                        : "rounded-bl-sm border border-white/10 bg-obsidian text-ivory"
                    }`}
                  >
                    {isUser ? (
                      <p className="leading-relaxed">{msg.content}</p>
                    ) : (
                      <FormattedText text={msg.content} />
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-white/10 bg-obsidian px-3.5 py-2.5 text-xs text-slateink">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" aria-hidden="true" />
                  <span>Escribiendo respuesta...</span>
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Preguntas rápidas sugeridas */}
          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-white/10 bg-obsidian/50 px-3.5 py-2.5">
              {suggestions.slice(0, 4).map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendQuestion(q)}
                  className="rounded-full border border-gold/30 bg-obsidian px-2.5 py-1 text-[11px] text-gold-muted transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Accesos directos a reserva y redes */}
          <div className="flex items-center justify-between gap-1.5 border-t border-white/10 bg-obsidian/80 px-3.5 py-2 text-[11px]">
            <a
              href="#reservar"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 font-medium text-gold hover:underline"
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              Reservar
            </a>
            <div className="flex items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
              >
                <MessageCircle className="h-3 w-3" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-pink-300 hover:underline"
              >
                <Instagram className="h-3 w-3" aria-hidden="true" />
                {INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>

          {/* Formulario de entrada */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-gold/20 bg-obsidian p-3"
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu duda sobre tatuajes..."
              className="flex-1 rounded-xl border border-white/10 bg-charcoal px-3.5 py-2.5 text-xs text-white placeholder:text-slateink focus:border-gold/70 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar pregunta"
              className="btn-gold px-3.5 py-2.5"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
