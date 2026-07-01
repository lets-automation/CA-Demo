/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      spacing: {
        4.5: "1.125rem",
      },
      colors: {
        // Munim design system (hex tokens)
        canvas: "#FBFAF8",
        ink: "#0B1221",
        muted: {
          DEFAULT: "#F4F2EE",
          foreground: "#5B6472",
        },
        border: "#ECEAE4",
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#0B1221",
        },
        background: "#FBFAF8",
        foreground: "#0B1221",
        primary: {
          DEFAULT: "#0F766E",
          hover: "#0D5F58",
          soft: "#E7F4F2",
          foreground: "#FFFFFF",
        },
        warning: {
          DEFAULT: "#B45309",
          soft: "#FEF3E2",
        },
        danger: {
          DEFAULT: "#BE123C",
          soft: "#FCE8EC",
        },
        success: {
          DEFAULT: "#047857",
          soft: "#E6F4EE",
        },
        slate: {
          soft: "#EEF1F4",
          deep: "#475569",
        },
        ring: "#0F766E",
        input: "#ECEAE4",
        accent: {
          DEFAULT: "#E7F4F2",
          foreground: "#0F766E",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#0B1221",
        },
        destructive: {
          DEFAULT: "#BE123C",
          foreground: "#FFFFFF",
        },
      },
      borderRadius: {
        "2xl": "16px",
        xl: "12px",
        lg: "10px",
        md: "8px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(11,18,33,.04), 0 8px 24px rgba(11,18,33,.06)",
        lift: "0 2px 4px rgba(11,18,33,.05), 0 16px 40px rgba(11,18,33,.10)",
      },
      fontFamily: {
        display: ['"Clash Display"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Geist Sans"', '"General Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.85)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "pulse-dot": "pulse-dot 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
