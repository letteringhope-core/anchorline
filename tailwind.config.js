/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#12213A',
          light: '#1C2E4A',
          soft: '#2F4256',
        },
        rope: {
          DEFAULT: '#E8DCC8',
          dark: '#D8C7A8',
          light: '#F3ECDD',
        },
        brass: {
          DEFAULT: '#B8933E',
          light: '#D4B268',
          dark: '#8E7130',
        },
        sail: '#FAF8F4',
        deep: '#22392F',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        'rope-texture': "repeating-linear-gradient(135deg, rgba(18,33,58,0.03) 0px, rgba(18,33,58,0.03) 2px, transparent 2px, transparent 8px)",
      },
    },
  },
  plugins: [],
}
