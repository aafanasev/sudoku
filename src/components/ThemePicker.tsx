import { useState } from 'preact/hooks'
import { strings } from '../constants/strings'
import { loadTheme, THEMES } from '../lib/storage'
import { setTheme } from '../lib/theme'

export const ThemePicker = () => {
  const [selected, setSelected] = useState(loadTheme)

  return (
    <fieldset className="mt-11 w-full">
      <legend className="mb-2 w-full text-center text-sm text-muted">
        {strings.theme}
      </legend>
      <div className="flex gap-1 rounded-[14px] bg-surface p-1">
        {THEMES.map((theme) => (
          <label key={theme} className="flex-1 cursor-pointer select-none">
            <input
              type="radio"
              name="theme"
              className="peer sr-only"
              checked={theme === selected}
              onChange={() => {
                setTheme(theme)
                setSelected(theme)
              }}
            />
            <span className="flex h-11 items-center justify-center rounded-[10px] text-sm outline-2 outline-offset-2 outline-accent peer-checked:bg-cell-same-digit peer-checked:font-semibold peer-focus-visible:outline">
              {strings.themes[theme]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
