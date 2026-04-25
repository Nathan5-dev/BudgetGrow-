/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'budget-dark': '#0d1117',
        'budget-darker': '#0a0d12',
        'budget-primary': '#4ade80',
        'budget-secondary': '#8b5cf6',
        'budget-card': 'rgba(255, 255, 255, 0.03)',
        'budget-border': 'rgba(255, 255, 255, 0.08)',
      },
      fontFamily: {
        'sans': ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
