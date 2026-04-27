import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['**/*.test.ts', '**/*.test.tsx'],
    // Playwright lives next to vitest; exclude its specs from vitest runs.
    exclude: ['node_modules/**', 'e2e/**', 'dist/**', '.next/**']
  }
});
