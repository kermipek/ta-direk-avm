/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./data/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { ink: "#12241A", pine: { DEFAULT: "#0F3D26", deep: "#0A2A1A" }, wine: "#9F1A1A", leaf: "#16A34A", tag: "#DC2626", mist: "#F4F7F5", fresh: "#ECFDF3" },
      fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] },
      keyframes: { ring: { "0%": { transform: "scale(1)", opacity: "0.6" }, "100%": { transform: "scale(2.6)", opacity: "0" } } },
      animation: { ring: "ring 2s ease-out infinite" },
    },
  },
  plugins: [],
};
