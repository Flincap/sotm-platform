/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Colours and fonts from the ASO designer guide 2027
      colors: {
        navy: { DEFAULT: '#0A1430', mute: '#4B5470' },
        sun: '#FFC93C', // Yellow
        sharp: '#2A35FF', // Sharp blue
        page: '#F6F6F3',
      },
      fontFamily: {
        sans: ['"Figtree Variable"', 'system-ui', 'sans-serif'],
        bebas: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        news: ['"Newsreader Variable"', 'Georgia', 'serif'],
        stretch: ['"Anybody Variable"', 'Impact', 'sans-serif'],
      },
      maxWidth: {
        site: '76rem',
      },
    },
  },
  plugins: [],
}
