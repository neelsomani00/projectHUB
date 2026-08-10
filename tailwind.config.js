/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        // Base HUD surfaces
        bg: '#080a0f',
        bg2: '#0c0f16',
        surface: 'rgba(255,255,255,0.035)',
        'surface-hover': 'rgba(255,255,255,0.055)',
        border: 'rgba(255,255,255,0.10)',
        'border-soft': 'rgba(255,255,255,0.06)',
        ink: '#eef2f8',
        'ink-dim': '#8a95a8',
        'ink-faint': '#5a6376',
        // Status / accent system — add new statuses here (see src/lib/statuses.js)
        cyan: '#3fe0ff',
        magenta: '#ff4fd8',
        lime: '#9dff5c',
        amber: '#ffb84d',
        violet: '#a48bff',
        danger: '#ff5c72',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(63,224,255,0.35), 0 0 24px rgba(63,224,255,0.18)',
      },
      keyframes: {
        shake: {
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        beam: {
          '0%': { boxShadow: '0 0 0 2px #3fe0ff, 0 0 30px rgba(63,224,255,0.5)' },
          '100%': { boxShadow: 'none' },
        },
        pulse: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.35 },
        },
      },
      animation: {
        shake: 'shake 0.4s',
        beam: 'beam 0.4s ease',
        pulse: 'pulse 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
