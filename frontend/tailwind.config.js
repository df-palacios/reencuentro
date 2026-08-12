/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F4F6F3',
        surface: '#FFFFFF',
        ink: '#14231D',
        muted: '#5C6B63',
        line: '#DFE4DE',
        primary: {
          DEFAULT: '#0B6E5B',
          dark: '#084F42',
          light: '#E4F0EC',
        },
        busco: {
          DEFAULT: '#C2540A',
          light: '#FBEBDD',
        },
        encontre: {
          DEFAULT: '#1B4B66',
          light: '#E4EDF2',
        },
        resuelto: {
          DEFAULT: '#4B7F52',
          light: '#E8F1E7',
        },
      },
      fontFamily: {
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '6px',
      },
    },
  },
  plugins: [],
};
