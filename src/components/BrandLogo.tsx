import Image from "next/image";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { px: 44, wrapper: "h-11 w-11 rounded-full" },
  md: { px: 60, wrapper: "h-14 w-14 rounded-full" },
  lg: { px: 176, wrapper: "h-36 w-36 rounded-full sm:h-44 sm:w-44" },
};

export function BrandLogo({
  size = "sm",
  priority = false,
  className = "",
}: BrandLogoProps) {
  const { px, wrapper } = SIZE_MAP[size];

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-gold/55 bg-obsidian shadow-gold-sm ${wrapper} ${className}`}
    >
      <Image
        src="/images/logo-wlc.jpeg"
        alt="Logotipo oficial de WLC ESTUDIO - Arte en tu piel"
        width={px}
        height={px}
        priority={priority}
        className="h-full w-full scale-[1.03] object-cover"
      />
    </div>
  );
}
