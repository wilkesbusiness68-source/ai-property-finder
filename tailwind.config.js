/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        primary: { DEFAULT: '#2563EB', hover: '#1D4ED8', light: '#EFF6FF', ring: '#BFDBFE' },
        pink:    { DEFAULT: '#EC4899', hover: '#DB2777', light: '#FDF2F8' },
        success: { DEFAULT: '#16A34A', light: '#F0FDF4', border: '#BBF7D0' },
        warning: { DEFAULT: '#CA8A04', light: '#FEFCE8', border: '#FDE68A' },
        danger:  { DEFAULT: '#EA580C', light: '#FFF7ED', border: '#FED7AA' },
        critical:{ DEFAULT: '#DC2626', light: '#FEF2F2', border: '#FECACA' },
        ink:     { DEFAULT: '#0F172A', secondary: '#64748B', tertiary: '#94A3B8' },
        surface: { DEFAULT: '#FAFAFA', elevated: '#FFFFFF', border: '#F0F0F0' },
        bdr:     { DEFAULT: '#F1F5F9', strong: '#E2E8F0' },
        divider: '#F8FAFC',
      },
      boxShadow: {
        card:         '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)',
        hover:        '0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
        active:       '0 0 0 2px rgba(37,99,235,0.12), 0 4px 12px rgba(0,0,0,0.08)',
        modal:        '0 20px 60px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.08)',
        blue:         '0 1px 3px rgba(37,99,235,0.3)',
        'blue-hover': '0 4px 12px rgba(37,99,235,0.3)',
        pink:         '0 1px 3px rgba(236,72,153,0.3)',
        'pink-hover': '0 4px 12px rgba(236,72,153,0.3)',
      },
      borderRadius: {
        card: '12px',
        btn:  '8px',
        pill: '20px',
        inner:'6px',
      },
      keyframes: {
        pulse_glow: {
          '0%, 100%': { boxShadow: '0 0 0 4px rgba(22,163,74,0.15)' },
          '50%':       { boxShadow: '0 0 0 8px rgba(22,163,74,0.08)' },
        },
        shimmer: {
          '0%, 100%': { opacity: 1 },
          '50%':       { opacity: 0.4 },
        },
      },
      animation: {
        glow:    'pulse_glow 2s ease-in-out infinite',
        shimmer: 'shimmer 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
