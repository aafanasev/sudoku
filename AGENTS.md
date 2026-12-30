# Sudoku

A Preact single-page game at https://sudoku.afanasev.net. [README.md](README.md) has the rules,
commands, code layout and analytics events. Update it when a change makes it wrong.

## Pull requests and releases

- Work on a branch and open a pull request. Leave the merge to Anatolii unless asked to do it.
- Merging a change to `docs/` releases it to the live site. For a change players will see, run
  `npm run pack` once per pull request. It raises the minor version and rebuilds `docs/`.
- For later commits in the same pull request, rebuild without raising the version again:
  `npm run build && rm -rf docs && mv build docs`.
- Leave `docs/` and the version alone when the site doesn't change. The release workflow fails if
  `docs/` changes under a version that is already released.
- If images of the change already exist, such as screenshots or before and after pictures, add them
  to the pull request description. Don't make images just for this. If you can't upload them to
  GitHub, commit them to the branch, link them by commit
  (`https://raw.githubusercontent.com/aafanasev/sudoku/<commit>/<path>`) and delete them in the
  next commit.
- Say in the pull request what was tested and what wasn't, such as a real iPhone.

## Lessons learned

### Product and design

- It should feel like a native app: no text selection, and a visible reaction to every press. It is
  played mostly as an iPhone home screen app.
- When asked to agree on the UX first, show options as pictures and wait for a choice before coding.
- Don't let the game act for the player. Finishing the board automatically felt weird, so it became
  a button that shows only when it is ready.
- An animation has to be slow enough to see. Filling a digit every 120 ms looked like no animation,
  and 250 ms with a pause before the result screen worked.
- Don't add a splash screen or progress bar. On a fast load it only flashed, and was reverted. An
  empty page while loading is preferred.
- Highlight an option only if it really is a selection. Tapping a level starts the game, so a
  preselected level was confusing.
- Keep the board light: thin digits, thin but clear cell lines, stronger box borders and square
  corners. Heavy digits with dim lines made the grid hard to follow.
- Prefer simple code, such as the browser's own animation API over a library.

### Technical

- Safari on iOS ignores `:active` styles unless the page listens for touches. Keep the empty
  `touchstart` listener in `src/index.tsx`.
- Check visual changes in both themes and both languages at phone size. Chromium doesn't show how
  iOS behaves.
- Players' games and statistics exist only in `localStorage`. When the saved format changes, keep
  reading the old one, as `loadStats` does.
- The live site sends real analytics events, so test on a local build.
- After a release, a phone opens the old version from its cache first, and GitHub Pages can take
  about 10 minutes to serve the new one. The game then switches by itself in the main menu.
