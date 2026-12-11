/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#0D683F',
        'brand-hover': '#094E2F',
        'brand-accent': '#84B819',
        'brand-soft': '#F3F6F1',
        'bg-canvas': '#F3F6F1',
        'bg-card': 'rgba(255, 255, 255, 0.52)',
        'text-heading': '#182018',
        'text-muted': '#6E756F',
        'border-input': '#DDE5DB',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
