import { render } from 'preact'
import { App } from './App'
import { language, strings } from './constants/strings'
import './index.css'
import { startReporting } from './lib/analytics'

document.documentElement.lang = language
document.title = strings.title

render(<App />, document.getElementById('root')!)

startReporting()
