/**
 * Tailwind CSS configuration
 *
 * The content array points to all files where Tailwind classes will be used. This
 * allows Tailwind to tree‑shake unused styles for a leaner final bundle. Feel free
 * to add additional directories such as `components` if you create more React
 * components in your application.
 */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};