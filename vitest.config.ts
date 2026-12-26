import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'

const DB_TESTS = ['src/**/*.db.test.ts', 'tests/**/*.db.test.ts']

export default defineConfig({
  // Never read .env files: .env.local holds production settings.
  envDir: false,
  resolve: { tsconfigPaths: true },
  plugins: [tanstackStart(), react()],
  test: {
    // The environment decides what Start compiles: node gives server code.
    environment: 'node',
    // The variables are required by src/lib/env, but no test may use them.
    env: {
      NODE_ENV: 'test',
      CLERK_SECRET_KEY: 'unused',
      DB_HOST: '127.0.0.1',
      DB_PORT: '1',
      DB_USERNAME: 'unused',
      DB_PASSWORD: 'unused',
      DB_NAME: 'unused',
      PEM: 'dW51c2Vk',
      VITE_CLERK_PUBLISHABLE_KEY: 'unused',
      VITE_SITE_DEV_HOST: 'unused',
      VITE_SITE_PROD_URL: 'unused',
      VITE_IMG_CDN: 'unused',
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
          exclude: DB_TESTS,
        },
      },
      {
        extends: true,
        test: {
          name: 'db',
          // Start registers server functions while it compiles them. Files
          // read from Vitest's cache are not compiled, so calls to them fail
          // with "Invalid server function ID".
          fsModuleCache: false,
          include: DB_TESTS,
          globalSetup: './tests/db/globalSetup.ts',
          setupFiles: './tests/db/setupFile.ts',
        },
      },
    ],
  },
})
