import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

// Copy outside the project so missing traced modules cannot fall back to the
// development node_modules. No API calls or contact requests are made.
const directory = mkdtempSync(join(tmpdir(), 'frontend-standalone-'))
let server
try {
  cpSync(resolve('.next/standalone'), directory, { recursive: true, verbatimSymlinks: true })
  const runtimeRequire = createRequire(join(directory, 'server.js'))
  const nextRequire = createRequire(runtimeRequire.resolve('next/package.json'))
  assert.ok(realpathSync(nextRequire.resolve('sharp')).startsWith(directory))
  const sharp = nextRequire('sharp')
  const png = await sharp({ create: { background: '#db4004', channels: 3, height: 128, width: 128 } }).png().toBuffer()
  mkdirSync(join(directory, 'public'), { recursive: true })
  writeFileSync(join(directory, 'public', '__image-smoke.png'), png)
  writeFileSync(join(directory, 'public', '__image-smoke.avif'), await sharp(png).avif().toBuffer())
  const port = '3187'
  server = spawn(process.execPath, ['server.js'], {
    cwd: directory,
    env: { ...process.env, HOSTNAME: '127.0.0.1', NEXT_TELEMETRY_DISABLED: '1', NODE_ENV: 'production', PORT: port },
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  const origin = `http://127.0.0.1:${port}`
  let ready = false
  for (let attempt = 0; attempt < 80; attempt++) {
    if (server.exitCode !== null) throw new Error(`Standalone exited: ${server.exitCode}`)
    try { ready = (await fetch(`${origin}/__image-smoke.png`, { signal: AbortSignal.timeout(1000) })).ok } catch { /* Wait for the listener. */ }
    if (ready) break
    await delay(250)
  }
  assert.ok(ready, 'Standalone server did not start')
  for (const format of ['png', 'avif']) {
    const response = await fetch(`${origin}/_next/image?url=%2F__image-smoke.${format}&w=64&q=75`, {
      headers: { Accept: 'image/webp' },
      signal: AbortSignal.timeout(15_000),
    })
    assert.equal(response.status, 200, await response.clone().text())
    assert.equal(response.headers.get('content-type'), 'image/webp')
    const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata()
    assert.equal(metadata.width, 64)
    assert.equal(metadata.height, 64)
    console.log(`Standalone /_next/image ${format.toUpperCase()} → WebP 64×64: passed`)
  }
} finally {
  if (server && server.exitCode === null) {
    server.kill('SIGTERM')
    await Promise.race([new Promise(resolveExit => server.once('exit', resolveExit)), delay(5000)])
    if (server.exitCode === null) server.kill('SIGKILL')
  }
  rmSync(directory, { force: true, recursive: true })
}
