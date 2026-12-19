/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          midnight: "#102A43",
          saffron: "#F5A34A",
          teal: "#19A7A0",
          cloud: "#F5F7FA",
          charcoal: "#263746",
          mint: "#DDF4ED",
          mintDark: "#0B6953",
          softGrey: "#E7EDF3",
          saffronDark: "#D88225",
          tealDark: "#11807A"
        }
      },
      fontFamily: {
        brand: ['"Plus Jakarta Sans"', 'sans-serif'],
        heading: ['Manrope', 'sans-serif'],
        sans: ['Inter', 'sans-serif']
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(16, 42, 67, 0.08)',
        cardHover: '0 12px 30px -4px rgba(16, 42, 67, 0.14)',
        elevated: '0 20px 40px -8px rgba(16, 42, 67, 0.2)'
      }
    },
  },
  plugins: [],
}
