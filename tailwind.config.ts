import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9f7",
          100: "#d7f0eb",
          200: "#b0e1d8",
          300: "#7ecbbf",
          400: "#4eada2",
          500: "#1b7180",
          600: "#176c7b",
          700: "#155a65",
          800: "#13484f",
          900: "#103b40",
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
