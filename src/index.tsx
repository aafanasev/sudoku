import { render } from 'preact'
import { App } from './App'
import { language, strings } from './constants/strings'
import './index.css'
import { startReporting } from './lib/analytics'
import { startTheme } from './lib/theme'

document.documentElement.lang = language
document.title = strings.title
startTheme()

const root = document.getElementById('root')!
root.replaceChildren() // the splash
render(<App />, root)

startReporting()
