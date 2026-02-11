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
        amazon: {
          light: '#232f3e',
          DEFAULT: '#131921',
          accent: '#febd69',
          blue: '#007185',
        }
      },
    },
  },
  plugins: [],
};
export default config;
