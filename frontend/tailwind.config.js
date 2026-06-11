export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: {
            DEFAULT: '#2563EB',
            dark: '#1D4ED8',
          },
          secondary: {
            sky: '#0EA5E9',
            teal: '#14B8A6',
          },
          accent: {
            green: '#22C55E',
            amber: '#F59E0B',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
