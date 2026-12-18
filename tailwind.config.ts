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
        // Warm Cream & Soft Espresso-Taupe dark-mode fallback tokens
        navy: {
          950: "#241E18",
          900: "#2F2720",
          800: "#3B3128",
          700: "#52453A",
        },
        // Primary Warm Sand-Bronze accent (no harsh black)
        electric: {
          400: "#C7B299",
          500: "#7D6449",
          600: "#67513A",
        },
        // Soft Champagne Cream accent
        cyanbrand: {
          400: "#F4EDE2",
          500: "#B89F7D",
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
