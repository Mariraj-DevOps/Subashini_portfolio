/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#0C0717',
        plum: '#1A1128',
        blush: '#F4A6C6',
        lilac: '#B8A4F4',
        star: '#E8C98E',
        mist: '#F6F2FA', // main text (brighter)
        haze: '#C9BFDA', // secondary text (brighter)
      },
     fontFamily: {
        anta: ['"Anta"', 'sans-serif'],
   arthead: ['"Arthead FREE"', 'sans-serif'],
  avegas: ['"Avegas Royale"', 'sans-serif'],
  beckman: ['"Beckman"', 'sans-serif'],
  deserta: ['"Deserta"', 'serif'],
  kuban: ['"Kuban Pro"', 'sans-serif'],
  melete: ['"Melete"', 'sans-serif'],
  prata: ['"Prata"', 'serif'],
  quanta: ['"Quanta Grotesk Pro"', 'sans-serif'],
    },
    },
  },
  
  plugins: [],
};
