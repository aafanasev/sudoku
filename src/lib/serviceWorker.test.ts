import { beforeEach, expect, it, vi } from 'vitest'

const reload = vi.fn()
const postMessage = vi.fn()
const location = { hash: '', reload }
let hasOpenDialog = false
let onControllerChange = () => {}

// A page of the old version, with a new version downloaded and waiting.
const open = async () => {
  let onLoad = () => Promise.resolve()
  vi.stubGlobal('document', {
    querySelector: () => (hasOpenDialog ? {} : null),
    addEventListener: () => {},
  })
  vi.stubGlobal('window', {
    location,
    addEventListener: (_: string, listener: () => Promise<void>) => {
      onLoad = listener
    },
  })
  vi.stubGlobal('navigator', {
    serviceWorker: {
      addEventListener: (_: string, listener: () => void) => {
        onControllerChange = listener
      },
      register: async () => ({
        waiting: { postMessage },
        installing: null,
        addEventListener: () => {},
      }),
    },
  })
  const { startServiceWorker, updateWhenIdle } = await import('./serviceWorker')
  startServiceWorker()
  await onLoad()
  return updateWhenIdle
}

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  vi.stubEnv('PROD', true)
  location.hash = ''
  hasOpenDialog = false
})

it('switches to a new version in the menu', async () => {
  await open()
  expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
  expect(reload).not.toHaveBeenCalled()
  onControllerChange()
  expect(reload).toHaveBeenCalledOnce()
})

it('waits for a game to be left', async () => {
  location.hash = '#play'
  const updateWhenIdle = await open()
  expect(postMessage).not.toHaveBeenCalled()
  location.hash = ''
  updateWhenIdle()
  expect(postMessage).toHaveBeenCalledOnce()
})

it('waits while the level picker is open', async () => {
  hasOpenDialog = true
  await open()
  expect(postMessage).not.toHaveBeenCalled()
})

it('puts off the reload if a game has started meanwhile', async () => {
  const updateWhenIdle = await open()
  location.hash = '#play'
  onControllerChange()
  expect(reload).not.toHaveBeenCalled()
  location.hash = ''
  updateWhenIdle()
  expect(reload).toHaveBeenCalledOnce()
})
