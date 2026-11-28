import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FBF8F4",
        sand: "#EFE7DD",
        ink: "#2A2430",
        muted: "#6E6573",
        iris: { DEFAULT: "#5E4B8B", dark: "#4A3A70", light: "#EDE8F5" },
        line: "#E3DAD0",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
