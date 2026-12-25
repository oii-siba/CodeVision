/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Bengali', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        brand: {
          orange: '#FF7A00',
          purple: '#7C3AED',
          navy: '#101828',
          lavender: '#E5E7F5',
          surface: '#F8F9FC',
        },
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(16, 24, 40, 0.06), 0 2px 8px -2px rgba(124, 58, 237, 0.05)',
        card: '0 8px 30px rgba(16, 24, 40, 0.06)',
        glow: '0 8px 24px -4px rgba(255, 122, 0, 0.25), 0 4px 14px -2px rgba(124, 58, 237, 0.25)',
      },
    },
  },
  plugins: [],
};
