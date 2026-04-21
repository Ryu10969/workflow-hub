import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        slateNavy: '#1E293B',
        slateInk: '#334155',
        accentDone: '#27AE60',
        accentProgress: '#2F80ED',
        accentDelayed: '#EB5757',
        accentTodo: '#D9D9D9',
        accentOnHold: '#64748B',
        accentWarn: '#F59E0B',
      },
      boxShadow: {
        soft: '0 6px 18px rgba(0,0,0,0.35)',
      },
    },
  },
  plugins: [],
} satisfies Config

