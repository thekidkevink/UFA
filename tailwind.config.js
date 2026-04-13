/** @type {import('tailwindcss').Config} */
export default {
  content: ["./client/index.html", "./client/src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ember: {
          50: "#fff4ec",
          100: "#ffe2cd",
          200: "#ffc59b",
          300: "#ffa568",
          400: "#ff7d3c",
          500: "#fb5616",
          600: "#e23b0c",
          700: "#bb260b",
          800: "#951f11",
          900: "#781d12"
        },
        flame: {
          900: "#1c0c0a"
        }
      },
      boxShadow: {
        glow: "0 20px 60px rgba(251, 86, 22, 0.18)"
      },
      fontFamily: {
        display: ["Bebas Neue", "sans-serif"],
        body: ["Manrope", "sans-serif"]
      }
    }
  },
  plugins: []
};

