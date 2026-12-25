import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { createAliases } from './config/aliases'

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: 'core', environment: 'node', include: ['src/core/**/*.test.ts'] },
      },
      {
        plugins: [react()],
        resolve: { alias: createAliases(import.meta.dirname) },
        test: {
          name: 'renderer',
          environment: 'jsdom',
          include: ['src/renderer/**/*.test.{ts,tsx}'],
          setupFiles: ['src/renderer/src/test/setup.ts'],
        },
      },
    ],
  },
})
