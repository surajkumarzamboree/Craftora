import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#344B3C',          // Forest green
          'primary-hover': '#283C2F',
          'primary-soft': '#EAF0EB',
          accent: '#B87957',           // Terracotta
          'accent-hover': '#9F6343',
          'accent-soft': '#FAF2ED',
          'warm-ivory': '#FAF9F6',     // Artisan canvas background
          sand: '#E8DFD1',             // Sand border/accent
          surface: '#FFFFFF',          // Card surface
          'surface-muted': '#F1F3EF',  // Muted card / table header
          border: '#E8DFD1',           // Soft warm border
          'text-primary': '#252823',   // Dark charcoal
          'text-secondary': '#746B60', // Warm secondary gray
          'text-muted': '#968D82',
        },
        state: {
          success: '#287A50',
          'success-soft': '#E8F4EC',
          warning: '#B7791F',
          'warning-soft': '#FFF4DE',
          error: '#B83D3D',
          'error-soft': '#FCECEC',
          info: '#3568A8',
          'info-soft': '#EAF1FA',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '10px',
        xl: '12px',
      },
    },
  },
  plugins: [],
};

export default config;
