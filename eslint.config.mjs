import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import perfectionist from 'eslint-plugin-perfectionist'
import { defineConfig, globalIgnores } from 'eslint/config'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    ...perfectionist.configs['recommended-natural'],
    // Keep procedural WebGL initialization order; these are style-only rules.
    files: ['**/*.{ts,tsx,mts,mjs}'],
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Bundled third-party Three.js sources are not application code.
    'public/interactive/**/vendor/**',
  ]),
])

export default eslintConfig
