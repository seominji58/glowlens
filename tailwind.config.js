/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        sand: '#F3ECE2',
        rosegold: {
          DEFAULT: '#C68B77',
          hover: '#B07460',
          soft: '#F5E8E2',
        },
        sage: {
          DEFAULT: '#7D9B84',
          soft: '#EDF3EE',
          deep: '#4A6551',
        },
        charcoal: {
          DEFAULT: '#2C2623',
          secondary: '#6B6059',
          muted: '#9A8F87',
        },
        hairline: '#E8DFD5',
        terracotta: '#C75D5D',
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Noto Sans KR"', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans KR"', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 8px 24px rgba(44, 38, 35, 0.05)',
        soft: '0 4px 16px rgba(198, 139, 119, 0.09)',
      },
    },
  },
  plugins: [],
};
