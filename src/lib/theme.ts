import { loadTheme, saveTheme, Theme } from './storage'

/** The page background of each theme, for the browser's own bars. */
const BAR_COLORS = { light: '#f4f6f9', dark: '#0f1114' }

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)')

export const resolveTheme = (theme: Theme, isSystemDark: boolean) =>
  theme === 'system' ? (isSystemDark ? 'dark' : 'light') : theme

// The script in index.html does the first half of this before the first paint.
const applyTheme = (theme: Theme) => {
  const resolved = resolveTheme(theme, systemDark().matches)
  document.documentElement.dataset.theme = resolved
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => (meta.content = BAR_COLORS[resolved]))
}

/** Applies the player's theme, and keeps up with the system's. */
export const startTheme = () => {
  applyTheme(loadTheme())
  systemDark().addEventListener('change', () => applyTheme(loadTheme()))
}

export const setTheme = (theme: Theme) => {
  saveTheme(theme)
  applyTheme(theme)
}
