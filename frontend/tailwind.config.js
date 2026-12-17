/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        wing: {
          primary: "#260900",
          "primary-hover": "#451A03",
          secondary: "#3F6A00",
          "secondary-soft": "#AEF35E",
          "secondary-text": "#1E3700",
          bg: "#FCF9F2",
          surface: "#FFFFFF",
          "surface-low": "#F6F3EC",
          "surface-mid": "#F1EEE7",
          border: "#D7C2BA",
          ink: "#1C1C18",
          muted: "#52443D",
          error: "#BA1A1A",
          "error-soft": "#FFDAD6",
        },
      },
      fontFamily: {
        headline: ['"Manrope"', "sans-serif"],
        body: ['"Instrument Sans"', "sans-serif"],
        mono: ['"Source Code Pro"', "monospace"],
      },
    },
  },
  plugins: [],
};