import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const mapsRequire = createRequire(require.resolve('react-simple-maps'))
const zoomRequire = createRequire(mapsRequire.resolve('d3-zoom'))
const { interpolateRgb } = zoomRequire('d3-interpolate')
assert.equal(interpolateRgb('#ff0000', '#0000ff')(0.5), 'rgb(128, 0, 128)')
const { ComposableMap, Geography, Marker } = require('react-simple-maps')
assert.ok(ComposableMap && Geography && Marker)
console.log('Map module and d3 color interpolation: passed')

const nextRequire = createRequire(require.resolve('next/package.json'))
const sharp = nextRequire('sharp')
const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#db4004"/></svg>')
const png = await sharp(svg).png().toBuffer()
const avif = await sharp(png).avif().toBuffer()
const webp = await sharp(avif).resize(8, 8).webp().toBuffer()
const metadata = await sharp(webp).metadata()
assert.equal(metadata.width, 8)
assert.equal(metadata.height, 8)
assert.equal(metadata.format, 'webp')
console.log(`Sharp ${sharp.versions.sharp} SVG / PNG / AVIF / WebP roundtrip: passed`)
