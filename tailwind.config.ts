import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base "medianoche editorial": navy casi negro, baja saturación → seriedad y foco.
        ink: "#0a1220",
        panel: "#111b2c",
        panel2: "#18243a",
        line: "#26344c",
        muted: "#93a3bf",
        // Oro metálico apagado como único acento (premium, no amarillo caramelo).
        accent: "#d8b46a",
        // Tricolor patrio en tonos desaturados, solo para detalles finos.
        flag: {
          yellow: "#d4af5c",
          blue: "#2c4a86",
          red: "#a9434d",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.7)" },
        },
        flash: {
          "0%": { backgroundColor: "rgba(255,210,63,0.25)" },
          "100%": { backgroundColor: "transparent" },
        },
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        pulseDot: "pulseDot 1.4s ease-in-out infinite",
        flash: "flash 1.2s ease-out",
        riseIn: "riseIn 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
