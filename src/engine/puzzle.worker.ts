import { Difficulty } from './difficulty'
import { generatePuzzle } from './puzzleGenerator'

self.onmessage = (event: MessageEvent<Difficulty>) => {
  self.postMessage(generatePuzzle(event.data))
}
