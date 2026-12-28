import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@shared': fileURLToPath(new URL('../../../be/shared/', import.meta.url)),
      '@': fileURLToPath(new URL('./src/', import.meta.url)),
    },
  },
  test: { include: ['src/**/*.test.{js,ts,tsx}'] },
})

