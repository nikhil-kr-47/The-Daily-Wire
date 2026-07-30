import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17191F",
        "ink-muted": "#5B6270",
        paper: "#F7F6F3",
        surface: "#FFFFFF",
        masthead: "#14213D",
        "masthead-muted": "#3C4A6B",
        accent: "#C1440E",
        "accent-soft": "#FCEEE7",
        border: "#E4E1DA",
        live: "#1F8A46",
        danger: "#D1293D",
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
        body: ["-apple-system", "system-ui", "Segoe UI", "sans-serif"],
      },
      maxWidth: {
        content: "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
