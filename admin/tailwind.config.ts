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
          primary: '#344B3C',
          'primary-hover': '#283C2F',
          'primary-soft': '#EAF0EB',
          sidebar: '#283C2F',
          'sidebar-active': '#47614E',
          'sidebar-text': '#F2F4F1',
          'sidebar-muted': '#A5B6A7',
          accent: '#B87957',
          'warm-ivory': '#F8F5EF',
          'dashboard-bg': '#F6F7F4',
          surface: '#FFFFFF',
          'surface-muted': '#F1F3EF',
          border: '#E8DFD1',
          'neutral-border': '#DFE4DC',
          'text-primary': '#252823',
          'text-secondary': '#746B60',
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
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        md: '8px',
        lg: '10px',
        xl: '12px',
      },
    },
  },
  plugins: [],
};

export default config;
