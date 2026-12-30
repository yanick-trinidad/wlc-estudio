import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ServicesSection } from "@/components/ServicesSection";
import { GallerySection } from "@/components/GallerySection";
import { StudioInfoSection } from "@/components/StudioInfoSection";
import { ReservationSection } from "@/components/ReservationSection";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { TattooAssistant } from "@/components/TattooAssistant";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-obsidian">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ServicesSection />
        <GallerySection />
        <StudioInfoSection />
        <ReservationSection />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <TattooAssistant />
    </div>
  );
}
