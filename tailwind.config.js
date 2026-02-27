/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#e8f4f8',
          100: '#d1e9f1',
          200: '#a3d3e3',
          300: '#75bdd5',
          400: '#47a7c7',
          500: '#1a8bb0',
          600: '#15708d',
          700: '#10546a',
          800: '#0a3847',
          900: '#051c23',
        },
        surface: {
          0: '#ffffff',
          50: '#f8f9fa',
          100: '#f1f3f5',
          200: '#e9ecef',
          300: '#dee2e6',
        },
        ink: {
          900: '#1a1d21',
          800: '#2d3239',
          700: '#404750',
          600: '#545c68',
          500: '#6b7685',
          400: '#8b95a5',
          300: '#b0b8c4',
        },
        status: {
          success: '#0f7b3f',
          'success-bg': '#e6f5ec',
          warning: '#b45309',
          'warning-bg': '#fef3c7',
          danger: '#c1272d',
          'danger-bg': '#fde8e8',
          info: '#1a8bb0',
          'info-bg': '#e8f4f8',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.06)',
        'card-hover': '0 2px 8px rgba(0,0,0,0.08)',
        'dropdown': '0 4px 16px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
};
