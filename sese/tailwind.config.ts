import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0F1E3D",
        primary: {
          DEFAULT: "#2454FF",
          dark: "#1A3FCC",
          light: "#EEF2FF",
        },
        success: {
          DEFAULT: "#16A34A",
          light: "#DCFCE7",
        },
        warning: {
          DEFAULT: "#D97706",
          light: "#FEF3C7",
        },
        destructive: {
          DEFAULT: "#DC2626",
          light: "#FEE2E2",
        },
        surface: {
          DEFAULT: "#F6F7FB",
          dark: "#0B1220",
        },
        panel: {
          DEFAULT: "#FFFFFF",
          dark: "#111A2E",
        },
        border: {
          DEFAULT: "#E5E8F0",
          dark: "#1F2A44",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(15, 30, 61, 0.04), 0 1px 3px 0 rgba(15, 30, 61, 0.06)",
        panel: "0 4px 16px -4px rgba(15, 30, 61, 0.10)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
    },
  },
  plugins: [],
};

export default config;
