const token = (name) => `var(--${name})`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // The palette is only the tokens of src/index.css, so no component can
    // reach for a colour that has no dark counterpart.
    colors: {
      transparent: 'transparent',
      background: token('background'),
      surface: token('surface'),
      'on-surface': token('on-surface'),
      muted: token('muted'),
      accent: token('accent'),
      'on-accent': token('on-accent'),
      outline: token('outline'),
      'outline-strong': token('outline-strong'),
      cell: token('cell'),
      'cell-peer': token('cell-peer'),
      'cell-same-digit': token('cell-same-digit'),
      'cell-selected': token('cell-selected'),
      'cell-mistake': token('cell-mistake'),
      given: token('given'),
      entered: token('entered'),
      revealed: token('revealed'),
      mistake: token('mistake'),
    },
  },
}
