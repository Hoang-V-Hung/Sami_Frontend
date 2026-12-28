import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@game': fileURLToPath(new URL('../../user/src/components/game/', import.meta.url)),
      '@shared': fileURLToPath(new URL('../../user/src/shared/', import.meta.url)),
      '@': fileURLToPath(new URL('./src/', import.meta.url)),
    },
  },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
