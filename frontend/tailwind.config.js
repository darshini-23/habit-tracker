/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          deep: "#152219",
          panel: "#1E3226",
          card: "#26402F",
          line: "#3A5943"
        },
        kraft: "#F1E9D2",
        ink: "#EAF0E4",
        water: "#4FA8A0",
        moss: "#8FBE7A",
        amber: "#E8A33D",
        alert: "#D1512E"
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"]
      }
    },
  },
  plugins: [],
}

