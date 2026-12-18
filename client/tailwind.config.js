const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './context/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'), surface: c('surface'), ink: c('ink'), muted: c('muted'), line: c('line'),
        primary: c('primary'), red: c('red'), gold: c('gold'), teal: c('teal'), blue: c('blue'),
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        hand: ['var(--font-hand)', 'cursive'],
      },
      boxShadow: {
        pop: '0 12px 30px -14px rgb(var(--ink) / .28)',
        'pop-sm': '0 5px 16px -8px rgb(var(--ink) / .22)',
        'pop-lg': '0 18px 42px -16px rgb(var(--ink) / .32)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        wiggle: { '0%,100%': { transform: 'rotate(0)' }, '20%': { transform: 'rotate(-14deg)' }, '40%': { transform: 'rotate(12deg)' }, '60%': { transform: 'rotate(-8deg)' }, '80%': { transform: 'rotate(6deg)' } },
        floaty: { '0%,100%': { transform: 'translateY(0) rotate(var(--r, 0deg))' }, '50%': { transform: 'translateY(-8px) rotate(var(--r, 0deg))' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: '0' }, '70%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        wiggle: 'wiggle 1.1s ease-in-out infinite',
        floaty: 'floaty 4s ease-in-out infinite',
        pop: 'pop .35s ease-out both',
      },
    },
  },
  plugins: [],
};
