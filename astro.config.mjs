import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Ganti dengan domain aslimu setelah online.
  site: "https://JustConvert.me",
  vite: { plugins: [tailwindcss()] },
});
