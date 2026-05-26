import preset from "@dtsports/design-system/tailwind-preset";
import type { Config } from "tailwindcss";

const config: Config = {
  presets: [preset],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "../dtsports_design-system/src/**/*.{ts,tsx}",
  ],
};

export default config;
