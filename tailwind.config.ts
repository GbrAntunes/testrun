import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
        sans: ['DM Sans', 'sans-serif'],
      },
      colors: {
        // CSS variable based (shadcn compat)
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        border: {
          DEFAULT: 'hsl(var(--border))',
          strong: '#ccc9c1',
        },
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        // App colors
        primary: {
          DEFAULT: '#ff6002',
          hover: '#e55500',
          subtle: '#fff1ea',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: '#005f73',
          hover: '#004d5e',
          subtle: '#e8f4f7',
          foreground: '#ffffff',
        },
        sidebar: {
          DEFAULT: '#161718',
          hover: '#222426',
          active: '#1e1f21',
          border: '#2a2c2e',
        },
        surface: {
          DEFAULT: '#ffffff',
          alt: '#faf8f5',
          muted: '#f5f3ef',
        },
        status: {
          passed: '#22c55e',
          'passed-bg': '#f0fdf4',
          'passed-border': '#bbf7d0',
          failed: '#ef4444',
          'failed-bg': '#fef2f2',
          'failed-border': '#fecaca',
          progress: '#f59e0b',
          'progress-bg': '#fffbeb',
          'progress-border': '#fde68a',
          blocked: '#64748b',
          'blocked-bg': '#f8fafc',
          'blocked-border': '#e2e8f0',
          waiting: '#8b5cf6',
          'waiting-bg': '#f5f3ff',
          'waiting-border': '#ddd6fe',
          finished: '#005f73',
          'finished-bg': '#e8f4f7',
          'finished-border': '#a7d4de',
        },
      },
      borderRadius: {
        lg: '0.625rem',
        md: '0.5rem',
        sm: '0.375rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [animate],
}

export default config
