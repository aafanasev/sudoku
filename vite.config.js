import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { generateSW } from 'workbox-build'

const OUT_DIR = 'build'

// While a release spreads, GitHub Pages can serve an empty file or the previous
// index.html. With a checksum, such a file fails the installation instead of
// being cached, and the browser tries again on a later visit.
const addChecksums = (entries) => ({
  manifest: entries.map((entry) => {
    const file = readFileSync(`${OUT_DIR}/${entry.url}`)
    const hash = createHash('sha256').update(file).digest('base64')
    return { ...entry, integrity: `sha256-${hash}` }
  }),
})

// Writes the service worker, which serves the game from the player's device.
// src/lib/serviceWorker.ts registers it.
const serviceWorker = () => ({
  name: 'service-worker',
  apply: 'build',
  closeBundle: () =>
    generateSW({
      globDirectory: OUT_DIR,
      globPatterns: ['index.html', 'manifest.json', 'favicon.ico', 'assets/*'],
      manifestTransforms: [addChecksums],
      // Browsers look for new versions at this address, so it can't change.
      swDest: `${OUT_DIR}/service-worker.js`,
      inlineWorkboxRuntime: true,
      sourcemap: false,
      // The game with any query string. Other addresses go to the network.
      navigateFallback: '/index.html',
      navigateFallbackAllowlist: [/^\/(\?.*)?$/],
    }),
})

export default defineConfig({
  plugins: [preact(), serviceWorker()],
  build: {
    outDir: OUT_DIR,
    // The oldest browsers with <dialog>, which the level picker is built on.
    target: ['chrome87', 'edge88', 'firefox98', 'safari15.4'],
  },
})
