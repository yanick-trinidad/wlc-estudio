export const INSTAGRAM_HANDLE = "@wlc_estudio";
export const INSTAGRAM_URL =
  "https://www.instagram.com/wlc_estudio?knvt=MW4zbGR0N2VqbTluYw==";

export interface GalleryItem {
  id: string;
  title: string;
  style:
    | "Realismo"
    | "Blackwork"
    | "Fine Line"
    | "Lettering"
    | "Tradicional"
    | "Coberturas";
  zone: string;
  image: string;
  alt: string;
  caption: string;
}

/**
 * Portafolio visual de WLC ESTUDIO.
 * Para reemplazar cualquiera de estas fotos por tus trabajos reales de Instagram,
 * solo sustituye los archivos en /public/images/galeria/ manteniendo el mismo nombre.
 */
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "realismo-black-grey",
    title: "Realismo Black & Grey",
    style: "Realismo",
    zone: "Brazo · Sombras suaves",
    image: "/images/galeria/trabajo-1.svg",
    alt: "Tatuaje de realismo en blanco y negro con sombras suaves en brazo — WLC ESTUDIO",
    caption:
      "Sombras hiperrealistas con degradados limpios y alto nivel de detalle.",
  },
  {
    id: "blackwork-ornamental",
    title: "Ojo Ornamental Blackwork",
    style: "Blackwork",
    zone: "Antebrazo · Contraste sólido",
    image: "/images/galeria/trabajo-2.svg",
    alt: "Tatuaje blackwork de ojo ornamental simétrico en antebrazo — WLC ESTUDIO",
    caption:
      "Simetría ornamental y tinta negra de saturación profunda pensada para durar.",
  },
  {
    id: "fine-line-botanico",
    title: "Fine Line Botánico & Celestial",
    style: "Fine Line",
    zone: "Muñeca / Antebrazo",
    image: "/images/galeria/trabajo-3.svg",
    alt: "Tatuaje fine line delicado con detalles botánicos y estrellas en muñeca — WLC ESTUDIO",
    caption:
      "Trazos ultrafinos y precisos para piezas elegantes, limpias y sutiles.",
  },
  {
    id: "lettering-caligrafia",
    title: "Lettering & Caligrafía",
    style: "Lettering",
    zone: "Antebrazo · Tipografía a medida",
    image: "/images/galeria/trabajo-4.svg",
    alt: "Tatuaje de lettering y caligrafía fina en antebrazo — WLC ESTUDIO",
    caption:
      "Frases y nombres diseñados a mano siguiendo la fluidez natural de la piel.",
  },
  {
    id: "tradicional-clasico",
    title: "Tradicional Clásico",
    style: "Tradicional",
    zone: "Brazo · Línea firme",
    image: "/images/galeria/trabajo-5.svg",
    alt: "Tatuaje estilo tradicional clásico de rosa y daga en brazo — WLC ESTUDIO",
    caption:
      "Iconografía clásica con líneas firmes y sombreado atemporal.",
  },
  {
    id: "cobertura-coverup",
    title: "Cobertura & Proyecto a Medida",
    style: "Coberturas",
    zone: "Media manga · Renovación total",
    image: "/images/galeria/trabajo-6.svg",
    alt: "Tatuaje de cobertura blackwork y realismo en brazo — WLC ESTUDIO",
    caption:
      "Diseño estratégico para transformar tatuajes previos en piezas de alto impacto.",
  },
];
