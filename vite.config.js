import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

export default defineConfig({
  plugins: [preact()],
  build: {
    outDir: 'build',
    // The oldest browsers with <dialog>, which the level picker is built on.
    target: ['chrome87', 'edge88', 'firefox98', 'safari15.4'],
  },
})
