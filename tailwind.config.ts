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
        navy: {
          950: "#06132B",
          900: "#0A224E",
          800: "#122E63",
          700: "#1B3D7D",
        },
        electric: {
          500: "#1D4ED8",
          600: "#1E40AF",
          400: "#3B82F6",
        },
        cyanbrand: {
          500: "#D97706",
          400: "#F59E0B",
        },
        civic: {
          saffron: "#D97706",
          gold: "#F59E0B",
          emerald: "#059669",
          navy: "#0A224E",
          blue: "#1D4ED8",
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
