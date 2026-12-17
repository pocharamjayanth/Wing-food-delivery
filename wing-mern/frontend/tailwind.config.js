/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "light-primary": "#260900",
        "light-primary-hover": "#3D1405",
        "light-on-primary": "#FCF9F2",
        "light-secondary": "#3F6A00",
        "light-secondary-container": "#AEF35E",
        "light-on-secondary-container": "#1E3500",
        "light-surface": "#FCF9F2",
        "light-surface-container-low": "#F5F1E8",
        "light-surface-container": "#EFEADF",
        "light-surface-container-high": "#E8E2D5",
        "light-outline-variant": "#DED6C8",
        "light-outline": "#B5ABA0",
        "light-on-surface": "#260900",
        "light-on-surface-variant": "#6B5D54",
        "light-error": "#B3261E",
        "light-error-container": "#F9DEDC",
      },
      fontFamily: {
        display: ["Manrope", "sans-serif"],
        sans: ["Instrument Sans", "sans-serif"],
        mono: ["Source Code Pro", "monospace"],
      },
    },
  },
  plugins: [],
};