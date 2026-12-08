/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#A78BFA',
        secondary: '#F0ABFC',
        accent: '#FFB6D9',
        ink: '#25213A',
        surface: '#FAF8FF',
        lilac: {
          50: '#FAF8FF',
          100: '#F3F0FF',
          200: '#E9E3FF',
          300: '#D8CCFF',
          400: '#C4B0FD',
          500: '#A78BFA',
          600: '#8B6AE8',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(167, 139, 250, 0.12)',
        glow: '0 0 0 1px rgba(167,139,250,0.15), 0 12px 40px rgba(167,139,250,0.18)',
        bubble: '0 2px 12px rgba(37, 33, 58, 0.06)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 1s infinite',
        wiggle: 'wiggle 1s ease-in-out infinite',
        pop: 'pop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'fade-up': 'fadeUp 0.5s ease-out both',
        shimmer: 'shimmer 2s linear infinite',
        blink: 'blink 1.2s ease-in-out infinite',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        pop: {
          '0%': { transform: 'scale(0.92)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        blink: {
          '0%, 90%, 100%': { transform: 'scaleY(1)' },
          '95%': { transform: 'scaleY(0.1)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      backgroundImage: {
        'grid-dots': 'radial-gradient(circle at 1px 1px, rgba(167,139,250,0.18) 1px, transparent 0)',
      },
    },
  },
  plugins: [],
}
