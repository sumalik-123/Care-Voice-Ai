/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FAF7F1",
        ink: "#26313A",
        teal: {
          DEFAULT: "#2F6E6E",
          dark: "#1F4C4C",
          light: "#DCEBEA",
        },
        amber: {
          DEFAULT: "#E3A857",
          dark: "#C98A32",
          light: "#FBEEDA",
        },
        emergency: {
          DEFAULT: "#C0453D",
          dark: "#963530",
          light: "#F8DEDC",
        },
        sage: "#7FA79A",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Atkinson Hyperlegible", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(38, 49, 58, 0.18)",
      },
    },
  },
  plugins: [],
};
