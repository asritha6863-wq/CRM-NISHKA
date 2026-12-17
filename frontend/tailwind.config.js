/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary colour: NISHKA maroon. Primary buttons, links,
        // active items and focus rings use `brand-*`.
        brand: {
          50:  '#fbf3f5',
          100: '#f6e4e9',
          200: '#edc6d0',
          300: '#df9aab',
          400: '#cc6680',
          500: '#b23a5a',
          600: '#8f2443',   // primary
          700: '#731a36',   // primary hover
          800: '#5c142b',
          900: '#4a1024',
          950: '#2e0915',
        },
        // Header and menu panel
        nav:    { DEFAULT: '#4a1024', 50: '#f7eef0' },
        accent: '#c0264b',   // section headings in menus
        gold:   '#b8862b',   // menu icons and panel border
        canvas: '#f5f1f0',   // page background
      },
      fontFamily: {
        sans: ['Mukta', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'brand': '0 1px 2px 0 rgba(143, 36, 67, 0.25)',
        'soft':  '0 2px 12px -2px rgba(17, 24, 39, 0.06)',
        'card':  '0 1px 3px 0 rgba(0,0,0,.06), 0 1px 2px -1px rgba(0,0,0,.06)',
        'card-hover': '0 4px 16px -4px rgba(0,0,0,.12)',
      },
    },
  },
  plugins: [],
};