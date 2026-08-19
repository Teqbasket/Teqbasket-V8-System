import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        headline: ['Space Grotesk', 'sans-serif'],
        mono: ['Source Code Pro', 'monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        
        /* CENTRAL APN BRAND NODES */
        'apn-navy': 'hsl(var(--apn-navy))',
        'apn-cyan': 'hsl(var(--apn-cyan))',
        'apn-lime': 'hsl(var(--apn-lime))',

        /* DERIVED SEMANTIC TOKENS */
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },
        info: {
          DEFAULT: 'hsl(var(--info))',
          foreground: 'hsl(var(--info-foreground))',
        },
        warning: {
          DEFAULT: 'hsl(var(--warning))',
          foreground: 'hsl(var(--warning-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        
        /* APN DESIGN SYSTEM EXTENSIONS */
        surface: 'hsl(var(--surface))',
        text: 'hsl(var(--foreground))',
        focus: 'hsl(var(--ring))',
        glass: {
          border: 'hsl(var(--glass-border))',
          shadow: 'hsl(var(--glass-shadow))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        xl: 'calc(var(--radius) + 0.5rem)',
        '2xl': 'calc(var(--radius) + 1rem)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-out-down': {
          '0%': { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(20px)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'liquid': {
          '0%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '33%': { transform: 'translate3d(10px, -10px, 0) scale(1.05)' },
          '66%': { transform: 'translate3d(-10px, 10px, 0) scale(0.95)' },
          '100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
        },
        'ambient-drift': {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(2%, -2%, 0)' },
          '100%': { transform: 'translate3d(0, 0, 0)' },
        },
        'shine-pass': {
          '0%': { transform: 'translate3d(-100%, 0, 0) skewX(-20deg)', opacity: '0' },
          '20%': { opacity: '0.3' },
          '40%': { transform: 'translate3d(200%, 0, 0) skewX(-20deg)', opacity: '0' },
          '100%': { transform: 'translate3d(200%, 0, 0) skewX(-20deg)', opacity: '0' },
        },
        'gradient-text': {
          '0%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
          '100%': { 'background-position': '0% 50%' },
        }
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.5s ease-out forwards',
        'fade-out-down': 'fade-out-down 0.3s ease-in forwards',
        'scale-in': 'scale-in 0.2s ease-out forwards',
        'liquid': 'liquid 35s ease-in-out infinite',
        'ambient-drift': 'ambient-drift 40s ease-in-out infinite',
        'shine-pass': 'shine-pass 12s ease-in-out infinite',
        'gradient-text': 'gradient-text 10s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;