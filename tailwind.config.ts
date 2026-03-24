import type { Config } from "tailwindcss";

const config: Config = {
  content: {
    fontFamily: {
      heading: ["var(--font-heading)", "Poppins", "sans-serif"],
      body: ["var(--font-body)", "Inter", "sans-serif"],
    },
    colors: {
      // Primary Colors
      primary: {
        DEFAULT: "#14B8A7",
        dark: "#0D9485",
        light: "#5EEAD4",
        foreground: "#FFFFFF",
      },
      // Accent Colors
      accent: {
        DEFAULT: "#F97316",
        hover: "#EA580C",
        light: "#FDBA74",
        foreground: "#FFFFFF",
      },
      // Warm Gold
      gold: {
        DEFAULT: "#D4A574",
        dark: "#B2900",
        light: "#F59E0B",
        foreground: "#FFFFFF",
      },
      // Neutral Colors
      gray: {
        50: "#F9FAFB",
        100: "#F3F4F6",
        200: "#E5E7EB",
        300: "#D1D5DB",
        400: "#9CA3AF",
        500: "#6B7280",
        600: "#4B5563",
        700: "#374151",
        800: "#1F2937",
        900: "#111827",
        950: "#0A0A1F",
      },
      // Semantic Colors
      success: {
        DEFAULT: "#10B981",
        dark: "#059669",
        light: "#D1FAE5",
        foreground: "#FFFFFF",
      },
      warning: {
        DEFAULT: "#FBBF24",
        dark: "#F59E0B",
        light: "#FEF9C3",
        foreground: "#1F2937",
      },
      error: {
        DEFAULT: "#EF4444",
        dark: "#DC2626",
        light: "#FCA5A5",
        foreground: "#FFFFFF",
      },
      info: {
        DEFAULT: "#3B82F6",
        dark: "#2563EB",
        light: "#93C5FD",
        foreground: "#FFFFFF",
      },
    },
    extend: {
    },
  plugins: {
    require("tailwindcss-animate"),
  },
};

export default config;
