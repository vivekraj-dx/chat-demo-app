export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'research-yellow': '#FBDC84',
        'strategy-blue': '#A9E4FF',
        'analysis-green': '#BEE4A1',
        'decision-purple': '#E3D5F8',
        'coral-red': '#F07E73',
        'coral-red-soft': '#F07E73',
      },
      fontFamily: {
        sans: [
          "Manrope",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
}
