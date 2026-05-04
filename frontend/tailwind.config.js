/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        black: 'rgb(var(--color-black) / <alpha-value>)',
        white: 'rgb(var(--color-white) / <alpha-value>)',
        'neo-bg': 'var(--color-bg)',
        'neo-panel': 'var(--color-surface)',
        'navy-dark': '#21222D',
        'soft-purple': '#958CE8',
        'light-blue': '#ACD1FD',
        'navy-gray': '#DBDBE5',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
