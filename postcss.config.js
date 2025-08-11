/**
 * PostCSS configuration
 *
 * This configuration wires up Tailwind CSS and Autoprefixer. When Next.js
 * builds your CSS, it passes through these plugins to generate vendor
 * prefixes and interpret Tailwind directives such as `@tailwind`.
 */
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};