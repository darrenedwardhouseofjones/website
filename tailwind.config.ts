import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)", "Poppins", "sans-serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#14B8A7",
          dark: "#0D9485",
          light: "#5EEAD4",
          foreground: "#FFFFFF",
        },
        accent: {
          DEFAULT: "#F97316",
          hover: "#EA580C",
          light: "#FDBA74",
          foreground: "#FFFFFF",
        },
        gold: {
          DEFAULT: "#D4A574",
          dark: "#B29055",
          light: "#F59E0B",
          foreground: "#FFFFFF",
        },
      },
    },
  },
  plugins: [],
};

export default config;
