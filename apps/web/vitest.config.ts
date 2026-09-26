import { configDefaults, defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  // tsconfig says `jsx: preserve` (Next compiles JSX); tests need it compiled.
  esbuild: { jsx: 'automatic' },
  test: {
    globals: false,
    environment: 'node',
    // Route-handler / lib tests live next to their code in `__tests__/*.test.ts`,
    // mirroring the packages/* convention (src/__tests__).
    include: ['**/__tests__/**/*.test.ts'],
    // `*.int.test.ts` need a real Postgres: `npm run test:int` (vitest.int.config.ts).
    // `*.supabase.test.ts` need a local Supabase stack: `npm run test:supabase` (vitest.supabase.config.ts).
    exclude: [...configDefaults.exclude, '**/*.int.test.ts', '**/*.supabase.test.ts'],
    server: {
      deps: {
        // Page render tests: these hoisted (repo-root) React libraries must
        // go through Vite so `resolve.dedupe` hands them web's React copy
        // (the root one belongs to the mobile app and has no react-dom).
        inline: [/@radix-ui\//, /@floating-ui\//, /framer-motion/, /motion-dom/, /lucide-react/, /next-themes/, /react-remove-scroll/, /react-style-singleton/, /use-callback-ref/, /use-sidecar/],
      },
    },
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      // Mirrors the `@/*` -> `./*` path alias from tsconfig.json.
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
})
