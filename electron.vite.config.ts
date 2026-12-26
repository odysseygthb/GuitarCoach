import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'
import { createAliases } from './config/aliases'
import { contentSecurityPolicy } from './config/contentSecurityPolicy'

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    resolve: { alias: createAliases(import.meta.dirname) },
    plugins: [react(), contentSecurityPolicy()],
  },
})
