import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    coverage: {
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.js', 'index.html'],
      exclude: ['tests/**', 'node_modules/**']
    }
  }
});
