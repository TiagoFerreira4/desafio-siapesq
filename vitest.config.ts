import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.spec.ts"],
    exclude: ["tests/integration/**/*.spec.ts"],
    coverage: {
      provider: "v8",
    },
  },
});
