import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0A0A0A",
        charcoal: "#141414",
        "charcoal-light": "#1C1C1C",
        gold: {
          DEFAULT: "#D4AF37",
          muted: "#C5A059",
          bright: "#E5C76B",
          dark: "#997B23",
        },
        ivory: "#E5E5E5",
        slateink: "#9CA3AF",
      },
      fontFamily: {
        serif: ["var(--font-cinzel)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(212, 175, 55, 0.28), 0 18px 40px -18px rgba(212, 175, 55, 0.22)",
        "gold-sm": "0 0 0 1px rgba(212, 175, 55, 0.24), 0 8px 20px -10px rgba(0, 0, 0, 0.8)",
        card: "0 14px 40px -16px rgba(0, 0, 0, 0.85)",
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #E5C76B 0%, #D4AF37 50%, #B38D2C 100%)",
        "obsidian-radial":
          "radial-gradient(ellipse at top, rgba(212, 175, 55, 0.11) 0%, rgba(10, 10, 10, 0) 60%)",
      },
    },
  },
  plugins: [],
};

export default config;
