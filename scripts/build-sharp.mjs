import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const nextRequire = createRequire(require.resolve('next/package.json'))
const sharpDirectory = dirname(dirname(nextRequire.resolve('sharp')))
const { globalLibvipsVersion, minimumLibvipsVersion, useGlobalLibvips: hasSupportedGlobalLibvips } = require(join(sharpDirectory, 'dist/libvips.cjs'))

// The VPS CPU predates the x86-64-v2 prebuilt binaries. Use patched Alpine
// libraries and compile for its baseline architecture, without a version bypass.
if (!hasSupportedGlobalLibvips()) {
  throw new Error(`System libvips ${globalLibvipsVersion() || '(missing)'} does not meet ${minimumLibvipsVersion}`)
}
const result = spawnSync(process.execPath, ['install/build.js'], {
  cwd: sharpDirectory,
  env: {
    ...process.env,
    npm_config_jobs: '1',
    PATH: `${join(dirname(fileURLToPath(import.meta.url)), '../node_modules/.bin')}${delimiter}${process.env.PATH ?? ''}`,
  },
  stdio: 'inherit',
})
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)

const sharp = nextRequire('sharp')
console.log(`Built Sharp ${sharp.versions.sharp} with system libvips ${sharp.versions.vips}`)
