import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens mapped from CSS variables
        bg: "var(--bg)",
        surface: "var(--surface)",
        surface2: "var(--surface2)",
        border: "var(--border)",
        text: {
          DEFAULT: "var(--text)",
          muted: "var(--muted)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primaryHover)",
        },
        accent: "var(--accent)",
        // Legacy support
        background: "var(--bg)",
        foreground: "var(--text)",
        success: "var(--success)",
        danger: "var(--danger)",
      },
      backgroundImage: {
        "grad-primary": "var(--grad-primary)",
        "grad-accent": "var(--grad-accent)",
        "grad-hero": "var(--grad-hero)",
        "grad-divider": "var(--grad-divider)",
      },
      boxShadow: {
        "premium": "0 10px 25px rgba(31,26,22,0.18)",
        "card-hover": "0 14px 35px rgba(31,26,22,0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
