/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './public/**/*.html',
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#1E3A2F',
          'primary-hover': '#142820',
          'primary-light': '#E8EFE8',
          'primary-dark': '#0F281E',
          gold: '#C5A059',
          'gold-hover': '#B38E46',
          'gold-light': '#FBF6EC',
          'gold-dark': '#8C6A2A',
          teal: '#2A5A44',
          cyan: '#3E7C60',
        },
        sanctuary: {
          bg: 'var(--bg-app)',
          surface: 'var(--bg-surface)',
          elevated: 'var(--bg-surface-elevated)',
          border: 'var(--border-subtle)',
          text: 'var(--text-primary)',
          muted: 'var(--text-muted)',
        },
      },
      fontFamily: {
        sans: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        arabic: ['Amiri Quran', 'Amiri', 'serif'],
        urdu: ['Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', 'serif'],
      },
    },
  },
  plugins: [],
};
