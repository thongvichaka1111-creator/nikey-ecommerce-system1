import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0E0E0E", paper: "#F7F7F3", accent: "#059669",
        muted: "#6B7280", line: "#E5E5E0",
      },
      fontFamily: {
        sans: ["Archivo", "Kantumruy Pro", "system-ui", "sans-serif"],
        khmer: ["Kantumruy Pro", "Archivo", "sans-serif"],
      },
      maxWidth: { container: "1280px" },
    },
  },
  plugins: [],
} satisfies Config;
