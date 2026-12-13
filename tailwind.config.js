/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Custom palette: midnight workshop + candle gold, not generic blue/red
      colors: {
        midnight: {
          900: "#070b14",
          800: "#0b1220",
          700: "#101a2c",
          600: "#182540",
        },
        candle: {
          400: "#f3cd84",
          500: "#e8b65a",
          600: "#c9933a",
        },
        frost: {
          100: "#f7f5ef",
          200: "#eae6da",
        },
        elf: {
          practical: "#5fae73",
          sentimental: "#d98a8a",
          chaotic: "#b084e0",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        hand: ["var(--font-caveat)", "cursive"],
        sans: ["var(--font-geist)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(232, 182, 90, 0.25)",
      },
    },
  },
  plugins: [],
};
