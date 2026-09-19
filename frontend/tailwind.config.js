/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0b0f19',
          800: '#111827',
          700: '#1f2937',
          600: '#374151',
        },
        pastel: {
          lavender: '#f5f0ff',
          mint: '#e6f9f2',
          peach: '#fff0ed',
          sky: '#eef8ff',
          butter: '#fffdf0',
          rose: '#fdeef2',
          card: 'rgba(255, 255, 255, 0.85)',
          border: 'rgba(216, 180, 254, 0.35)',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        severity: {
          critical: '#ef4444',
          high: '#f97316',
          medium: '#eab308',
          low: '#3b82f6',
          info: '#10b981',
        }
      },
    },
  },
  plugins: [],
};
