import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { SITE } from "./src/lib/config.ts";

export default defineConfig({
  site: SITE.origin,
  output: "static",
  outDir: "./build/site",
  build: { format: "directory", assets: "_assets", inlineStylesheets: "always" },
  devToolbar: { enabled: false },
  // Inter is self-hosted from the npm package, so neither the build nor the page calls a font CDN.
  fonts: [
    {
      name: "Inter",
      cssVariable: "--font-inter",
      provider: fontProviders.local(),
      fallbacks: ["system-ui", "sans-serif"],
      options: {
        variants: [
          {
            src: ["./node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"],
            weight: "100 900",
            style: "normal",
          },
        ],
      },
    },
  ],
  vite: { plugins: [tailwindcss()] },
});
