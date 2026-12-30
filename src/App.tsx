import { useEffect, useRef } from 'preact/hooks'
import { GameScreen } from './components/GameScreen'
import { MainMenu } from './components/MainMenu'
import { ResultScreen } from './components/ResultScreen'
import { Difficulty } from './engine/difficulty'
import { isOver } from './game/gameState'
import { useGame } from './game/useGame'
import { updateWhenIdle } from './lib/serviceWorker'
import { useScreen } from './useScreen'

export const App = () => {
  const { screen, openGame, openMenu } = useScreen()
  const { game, previousBest, start, resume, play } = useGame(screen === 'game')
  const isFirstScreen = useRef(true)
  const isGenerating = useRef(false)

  // The game screen can open without a game: after a reload, or by a link.
  useEffect(() => {
    if (screen === 'game' && !game && !isGenerating.current && !resume()) {
      openMenu()
    }
    isFirstScreen.current = false
    if (screen === 'menu') updateWhenIdle()
  }, [screen])

  const startGame = async (level: Difficulty) => {
    isGenerating.current = true
    await start(level)
    isGenerating.current = false
  }

  if (screen === 'menu') {
    return (
      <MainMenu
        key="menu"
        animation={isFirstScreen.current ? '' : 'enter-back'}
        onContinue={() => {
          if (resume()) openGame()
        }}
        onNewGame={(level) => {
          startGame(level)
          openGame()
        }}
      />
    )
  }

  if (game && isOver(game)) {
    return (
      <ResultScreen
        key="result"
        hasWon={game.status === 'won'}
        difficulty={game.puzzle.difficulty}
        elapsedSeconds={game.elapsedSeconds}
        previousBest={previousBest}
        onNewGame={() => startGame(game.puzzle.difficulty)}
        onMainMenu={openMenu}
      />
    )
  }

  return (
    <GameScreen
      key="game"
      animation={isFirstScreen.current ? '' : 'enter-forward'}
      game={game}
      onPlay={play}
      onExit={openMenu}
    />
  )
}
