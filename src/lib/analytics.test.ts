import { beforeEach, expect, it, vi } from 'vitest'
import { newGame } from '../game/gameState'

const send = vi.fn()
const startPerformance = vi.fn()
const startAnalytics = vi.fn()
vi.mock('./firebase', () => ({ startAnalytics, startPerformance }))

const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

const game = {
  ...newGame({ givens: [], solution: [], difficulty: 'hard' }),
  elapsedSeconds: 90,
  hintsUsed: 1,
}

let finishLoading = () => {}

const open = async (hostname: string, onLine = true) => {
  vi.stubGlobal('navigator', { onLine })
  vi.stubGlobal('document', { readyState: 'loading' })
  vi.stubGlobal('window', {
    location: { hostname },
    addEventListener: (_: string, listener: () => void) => {
      finishLoading = listener
    },
  })
  return import('./analytics')
}

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  startAnalytics.mockResolvedValue(send)
})

it('sends events in order once the page has loaded', async () => {
  const { logGameStarted, logOutcome } = await open('sudoku.afanasev.net')
  logGameStarted(game)
  logOutcome(game, { ...game, hintsUsed: 2, status: 'won' })
  await settle()
  expect(startPerformance).not.toHaveBeenCalled()

  finishLoading()
  await settle()
  expect(startPerformance).toHaveBeenCalledOnce()
  expect(send.mock.calls).toEqual([
    ['game_started', { difficulty: 'hard' }],
    ['hint_used', { hints_remaining: 1 }],
    [
      'game_won',
      { difficulty: 'hard', duration_seconds: 90, hints_used: 2, mistakes: 0 },
    ],
  ])
})

it('reports nothing for an ordinary move', async () => {
  const { logOutcome } = await open('sudoku.afanasev.net')
  logOutcome(game, { ...game, mistakes: 1 })
  finishLoading()
  await settle()
  expect(send).not.toHaveBeenCalled()
})

it('stays off outside the live site', async () => {
  const { logGameStarted } = await open('localhost')
  logGameStarted(game)
  await settle()
  expect(startAnalytics).not.toHaveBeenCalled()
})

it('stays off without a network', async () => {
  const { logGameStarted } = await open('sudoku.afanasev.net', false)
  logGameStarted(game)
  finishLoading()
  await settle()
  expect(startAnalytics).not.toHaveBeenCalled()
})

it('ignores events when Firebase fails to start', async () => {
  startAnalytics.mockRejectedValue(new Error('blocked'))
  const { logGameStarted } = await open('sudoku.afanasev.net')
  logGameStarted(game)
  finishLoading()
  await settle()
  expect(send).not.toHaveBeenCalled()
})
