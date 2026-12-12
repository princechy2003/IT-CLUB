/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Surface scale. Named "ink" for historical reasons but this is the
        // light institutional theme: 950 is the page canvas, 900/800 are cards.
        ink: {
          950: '#F4FAF6',
          900: '#FFFFFF',
          800: '#FFFFFF',
          700: '#F2F8F4',
          600: '#E4F0E9',
        },
        // Kasturi College brand ink (#0B1F33). Overriding `white` flips every
        // existing `text-white` / `border-white/10` / `bg-white/[0.04]` utility
        // to the navy ink and its subtle tints on light surfaces.
        white: '#0B4E33',
        // Text/icons that sit on a filled brand surface.
        onbrand: '#FFFFFF',
        // Kasturi green — the college wing colour (#006837 / #0E8A4F).
        brand: {
          50: '#E8F5F1',
          100: '#CDEBE0',
          200: '#067640',
          300: '#067640',
          400: '#0E8A4F',
          500: '#006837',
          600: '#00512B',
          700: '#00401F',
          800: '#0D2820',
          900: '#092018',
        },
        // Kasturi navy — used for the secondary wing (#14406E / #0B1F33).
        accent: {
          400: '#14406E',
          500: '#0B1F33',
        },
        lime: {
          200: '#CDEBE0',
          300: '#1B4D3E',
          400: '#0E8A4F',
        },
        // Text ramp for light surfaces: 100 is the strongest ink, 900 the
        // lightest. Class names are unchanged so pages need no edits.
        slate: {
          100: '#0B4E33',
          200: '#1B4D3E',
          300: '#2F5C49',
          400: '#355C49',
          500: '#5E7D6B',
          600: '#7C9A89',
          700: '#C6DDD0',
          800: '#E2EFE7',
          900: '#F1F7F3',
        },
        amber: {
          200: '#92400E',
          300: '#B45309',
          400: '#D97706',
        },
        // Navy is the call-to-action colour. 600 is the resting fill so white
        // text keeps a readable contrast; 500 and 700 are hover and active.
        navy: {
          50: '#EAF6FD',
          100: '#D2ECFA',
          200: '#A6D9F4',
          300: '#6CC0E9',
          400: '#2E9FD3',
          500: '#0070A8',
          600: '#005F8F',
          700: '#004C73',
          800: '#003A58',
        },
        // Orange stays only for warm accents (medals, prize cards).
        orange: {
          50: '#FFF4ED',
          100: '#FFE6D5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
        },
        red: {
          200: '#991B1B',
          300: '#B91C1C',
          400: '#DC2626',
          500: '#DC2626',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 10px 40px -18px rgba(0, 104, 55, 0.45)',
        panel: '0 1px 2px rgba(11, 31, 51, 0.05), 0 14px 34px -26px rgba(11, 31, 51, 0.45)',
        card: '0 20px 50px -30px rgba(11, 31, 51, 0.35)',
      },
      backgroundImage: {
        // Same soft look as the college gateway: two tinted radial washes, no grid.
        'grid-fade':
          'radial-gradient(circle at 18% 22%, rgba(0,104,55,0.09) 0%, transparent 62%), radial-gradient(circle at 84% 8%, rgba(20,79,151,0.07) 0%, transparent 66%)',
      },
      backgroundSize: {
        grid: '100% 100%',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        loaderSlide: {
          '0%': { transform: 'translateX(-110%)' },
          '100%': { transform: 'translateX(210%)' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        pulseSoft: 'pulseSoft 3s ease-in-out infinite',
        loaderSlide: 'loaderSlide 1.4s cubic-bezier(0.45, 0, 0.55, 1) infinite',
      },
    },
  },
  plugins: [],
};
