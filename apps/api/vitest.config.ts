import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",

    include: ["tests/integration/**/*.test.ts", "tests/unit/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,

    coverage: {
      provider: "v8",

      reporter: ["text", "html", "json"],

      include: ["src/**/*.ts"],

      exclude: ["src/server.ts", "**/*.d.ts"],
    },
  },
});
