/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#09090A',
        surface1: '#111113',
        surface2: '#18181A',
        border: '#252527',
        gold: '#C8922A',
        'gold-light': '#E0A840',
        primary: '#E6E2DA',
        dim: '#7A7670',
        faint: '#353537',
        success: '#4DB87A',
        danger: '#D95555',
        warn: '#D4A843',
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
