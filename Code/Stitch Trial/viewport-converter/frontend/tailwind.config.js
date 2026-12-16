/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        accent: "#1A6EFF",
        "accent-hover": "#1557D4",
        "accent-light": "#EFF4FF",
        bg: "#F5F5F3",
        surface: "#FFFFFF",
        border: "#E5E5E3",
        "border-subtle": "#CCCCCC",
        "text-primary": "#111111",
        "text-secondary": "#6B6B6B",
        "text-tertiary": "#AAAAAA",
        success: "#16A34A",
        "success-light": "#F0FDF4",
        warning: "#D97706",
        "warning-light": "#FFF7ED",
        purple: "#7C3AED",
        "purple-light": "#F3E8FF",
        error: "#FF4444",
      },
      borderRadius: {
        card: "16px",
        btn: "10px",
        pill: "999px",
      },
    },
  },
  plugins: [],
};
