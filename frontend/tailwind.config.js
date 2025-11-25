/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#008751', // Ethiopian Flag Green
        secondary: '#FCDD09', // Ethiopian Flag Yellow
        accent: '#DA121A', // Ethiopian Flag Red
      }
    },
  },
  plugins: [],
}
