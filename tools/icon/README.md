# App icon

`IconGen.java` draws every launcher asset the app ships. The icon is a 3×3 sudoku grid on the
accent blue, with the centre cell highlighted the same way the game highlights a selected cell.

It is the source of truth: edit the drawing routine rather than the generated PNGs, then
re-run it from the repository root.

```sh
java tools/icon/IconGen.java
```

Requires a JDK (17+); it uses Java2D and writes straight into the source tree:

| Output | Purpose |
| --- | --- |
| `mipmap-*/ic_launcher.png`, `ic_launcher_round.png` | Legacy launcher icons, 48–192 px |
| `mipmap-*/ic_launcher_foreground.png` | Adaptive-icon foreground, sized to the 66/108 dp safe circle |
| `mipmap-*/ic_launcher_monochrome.png` | Themed icons (Android 13+); the highlighted digit is knocked out so the layer stays a single tintable colour |
| `AppIcon.appiconset/app-icon-1024.png` | iOS marketing icon, full-bleed and opaque as the App Store requires |

The adaptive background is a vector gradient in `drawable/ic_launcher_background.xml` and is not
generated — keep its two stops in step with `BLUE_TOP` and `BLUE_BOTTOM` if the palette changes.
