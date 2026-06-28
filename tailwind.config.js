/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // IronWill brand palette — exact spec
        ink: {
          DEFAULT: "#0B0B0B",
          soft: "#0F0F0F",
          raised: "#161616",
        },
        card: "#161616",
        accent: {
          DEFAULT: "#00D4FF",
          dim: "#00A8CC",
          glow: "#5CE6FF",
        },
        secondary: {
          DEFAULT: "#00C16A",
          dim: "#009654",
          glow: "#3DE08F",
        },
        line: "rgba(255,255,255,0.08)",
        muted: "#B3B3B3",
        brand: {
          DEFAULT: "#0B0B0B",
          light: "#161616",
          dark: "#050505",
        },
      },
      fontFamily: {
        display: ["Bebas Neue", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0,0,0,0.45)",
        "glow-accent": "0 0 40px -8px rgba(0,212,255,0.45)",
        "glow-secondary": "0 0 40px -8px rgba(0,193,106,0.45)",
        premium: "0 25px 50px -12px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        "radial-fade":
          "radial-gradient(circle at 50% 0%, rgba(0,212,255,0.10), transparent 60%)",
        "grain-overlay":
          "linear-gradient(180deg, rgba(11,11,11,0) 0%, rgba(11,11,11,0.9) 100%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fade-in 1s ease forwards",
        float: "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 3s ease-in-out infinite",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
