import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["build/", ".astro/", "test-results/", "playwright-report/"]),
  tseslint.configs.recommended,
  astro.configs.recommended,
);
