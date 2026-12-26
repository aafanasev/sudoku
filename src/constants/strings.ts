import { Difficulty } from '../engine/difficulty'
import { Theme } from '../lib/storage'

type Strings = {
  title: string
  continueGame: string
  newGame: string
  start: string
  best: string
  gamesPlayed: string
  gamesWon: string
  difficulty: Record<Difficulty, string>
  clues: (count: number) => string
  generating: string
  mistakes: (count: number, max: number) => string
  time: string
  back: string
  undo: string
  erase: string
  finish: string
  hint: string
  board: string
  cell: (row: number, col: number, digit: number | null) => string
  digitKey: (digit: number, remaining: number) => string
  solved: string
  outOfMistakes: string
  newBestTime: (previous: string | null) => string
  mistakesUsed: (count: number) => string
  mainMenu: string
  theme: string
  themes: Record<Theme, string>
}

const en: Strings = {
  title: 'Sudoku',
  continueGame: 'Continue',
  newGame: 'New Game',
  start: 'Start',
  best: 'Best',
  gamesPlayed: 'Games played',
  gamesWon: 'Games won',
  difficulty: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    expert: 'Expert',
  },
  clues: (count) => `${count} ${count === 1 ? 'clue' : 'clues'}`,
  generating: 'Generating puzzle',
  mistakes: (count, max) => `Mistakes ${count}/${max}`,
  time: 'Time',
  back: 'Main menu',
  undo: 'Undo',
  erase: 'Erase',
  finish: 'Finish',
  hint: 'Hint',
  board: 'Sudoku board',
  cell: (row, col, digit) => `Row ${row}, column ${col}, ${digit ?? 'empty'}`,
  digitKey: (digit, remaining) => `${digit}, ${remaining} left`,
  solved: 'Solved',
  outOfMistakes: 'Out of mistakes',
  newBestTime: (previous) =>
    previous ? `New best time, was ${previous}` : 'New best time',
  mistakesUsed: (count) => `You used all ${count} mistakes`,
  mainMenu: 'Main Menu',
  theme: 'Theme',
  themes: { system: 'System', light: 'Light', dark: 'Dark' },
}

const russianPlurals = new Intl.PluralRules('ru')

const russianPlural = (
  count: number,
  one: string,
  few: string,
  many: string,
) => {
  const rule = russianPlurals.select(count)
  return rule === 'one' ? one : rule === 'few' ? few : many
}

const ru: Strings = {
  title: 'Судоку',
  continueGame: 'Продолжить',
  newGame: 'Новая игра',
  start: 'Начать',
  best: 'Рекорд',
  gamesPlayed: 'Сыграно партий',
  gamesWon: 'Побед',
  difficulty: {
    easy: 'Лёгкий',
    medium: 'Средний',
    hard: 'Сложный',
    expert: 'Эксперт',
  },
  // "Цифра" rather than "подсказка", which already names the hint action.
  clues: (count) =>
    `${count} ${russianPlural(count, 'цифра', 'цифры', 'цифр')}`,
  generating: 'Составляем судоку',
  mistakes: (count, max) => `Ошибки ${count}/${max}`,
  time: 'Время',
  back: 'Главное меню',
  undo: 'Отменить',
  erase: 'Стереть',
  finish: 'Завершить',
  hint: 'Подсказка',
  board: 'Поле судоку',
  cell: (row, col, digit) =>
    `Строка ${row}, столбец ${col}, ${digit ?? 'пусто'}`,
  digitKey: (digit, remaining) => `${digit}, осталось ${remaining}`,
  solved: 'Решено',
  outOfMistakes: 'Ошибки закончились',
  newBestTime: (previous) =>
    previous ? `Новый рекорд, прежний ${previous}` : 'Новый рекорд',
  mistakesUsed: (count) =>
    `Вы допустили все ${count} ${russianPlural(count, 'ошибку', 'ошибки', 'ошибок')}`,
  mainMenu: 'Главное меню',
  theme: 'Тема',
  themes: { system: 'Системная', light: 'Светлая', dark: 'Тёмная' },
}

const LANGUAGES = { en, ru }

type Language = keyof typeof LANGUAGES

/** The first language of the browser's list that has a translation. */
export const pickLanguage = (preferred: readonly string[]): Language =>
  preferred
    .map((tag) => tag.toLowerCase().split('-')[0])
    .find((code): code is Language => code in LANGUAGES) ?? 'en'

export const language = pickLanguage(navigator.languages)

export const strings = LANGUAGES[language]
