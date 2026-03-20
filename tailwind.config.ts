import type { Config } from 'tailwindcss'
const { theme } = require('./src/configs/theme')

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}'
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1440px'
      }
    },
    extend: {
      colors: {
        // 基础颜色
        background: theme.background,
        primary: theme.primary,
        secondary: theme.secondary,
        accent: theme.accent,
        
        // 文字颜色
        'text-primary': theme.text.primary,
        'text-secondary': theme.text.secondary,
        
        // 状态颜色
        'hover-primary': theme.hover.primary,
        'hover-accent': theme.hover.accent,
        border: theme.border,
        ring: theme.ring,
        muted: theme.muted,
        'accent-red': '#F87171',
        'accent-cyan': '#22D3EE',
        'accent-green': '#4ADE80',
        'section_grey_bg': '#f5f5f5',
        'section_green_bg': '#f0f7f0',
        'section_rate_bg': '#f2f2f2',
        // Peak 游戏相关颜色
        'deep-slate': '#4A5568',
        'sky-blue': '#3498DB',
        'vibrant-orange': '#F56565',
        'snow-white': '#F8F9FA',
        'charcoal': '#2D3748',
      },
    },
  },
  plugins: [require('@tailwindcss/typography'), require('tailwindcss-animate')]
} satisfies Config

export default config
