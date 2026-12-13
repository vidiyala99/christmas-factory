import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts', 'lib/stations/**/*.test.ts'],
    environment: 'node',
    // Tests never call the AI Gateway, even when a key is set locally.
    env: { FAMILY_SANTA_GENERATOR: 'template' },
  },
});
