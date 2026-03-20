/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["VT323", "monospace"],
      },
      colors: {
        notion: {
          bg: "#ffffff",
          sidebar: "#f5f5f5",
          text: "#1f2937",
          border: "#e5e7eb",
          muted: "#9ca3af",
          hover: "#efefef",
          accent: "#000000",
        },
      },
    },
  },
  plugins: [],
};
