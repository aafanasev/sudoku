import { screenInUrl } from '../useScreen'

// The service worker keeps the game on the player's device, so it opens at once
// and without a network. A new version is downloaded in the background, and
// takes over with a reload, which must not interrupt the player.

let registration: ServiceWorkerRegistration | undefined
// A new version is in charge, but this page still runs the old one's code.
let isReloadPending = false

const canReload = () =>
  screenInUrl() === 'menu' && !document.querySelector('dialog[open]')

/** Switches to a downloaded new version, if the player is idle in the menu. */
export const updateWhenIdle = () => {
  if (!canReload()) return
  if (isReloadPending) window.location.reload()
  // Leads to the controllerchange event below.
  else registration?.waiting?.postMessage({ type: 'SKIP_WAITING' })
}

const updateOnceInstalled = (worker: ServiceWorker | null) =>
  worker?.addEventListener('statechange', () => {
    if (worker.state === 'installed') updateWhenIdle()
  })

const register = async () => {
  try {
    registration = await navigator.serviceWorker.register('/service-worker.js')
  } catch {
    return // The game goes on, loaded from the network.
  }
  updateOnceInstalled(registration.installing)
  registration.addEventListener('updatefound', () => {
    updateOnceInstalled(registration!.installing)
  })
  updateWhenIdle()
}

export const startServiceWorker = () => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    isReloadPending = true
    updateWhenIdle()
  })
  // A home screen app can stay open for days without loading a page.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return
    updateWhenIdle()
    registration?.update().catch(() => {})
  })
  // After the page has loaded, so that the download doesn't slow it down.
  window.addEventListener('load', register, { once: true })
}
