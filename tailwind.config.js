export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        porcelain: '#0d1c2b',
        paper: '#102133',
        night: '#071320',

        ink: '#ffffff',
        muted: '#b2bdcc',
        line: '#1b396a',

        teal: {
          DEFAULT: '#00b4cc',
          deep: '#0091a5',
          soft: '#0f2c3f',
          tint: '#7fe3f0',
        },

        sand: '#e8a33d',
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '18px',
        sm: '10px',
        md: '22px',
        lg: '28px',
      },
      boxShadow: {
        plate: '0 1px 0 rgba(255,255,255,0.03), 0 18px 40px -30px rgba(0,0,0,0.85)',
        lift: '0 26px 50px -26px rgba(0,0,0,0.75)',
        inset: 'inset 0 0 0 1px rgba(255,255,255,0.05)',
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
