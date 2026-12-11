import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    "./lib/*.{js,ts}"
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        neutral: {
          50: "#fafafb",
          100: "#f3f3f5",
          200: "#e5e5ea",
          300: "#d1d1d8",
          400: "#9e9ea8",
          500: "#71717b",
          600: "#53535c",
          700: "#3c3c44",
          800: "#2b2b32",
          900: "#1d1d23",
          950: "#16161b",
        },
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgb(249 115 22 / 0.25), 0 8px 24px -8px rgb(249 115 22 / 0.45)",
        lift: "0 1px 2px rgb(16 16 24 / 0.04), 0 12px 32px -16px rgb(16 16 24 / 0.22)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        pop: {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.3)" },
          "100%": { transform: "scale(1)" },
        },
        burst: {
          "0%": { opacity: "1", transform: "translate(-50%, -50%) rotate(var(--angle)) translateY(0) scale(1)" },
          "100%": { opacity: "0", transform: "translate(-50%, -50%) rotate(var(--angle)) translateY(-18px) scale(0.4)" },
        },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        "progress-bar": {
          "0%": { transform: "translateX(-100%) scaleX(0.3)" },
          "50%": { transform: "translateX(0%) scaleX(0.6)" },
          "100%": { transform: "translateX(100%) scaleX(0.3)" },
        },
        flicker: {
          "0%, 100%": { transform: "scale(1) rotate(-3deg)", opacity: "1" },
          "50%": { transform: "scale(1.12) rotate(3deg)", opacity: "0.85" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "word-in": {
          from: { opacity: "0", transform: "translateY(0.4em)", filter: "blur(4px)" },
          to: { opacity: "1", transform: "translateY(0)", filter: "blur(0)" },
        },
        float: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        travel: { "0%": { left: "0%", opacity: "0" }, "10%, 90%": { opacity: "1" }, "100%": { left: "100%", opacity: "0" } },
        "key-press": {
          "0%, 70%, 100%": { transform: "translateY(0)", boxShadow: "0 3px 0 0 rgb(0 0 0 / 0.12)" },
          "78%": { transform: "translateY(2px)", boxShadow: "0 1px 0 0 rgb(0 0 0 / 0.12)" },
        },
        "slide-in-right": { from: { opacity: "0", transform: "translateX(16px)" }, to: { opacity: "1", transform: "translateX(0)" } },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.3s ease-out both",
        "scale-in": "scale-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) both",
        pop: "pop 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        burst: "burst 0.6s ease-out forwards",
        shimmer: "shimmer 1.6s infinite",
        "progress-bar": "progress-bar 1.1s ease-in-out infinite",
        flicker: "flicker 1.6s ease-in-out infinite",
        "gradient-x": "gradient-x 6s ease infinite",
        marquee: "marquee 32s linear infinite",
        "word-in": "word-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 4s ease-in-out infinite",
        travel: "travel 2.4s ease-in-out infinite",
        "key-press": "key-press 2.4s ease-in-out infinite",
        "slide-in-right": "slide-in-right 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config