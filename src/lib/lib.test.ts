import { beforeEach, expect, it, vi } from 'vitest'
import { pickLanguage } from '../constants/strings'
import { generatePuzzle } from '../engine/puzzleGenerator'
import { newGame } from '../game/gameState'
import { formatDuration } from './formatDuration'
import {
  clearSavedGame,
  loadSavedGame,
  loadStats,
  loadTheme,
  recordLoss,
  recordWin,
  saveGame,
  saveTheme,
} from './storage'
import { resolveTheme } from './theme'

beforeEach(() => {
  const items = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
    removeItem: (key: string) => items.delete(key),
  })
})

it('formats durations', () => {
  expect(formatDuration(0)).toBe('0:00')
  expect(formatDuration(605)).toBe('10:05')
  expect(formatDuration(3661)).toBe('1:01:01')
})

it('picks the first translated language', () => {
  expect(pickLanguage(['de-DE', 'ru-RU', 'en'])).toBe('ru')
  expect(pickLanguage(['en-GB', 'ru'])).toBe('en')
  expect(pickLanguage(['de'])).toBe('en')
})

it('records wins, losses and the best time', () => {
  recordWin(200)
  recordLoss()
  recordWin(150)
  recordWin(300)
  expect(loadStats()).toEqual({
    gamesPlayed: 4,
    gamesWon: 3,
    bestTimeSeconds: 150,
  })
})

it('restores a saved game, and ignores one it cannot read', () => {
  expect(loadSavedGame()).toBeNull()
  const game = newGame(generatePuzzle('easy'))
  saveGame(game)
  expect(loadSavedGame()).toEqual(game)
  clearSavedGame()
  expect(loadSavedGame()).toBeNull()
  localStorage.setItem('savedGame', '{"status":"playing"}')
  expect(loadSavedGame()).toBeNull()
  localStorage.setItem('savedGame', 'not json')
  expect(loadSavedGame()).toBeNull()
})

it('follows the system theme until the player picks one', () => {
  expect(loadTheme()).toBe('system')
  saveTheme('dark')
  expect(loadTheme()).toBe('dark')
  localStorage.setItem('theme', '"sepia"')
  expect(loadTheme()).toBe('system')
  expect(resolveTheme('system', true)).toBe('dark')
  expect(resolveTheme('system', false)).toBe('light')
  expect(resolveTheme('light', true)).toBe('light')
  expect(resolveTheme('dark', false)).toBe('dark')
})
