/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ledger: {
          bg: '#f7f7f5',
          surface: '#ffffff',
          raised: '#f1f1ee',
          subtle: '#ecece8',
        },
        ink: {
          primary: '#161614',
          secondary: '#52524c',
          muted: '#71716a',
        },
        hairline: 'rgba(22, 22, 20, 0.09)',
        accent: {
          DEFAULT: '#14532d',
          hover: '#0f3f22',
          soft: '#edf5f0',
          ink: '#166534',
        },
        signal: {
          positive: '#15803d',
          positiveSoft: '#edf7f0',
          caution: '#a16207',
          cautionSoft: '#faf5e6',
          risk: '#b91c1c',
          riskSoft: '#fbeeee',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(22, 22, 20, 0.04)',
        popover: '0 8px 24px rgba(22, 22, 20, 0.08)',
      },
      transitionTimingFunction: {
        ledger: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'enter': 'enter 0.32s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      keyframes: {
        enter: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
