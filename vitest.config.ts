/// <reference types="vitest/config" />
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfigFactory from './vite.config'

// vite.config.ts exports a mode-dependent callback; resolve it for the test
// environment so shared settings (aliases, esbuild target, base, server) are
// merged into Vitest instead of being duplicated or dropped.
const resolvedViteConfig = typeof viteConfigFactory === 'function'
  ? viteConfigFactory({ mode: 'test', command: 'serve' })
  : viteConfigFactory

// Build-only plugins (visualizer, PWA, imagemin, TanStack Router codegen,
// Tailwind, React) are excluded from the test environment: JSX is transformed
// by esbuild via tsconfig ("jsx": "react-jsx") and CSS is stubbed by Vitest,
// so no transform plugins are required for unit/component tests.
const { plugins: _vitePlugins, ...sharedViteConfig } = resolvedViteConfig

const vitestConfig = defineConfig({
  test: {
    setupFiles: ['./tests/setup.ts'],
    // The same public URL CI and deploy set, so the Résumé button renders in
    // tests without a local .env
    env: {
      VITE_RESUME_URL: 'https://assets.timdehof.dev/tim-dehof-resume.pdf',
      // Overrides a local .env, so coverage measures the same code as on CI
      VITE_NODE_ENV: 'test',
    },
    environment: 'jsdom',
    // Playwright specs run against the build with `pnpm test:e2e`. Worktrees in
    // .claude/ are other checkouts, which run their own tests.
    exclude: [...configDefaults.exclude, 'e2e/**', '.claude/**'],
    globals: true,
    coverage: {
      // Without include, files no test imports are left out instead of counting as 0%
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/content/**', 'src/types/**', 'src/routeTree.gen.ts', '**/__tests__/**'],
      // The measured floor, rounded down. Raise it as coverage grows.
      thresholds: {
        statements: 66,
        branches: 59,
        functions: 68,
        lines: 66,
      },
    },
  },
})

export default mergeConfig(sharedViteConfig, vitestConfig)
