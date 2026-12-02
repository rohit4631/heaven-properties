import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        'background-alt': '#F7F7F7',
        'muted-bg': '#F3F3F3',
        primary: {
          DEFAULT: '#111111', // Primary black
          50: '#F9F9F9',
          100: '#F3F3F3',
          200: '#EAEAEA',
          500: '#303030',
          700: '#242424',
          800: '#1A1A1A',
          900: '#111111',
        },
        secondary: {
          DEFAULT: '#242424',
          dark: '#1A1A1A',
          light: '#333333',
        },
        charcoal: {
          DEFAULT: '#171717', // Main text
          700: '#242424',
          800: '#171717',
          900: '#111111',
        },
        muted: {
          DEFAULT: '#777777', // Secondary text
          light: '#999999',
          dark: '#555555',
        },
        border: {
          DEFAULT: '#EAEAEA',
          dark: '#D5D5D5',
          subtle: '#F0F0F0',
        },
      },
      borderRadius: {
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
        '3xl': '28px',
        'full': '9999px',
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.04), 0 2px 6px -1px rgba(0, 0, 0, 0.02)',
        'card': '0 10px 30px -4px rgba(0, 0, 0, 0.06), 0 4px 8px -2px rgba(0, 0, 0, 0.02)',
        'hover': '0 20px 40px -6px rgba(0, 0, 0, 0.09), 0 8px 16px -4px rgba(0, 0, 0, 0.04)',
        'dropdown': '0 12px 36px -4px rgba(0, 0, 0, 0.12)',
        'search': '0 20px 50px -10px rgba(0, 0, 0, 0.12)',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
