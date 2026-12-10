import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  test: {
    env: { API_URL: 'https://api.example.test', NEXT_PUBLIC_API_URL: 'https://api.example.test', NEXT_PUBLIC_ROOT_ID: process.env.TEST_ROOT_ID ?? '1', ROOT_ID: process.env.TEST_ROOT_ID ?? '1' },
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
  },
})
