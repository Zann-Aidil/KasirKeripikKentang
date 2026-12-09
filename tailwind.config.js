/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF8F3',
        sand: '#F3EDE2',
        ink: '#1F1A14',
        charcoal: '#595146',
        umber: '#5C3414',
        chili: '#A82B13',
        clayborder: '#7D7265',
      },
    },
  },
  plugins: [],
};
