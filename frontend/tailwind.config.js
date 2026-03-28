/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'fs-bg': '#F8FAFB',
        'fs-surface': '#FFFFFF',
        'fs-elevated': '#F0FDF4',
        'fs-green': '#16A34A',
        'fs-green-light': '#DCFCE7',
        'fs-green-dark': '#14532D',
        'fs-green-mid': '#15803D',
        'fs-blue': '#2563EB',
        'fs-gold': '#D97706',
        'fs-text': '#0F172A',
        'fs-text-2': '#334155',
        'fs-muted': '#64748B',
        'fs-border': '#E2E8F0',
        'fs-border-green': '#BBF7D0',
        'fs-success': '#16A34A',
        'fs-warning': '#D97706',
        'fs-danger': '#DC2626',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(32px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseGreen: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.45s ease-out',
        'scale-in': 'scaleIn 0.35s ease-out',
        'pulse-green': 'pulseGreen 1.5s ease-in-out infinite',
        'marquee': 'marquee 30s linear infinite',
      },
    },
  },
  plugins: [],
}
