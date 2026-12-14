import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        topforum: {
          primary: "#5865f2",
          "primary-content": "#ffffff",
          secondary: "#23a559",
          accent: "#f0b232",
          neutral: "#2b2d31",
          "base-100": "#313338",
          "base-200": "#2b2d31",
          "base-300": "#1e1f22",
          "base-content": "#f2f3f5",
          info: "#00a8fc",
          success: "#23a559",
          warning: "#f0b232",
          error: "#f23f43",
        },
      },
      {
        topforumlight: {
          primary: "#5865f2",
          "primary-content": "#ffffff",
          secondary: "#248046",
          accent: "#b58105",
          neutral: "#e3e5e8",
          "base-100": "#ffffff",
          "base-200": "#f2f3f5",
          "base-300": "#e3e5e8",
          "base-content": "#1e1f22",
          info: "#006ce7",
          success: "#248046",
          warning: "#b58105",
          error: "#da373c",
        },
      },
    ],
  },
};
