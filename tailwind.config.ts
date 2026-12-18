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
        // Primary Official Deep Peacock Emerald-Teal surfaces
        navy: {
          950: "#031D17",
          900: "#063329",
          800: "#0B4639",
          700: "#135D4D",
        },
        // Primary Saffron-Terracotta action color
        electric: {
          400: "#FB923C",
          500: "#EA580C",
          600: "#C2410C",
        },
        // Secondary Jade-Teal accent
        cyanbrand: {
          400: "#2DD4BF",
          500: "#0D9488",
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
