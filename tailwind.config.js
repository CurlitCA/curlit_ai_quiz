/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#771473',
          50: '#f5e8f4',
          100: '#ead1e9',
          200: '#d5a3d3',
          300: '#c075bd',
          400: '#ab47a7',
          500: '#771473',
          600: '#5f1059',
          700: '#470c43',
          800: '#2f082d',
          900: '#170417',
        },
        secondary: {
          DEFAULT: '#FBAD18',
          50: '#fff8eb',
          100: '#fff0d6',
          200: '#ffe1ad',
          300: '#ffd284',
          400: '#ffc35b',
          500: '#FBAD18',
          600: '#c98a13',
          700: '#97680e',
          800: '#654509',
          900: '#322305',
        },
      },
    },
  },
  plugins: [],
}

