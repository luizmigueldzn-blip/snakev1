/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sc: {
          bg:        '#0A0B0D',
          surface:   '#0E1013',
          card:      '#111317',
          cardInner: '#171A1F',
          border:    '#1F232B',
          borderHi:  '#2C323C',
          green:     '#22C55E',
          greenDark: '#16A34A',
          greenGlow: '#4ADE80',
          greenMid:  '#15803D',
          text:      '#F2F5F7',
          muted:     '#98A2B3',
          dim:       '#626B7A',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Space Grotesk Variable"', '"Plus Jakarta Sans Variable"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'xs': '0 1px 2px rgba(0, 0, 0, 0.4)',
        'green-sm': '0 0 12px rgba(34, 197, 94, 0.25)',
        'green-md': '0 0 24px rgba(34, 197, 94, 0.3)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.35)',
        'card-subtle': '0 2px 12px rgba(0, 0, 0, 0.25)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-up': 'fade-up 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'toast-in': 'toast-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}