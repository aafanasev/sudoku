import { useEffect, useState } from 'preact/hooks'

export type Screen = 'menu' | 'game'

const GAME_HASH = '#play'

export const screenInUrl = (): Screen =>
  window.location.hash === GAME_HASH ? 'game' : 'menu'

/**
 * The current screen, kept in the URL so that the browser's Back button leaves
 * the game for the menu and a reload stays in the game.
 */
export const useScreen = () => {
  const [screen, setScreen] = useState(screenInUrl)

  useEffect(() => {
    const listener = () => setScreen(screenInUrl())
    window.addEventListener('popstate', listener)
    return () => window.removeEventListener('popstate', listener)
  }, [])

  const openGame = () => {
    window.history.pushState({ fromMenu: true }, '', GAME_HASH)
    setScreen('game')
  }

  const openMenu = () => {
    // Going back, where there is a menu to go back to, keeps Back from
    // returning to a game the player has just left.
    if (window.history.state?.fromMenu) {
      window.history.back()
      return
    }
    const { pathname, search } = window.location
    window.history.replaceState(null, '', pathname + search)
    setScreen('menu')
  }

  return { screen, openGame, openMenu }
}
