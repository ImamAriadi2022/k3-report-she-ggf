/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#0D683F',
        'brand-hover': '#094E2F',
        'bg-canvas': '#F5F7FA',
        'bg-card': '#FFFFFF',
        'text-heading': '#111827',
        'text-muted': '#8A94A6',
        'border-input': '#E2E8F0',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
