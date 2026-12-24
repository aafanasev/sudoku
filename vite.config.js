import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

/** Puts the stylesheet in the page, so that the splash shows without waiting
    for a second request. */
const inlineStyles = () => ({
  name: 'inline-styles',
  apply: 'build',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      return html.replace(
        /<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g,
        (_, file) => {
          const { source } = bundle[file]
          delete bundle[file]
          return `<style>${source}</style>`
        },
      )
    },
  },
})

/** Every iPhone screen that runs iOS 15.4 or later: width, height and pixel
    ratio. Each has a light and a dark image in public/splash. */
const IPHONE_SCREENS = [
  [320, 568, 2],
  [375, 667, 2],
  [375, 812, 3],
  [390, 844, 3],
  [393, 852, 3],
  [402, 874, 3],
  [414, 736, 3],
  [414, 896, 2],
  [414, 896, 3],
  [420, 912, 3],
  [428, 926, 3],
  [430, 932, 3],
  [440, 956, 3],
]

const launchImages = () => ({
  name: 'launch-images',
  transformIndexHtml: () =>
    IPHONE_SCREENS.flatMap(([width, height, ratio]) =>
      ['light', 'dark'].map((theme) => ({
        tag: 'link',
        attrs: {
          rel: 'apple-touch-startup-image',
          href: `/splash/${width * ratio}x${height * ratio}-${theme}.png`,
          media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait) and (prefers-color-scheme: ${theme})`,
        },
      })),
    ),
})

export default defineConfig({
  plugins: [preact(), inlineStyles(), launchImages()],
  build: {
    outDir: 'build',
    // The oldest browsers with <dialog>, which the level picker is built on.
    target: ['chrome87', 'edge88', 'firefox98', 'safari15.4'],
  },
})
