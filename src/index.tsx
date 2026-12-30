import { render } from 'preact'
import { App } from './App'
import { language, strings } from './constants/strings'
import './index.css'
import { startReporting } from './lib/analytics'
import { startServiceWorker } from './lib/serviceWorker'
import { startTheme } from './lib/theme'

document.documentElement.lang = language
document.title = strings.title
startTheme()

// Safari on iOS shows :active styles only on a page that listens for touches.
document.body.addEventListener('touchstart', () => {}, { passive: true })

render(<App />, document.getElementById('root')!)

startReporting()
startServiceWorker()
