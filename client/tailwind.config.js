/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { cream: '#F8F5EF', beige: '#E9DED0', cocoa: '#80634D', espresso: '#49382E', offwhite: '#FFFEFC', sage: '#A5AA91' },
      fontFamily: { serif: ['"Playfair Display"', 'Georgia', 'serif'], sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 8px 30px -12px rgba(73,56,46,.18)' },
    },
  },
  plugins: [],
};
