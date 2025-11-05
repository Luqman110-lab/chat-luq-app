/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#075E54',
        'primary-light': '#128C7E',
        secondary: '#25D366',
        'chat-bg': '#ECE5DD',
        'sent-bubble': '#DCF8C6',
        'received-bubble': '#FFFFFF',
      },
    },
  },
  plugins: [],
};
