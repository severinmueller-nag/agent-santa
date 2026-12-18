import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

// solution/ is the presenter's worked solution; keep every tool away from it.
const presenterSolution = 'solution/**'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    entries: ['index.html'],
  },
  server: {
    watch: { ignored: [`**/${presenterSolution}`] },
    fs: { deny: [presenterSolution] },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/testSetup.ts'],
    exclude: [...configDefaults.exclude, presenterSolution],
  },
})
