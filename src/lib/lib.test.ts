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
  recordPlayed,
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

it('records played games, wins and the best time of each level', () => {
  expect(loadStats()).toEqual({ gamesPlayed: 0, gamesWon: 0, bestTimes: {} })
  recordPlayed()
  recordPlayed()
  recordWin('easy', 200)
  recordWin('easy', 150)
  recordWin('hard', 900)
  recordWin('easy', 300)
  expect(loadStats()).toEqual({
    gamesPlayed: 2,
    gamesWon: 4,
    bestTimes: { easy: 150, hard: 900 },
  })
})

it('counts a best time saved without a level as an easy game', () => {
  localStorage.setItem(
    'stats',
    '{"gamesPlayed":4,"gamesWon":3,"bestTimeSeconds":124}',
  )
  recordPlayed()
  recordWin('medium', 400)
  expect(loadStats()).toEqual({
    gamesPlayed: 5,
    gamesWon: 4,
    bestTimes: { easy: 124, medium: 400 },
  })
  localStorage.setItem(
    'stats',
    '{"gamesPlayed":1,"gamesWon":0,"bestTimeSeconds":null}',
  )
  expect(loadStats().bestTimes).toEqual({})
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
