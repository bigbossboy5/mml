module.exports = {
  purge: [],
  darkMode: false, // or 'media' or 'class'
  theme: {
    extend: {colors: {
      main: 'var(--main-color)',
    },},
  },
  variants: {
    extend: {},
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.placeholder-dynamic::placeholder': {
          color: 'var(--placeholder-color)',
        },
      });
    },
  ],
}
