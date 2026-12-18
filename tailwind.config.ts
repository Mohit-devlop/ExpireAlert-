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
        // Jet & Charcoal Black surfaces
        navy: {
          950: "#0B0B0C",
          900: "#141416",
          800: "#1F1F23",
          700: "#2E2E34",
        },
        // Espresso / Ink Black primary accents on Cream/White
        electric: {
          400: "#D6C7B2",
          500: "#18181B",
          600: "#27272A",
        },
        // Warm Champagne Cream accents
        cyanbrand: {
          400: "#EDE4D5",
          500: "#C8B394",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
