/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#041328',
          900: '#071D3B',
          800: '#0D2950',
          700: '#163765',
          100: '#E6ECF5',
        },
        gold: {
          700: '#A87512',
          600: '#8F620B',
          500: '#C9972B',
          400: '#D9AC4A',
          100: '#F9F1DC',
          50: '#FDF8EC',
        },
        ivory: '#FFFCF5',
        ink: '#172033',
        muted: '#596579',
        slatebg: '#F4F7FB',
      },
      fontFamily: {
        serif: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['Inter', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        panel: '20px',
      },
      boxShadow: {
        institutional: '0 4px 20px -2px rgba(7, 29, 59, 0.06), 0 2px 8px -2px rgba(7, 29, 59, 0.04)',
        elevated: '0 14px 36px -6px rgba(7, 29, 59, 0.12), 0 4px 12px -4px rgba(7, 29, 59, 0.06)',
        goldring: '0 8px 30px -6px rgba(201, 151, 43, 0.22)',
      },
      maxWidth: {
        container: '1280px',
      },
    },
  },
  plugins: [],
};
