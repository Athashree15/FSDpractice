/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        sakura: {
          light: "#ffe6f2",
          DEFAULT: "#ffb7c5",
          dark: "#ff6f91"
        }
      },
      boxShadow: {
        sakura: "0 10px 25px rgba(255, 183, 197, 0.6)"
      }
    }
  },
  plugins: []
}
