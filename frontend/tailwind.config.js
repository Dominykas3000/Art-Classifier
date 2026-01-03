/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "base-black": "#242424",
        "base-creame": "#FFFDF2",
        "base-button-primary": "#1a1a1a",
        "light-black": "#1d1e20",
        "accent-slate": "#5A6A7A",
        "accent-mauve": "#9B8B9E",
        "accent-olive": "#8B8B5C",
        "accent-rust": "#B85C4F",
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Oxygen",
          "Ubuntu",
          "Cantarell",
          "Open Sans",
          "Helvetica Neue",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
