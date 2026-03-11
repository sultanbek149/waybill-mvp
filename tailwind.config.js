/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue',
    './error.vue'
  ],
  theme: {
    extend: {
      colors: {
        army: {
          black:   '#0A0C0A',
          darker:  '#0F1410',
          dark:    '#141A13',
          panel:   '#1A2218',
          border:  '#2A3828',
          muted:   '#3A4E36',
          green:   '#4A6741',
          mid:     '#5C7A52',
          light:   '#7A9E6E',
          pale:    '#A8C49A',
          text:    '#C8D8C0',
          bright:  '#E8F0E0',
        },
        olive:    '#6B7C3A',
        khaki:    '#8B9A5A',
        sand:     '#C8B878',
        rust:     '#8B3A2A',
        alert:    '#C84820',
        warn:     '#C8880A',
        info:     '#3A6888',
      },
      fontFamily: {
        mono:    ['"Share Tech Mono"', 'monospace'],
        display: ['Oswald', 'sans-serif'],
        body:    ['"Source Sans 3"', 'sans-serif'],
      },
      backgroundImage: {
        'grid-army': `linear-gradient(rgba(74,103,65,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(74,103,65,0.08) 1px, transparent 1px)`,
        'scanlines': `repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)`,
      },
      backgroundSize: {
        'grid-sm': '20px 20px',
      },
      boxShadow: {
        'army': '0 0 0 1px rgba(74,103,65,0.4), 0 4px 16px rgba(0,0,0,0.6)',
        'army-glow': '0 0 12px rgba(74,103,65,0.3), 0 0 0 1px rgba(74,103,65,0.5)',
        'inset-army': 'inset 0 1px 0 rgba(168,196,154,0.1), inset 0 -1px 0 rgba(0,0,0,0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'blink': 'blink 1s step-end infinite',
      },
      keyframes: {
        blink: { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0 } }
      }
    },
  },
  plugins: [],
}
