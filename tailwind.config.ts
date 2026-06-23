import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Slate-based dark command-center palette.
        bg: {
          DEFAULT: "#0f172a", // slate-900
          subtle: "#1e293b", // slate-800
          card: "#1e293b",
        },
        ink: {
          DEFAULT: "#e2e8f0", // slate-200
          muted: "#94a3b8", // slate-400
          faint: "#64748b", // slate-500
        },
        border: {
          DEFAULT: "#334155", // slate-700
        },
        brand: {
          DEFAULT: "#3b82f6", // blue-500
          hover: "#2563eb", // blue-600
          soft: "rgba(59,130,246,0.15)",
        },
        // Status accents for glanceable urgency.
        live: "#22c55e", // green-500 — in progress
        soon: "#f59e0b", // amber-500 — upcoming
        done: "#64748b", // slate-500 — completed
        danger: "#ef4444", // red-500
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.25)",
        sheet: "0 -8px 32px rgba(0,0,0,0.5)",
      },
      keyframes: {
        "pulse-ring": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(245,158,11,0.5)" },
          "50%": { boxShadow: "0 0 0 6px rgba(245,158,11,0)" },
        },
        "slide-up": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.8s ease-in-out infinite",
        "slide-up": "slide-up 0.25s cubic-bezier(0.16,1,0.3,1)",
        "fade-in": "fade-in 0.2s ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config;
