import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // CM Smart Dark Theme
        'bg-dark': '#0A0A0C',
        'bg-card': '#14141A',
        'border-dark': '#24242C',
        'accent-red': '#FF2B3D',
        'text-primary': '#FFFFFF',
        'text-secondary': '#8A8A93',
        'text-tertiary': '#5A5A61',
      },
      fontFamily: {
        'space-grotesk': 'var(--font-space-grotesk)',
        'inter': 'var(--font-inter)',
        'jetbrains-mono': 'var(--font-jetbrains-mono)',
      },
      backgroundImage: {
        'scan-line': 'linear-gradient(90deg, transparent, rgba(255, 43, 61, 0.3), transparent)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': {
            opacity: '0',
            transform: 'translateY(30px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        'scan': {
          '0%': {
            backgroundPosition: '-1000px 0',
          },
          '100%': {
            backgroundPosition: '1000px 0',
          },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.6s ease-out',
        'scan': 'scan 2s linear infinite',
      },
    },
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
  },
  plugins: [],
};

export default config;
