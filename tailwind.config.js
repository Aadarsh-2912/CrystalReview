/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // Tight radii everywhere for a sharper look.
    borderRadius: { none: '0', sm: '2px', DEFAULT: '4px', md: '5px', lg: '6px', xl: '6px', '2xl': '8px', full: '9999px' },
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        brand: {
          50: '#f0f5fa', 100: '#dde8f3', 200: '#bdd1e7', 300: '#8fb0d4', 400: '#5a88bb',
          500: '#1f5c99', 600: '#184c80', 700: '#143f6a', 800: '#113356', 900: '#0d2440',
        },
      },
    },
  },
  plugins: [],
};
