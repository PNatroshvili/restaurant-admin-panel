import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:       '#0A0E1A',
        surface:  '#111827',
        elevated: '#1A2235',
        border:   '#1F2937',
        primary:  '#00B67A',
        primaryL: 'rgba(0,182,122,0.12)',
        success:  '#00C896',
        warning:  '#F59E0B',
        error:    '#EF4444',
        text:     '#F9FAFB',
        muted:    '#6B7280',
        secondary:'#9CA3AF',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};

export default config;
