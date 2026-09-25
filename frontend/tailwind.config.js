/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        charcoal: {
          950: '#070a10',
          900: '#0b0f17',
          850: '#0e1422',
          800: '#131b2e',
          750: '#182238',
          700: '#1f2b46',
          600: '#2c3c61',
        },
        dark: {
          950: '#070a10',
          900: '#0b0f17',
          850: '#0e1422',
          800: '#131b2e',
          750: '#182238',
          700: '#1f2b46',
          600: '#2c3c61',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        severity: {
          critical: '#ef4444',
          high: '#f97316',
          medium: '#f59e0b',
          low: '#38bdf8',
          info: '#10b981',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
