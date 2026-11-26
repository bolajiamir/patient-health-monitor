import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite' 

export default defineConfig({
  plugins: [tsconfigPaths()],          // makes @/… resolve in tests
  resolve: {
    alias: {
      'server-only': fileURLToPath(new URL('./tests/stubs/server-only.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    env: loadEnv('test', process.cwd(), ''),
    setupFiles: ['tests/setup.ts'],    // loads .env so db.ts has DATABASE_URL
  },
})
