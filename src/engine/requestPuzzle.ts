import { Difficulty } from './difficulty'
import PuzzleWorker from './puzzle.worker?worker'
import { generatePuzzle, Puzzle } from './puzzleGenerator'

/** Generates a puzzle off the main thread, or on it if the worker can't load. */
export const requestPuzzle = (difficulty: Difficulty): Promise<Puzzle> =>
  new Promise<Puzzle>((resolve, reject) => {
    const worker = new PuzzleWorker()
    worker.onmessage = (event: MessageEvent<Puzzle>) => {
      worker.terminate()
      resolve(event.data)
    }
    worker.onerror = (event) => {
      worker.terminate()
      reject(event)
    }
    worker.postMessage(difficulty)
  }).catch(() => generatePuzzle(difficulty))
