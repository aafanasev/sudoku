import { render } from 'preact'
import { App } from './App'
import { language, strings } from './constants/strings'
import './index.css'

document.documentElement.lang = language
document.title = strings.title

render(<App />, document.getElementById('root')!)
