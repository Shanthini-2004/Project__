/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'fuel-blue': '#1e40af',
        'fuel-green': '#16a34a',
      },
    },
  },
  plugins: [],
}
