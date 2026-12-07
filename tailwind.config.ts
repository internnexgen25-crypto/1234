import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        kailash: {
          950: "#0B0D17",
          900: "#121629",
          800: "#1B213D",
          700: "#28315A",
        },
        saffron: {
          300: "#FBD38D",
          400: "#F6AD55",
          500: "#ED8936",
          600: "#DD6B20",
        },
        sacred: {
          cream: "#FDF8F0",
          sand: "#F5ECE0",
          gold: "#D4AF37",
          rudraksha: "#6B3E26",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float-gentle": "floatGentle 6s ease-in-out infinite",
        "spin-slow": "spin 28s linear infinite",
      },
      keyframes: {
        floatGentle: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
