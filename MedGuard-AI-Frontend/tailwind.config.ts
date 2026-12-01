import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefaf7",
          100: "#d4f3ec",
          200: "#a9e6d9",
          300: "#74d2c1",
          400: "#40b8a7",
          500: "#229d8f",
          600: "#187e75",
          700: "#16655f",
          800: "#154f4c",
          900: "#143f3e",
          950: "#082625",
        },
        ink: {
          50: "#f5f7fa",
          100: "#e8edf3",
          200: "#cfd8e3",
          300: "#a9b7c9",
          400: "#7b8da5",
          500: "#5a6d86",
          600: "#46566d",
          700: "#394658",
          800: "#2a3342",
          900: "#18202c",
          950: "#0c121b",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        serif: ['"Iowan Old Style"', '"Palatino Linotype"', "Palatino", "Charter", "Georgia", "ui-serif", "serif"],
      },
      keyframes: {
        "fade-in": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        sweep: { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(250%)" } },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out both",
        float: "float 7s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
        sweep: "sweep 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
