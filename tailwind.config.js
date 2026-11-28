/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,html}",
    "./index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          deep: '#0f0f10',
          bg: '#141415',
          card: '#19191b',
          raised: '#232325',
          hover: '#2a2a2d',
        },
        ink: {
          primary: '#ededed',
          secondary: '#a1a1a6',
          muted: '#85858b',
        },
        accent: {
          DEFAULT: '#2563eb',
          hover: '#1d4ed8',
          soft: '#3b82f6',
          text: '#60a5fa',
        },
        semantic: {
          positive: '#4cc38a',
          warning: '#e5a044',
          negative: '#e5484d',
        },
        fb: {
          blue: '#1877F2',
          hover: '#166fe5',
          dark: '#19191b',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'IBM Plex Sans',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'IBM Plex Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      boxShadow: {
        panel: '0 16px 40px rgba(0, 0, 0, 0.48)',
        highlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
