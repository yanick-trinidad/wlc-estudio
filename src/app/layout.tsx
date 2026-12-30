import type { Metadata, Viewport } from "next";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WLC ESTUDIO | Arte en tu piel",
    template: "%s | WLC ESTUDIO",
  },
  description:
    "WLC ESTUDIO — Estudio profesional de tatuajes. Blackwork, Realismo, Fine Line, Tradicional y Coberturas. Agenda tu cita personalizada.",
  keywords: [
    "WLC ESTUDIO",
    "tatuajes",
    "tattoo studio",
    "arte en tu piel",
    "blackwork",
    "realismo",
    "fine line",
    "coberturas",
  ],
  openGraph: {
    title: "WLC ESTUDIO | Arte en tu piel",
    description:
      "Arte en tu piel. Estudio especializado en tatuajes de autor: Blackwork, Realismo, Fine Line, Tradicional y Coberturas.",
    type: "website",
    locale: "es_MX",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`dark ${cinzel.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-obsidian font-sans text-ivory antialiased selection:bg-gold/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
