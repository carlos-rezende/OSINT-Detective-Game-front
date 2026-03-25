/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        hacker: {
          bg: '#0a0a0f',
          card: '#12121a',
          border: '#1e2a3a',
          green: 'var(--hacker-green, #00ff88)',
          cyan: 'var(--hacker-cyan, #00d4ff)',
          purple: '#a855f7',
          red: '#ff4757'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      animation: {
        'glitch': 'glitch 0.3s ease infinite',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      },
      keyframes: {
        glitch: {
          '0%': { transform: 'translate(0)' },
          '33%': { transform: 'translate(-2px, 2px)' },
          '66%': { transform: 'translate(2px, -2px)' },
          '100%': { transform: 'translate(0)' }
        }
      }
    }
  },
  plugins: []
};
