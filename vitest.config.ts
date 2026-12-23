import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      { test: { name: "unit", include: ["tests/unit/**/*.test.ts"] } },
      // Reads build/site: run a build first.
      { test: { name: "site", include: ["tests/site/**/*.test.ts"] } },
    ],
  },
});
