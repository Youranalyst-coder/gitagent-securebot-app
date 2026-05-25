import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        dark: { 900: "#0d1117", 800: "#161b22", 700: "#21262d", 600: "#30363d" },
        accent: {
          green: "#3fb950",
          red: "#f85149",
          orange: "#d29922",
          blue: "#58a6ff",
          purple: "#bc8cff",
        },
      },
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
