/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Teal-green primary — Bangladesh-rooted, Stripe/Revolut-grade depth
        brand: {
          50: '#edfbf6',
          100: '#d3f5e9',
          200: '#aaead6',
          300: '#72d9bd',
          400: '#3cbf9f',
          500: '#19a386',
          600: '#0d836d',
          700: '#0c6859',
          800: '#0d5349',
          900: '#0c453e',
          950: '#042722',
        },
        // Gold accent — premium highlights, savings, rewards
        gold: {
          50: '#fdf9ec',
          100: '#faefc8',
          200: '#f4dd8d',
          300: '#eec559',
          400: '#e9af33',
          500: '#d4a13a',
          600: '#b67c1f',
          700: '#92591b',
          800: '#79461c',
          900: '#673a1b',
        },
        ink: {
          50: '#f6f8f8',
          100: '#eaf0ef',
          400: '#7d908c',
          500: '#5b6e6a',
          600: '#45554f',
          700: '#36433f',
          800: '#26302d',
          900: '#161c1b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(12, 69, 62, 0.04), 0 8px 24px -12px rgba(12, 69, 62, 0.18)',
        card: '0 1px 3px rgba(12, 69, 62, 0.05), 0 12px 32px -16px rgba(12, 69, 62, 0.22)',
        float: '0 8px 40px -12px rgba(12, 69, 62, 0.28)',
        glow: '0 0 0 1px rgba(255,255,255,0.5) inset, 0 20px 50px -20px rgba(13, 131, 109, 0.45)',
        'gold-glow': '0 10px 30px -10px rgba(212, 161, 58, 0.45)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #0d836d 0%, #0c6859 45%, #0c453e 100%)',
        'gold-gradient': 'linear-gradient(135deg, #eec559 0%, #d4a13a 100%)',
        'mesh': 'radial-gradient(at 0% 0%, rgba(25,163,134,0.10) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(212,161,58,0.10) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(13,131,109,0.08) 0px, transparent 50%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 2s infinite',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
