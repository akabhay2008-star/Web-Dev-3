/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50: '#fdf2f6',
          100: '#fce7f0',
          200: '#fbcfe2',
          300: '#f8a6ca',
          400: '#f06da5',
          500: '#db2777',
          600: '#9f1239',
          700: '#881337',
          800: '#6b0f2b',
          900: '#4c0519',
        },
        obsidian: {
          900: '#120d14',
          800: '#1d1520',
          700: '#2a1f2e',
        },
      },
    },
  },
  plugins: [],
};
