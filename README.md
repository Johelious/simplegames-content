# SimpleGames: remote games

This folder is published on GitHub Pages. The app downloads `catalog.json` each time it starts, and also downloads any new game scripts and icons. **Adding or fixing a game doesn't need a new app release.** The app keeps everything on the phone, so it also works offline.

```
catalog.json        The game list (remote games + changes to the built-in ones)
games/<id>.js       One JavaScript file per game
icons/<id>.png      256x256 white glyph on transparent (optional; without it the tile shows the initial)
dev-push.sh         Try this folder on the phone before publishing
```

## Publish a new game

1. Write `games/my-game.js` (see the API below; `games/pairs.js` is a complete example).
2. Add an entry to `catalog.json`:

```json
{
  "id": "my-game",
  "script": "games/my-game.js",
  "icon": "icons/my-game.png",
  "rev": 1,
  "emoji": "🎲",
  "color": "#0ea5e9",
  "tags": ["numbers"],
  "added": "2026-12-20",
  "countdown": true,
  "name":  { "en": "My Game", "es": "Mi Juego" },
  "rules": { "en": ["Line 1", "Line 2"], "es": ["Línea 1", "Línea 2"] }
}
```

3. Try it on the phone: `./dev-push.sh` (USB). When you're happy: `./dev-push.sh off`.
4. Push to GitHub. Phones pick it up the next time the app opens. It appears on its `added` date, so you can schedule games ahead of time.

**Game of the day:** on its `added` date, the first game in `catalog.json` with that date is shown as "New game of the day". Other remote games are listed at the end of "More games". On days with no new game, the app rotates through every game.

**Changing a published game:** edit the files and **increase `rev`**. Phones only download a game again when its `rev` changes.

**Built-in games:** an entry with just an `id` (for example `"odd-one-out"`) can change `name`, `rules`, `color`, `added` or `tags`, or hide the game with `"hidden": true`.

**Tags:** `letters`, `numbers`, `colors`, `shapes`.

## Game API

A game is one call to `game({ start(ctx) { ... } })`. Draw into `ctx.root` and call `ctx.finish(...)` once when it ends. Modern JavaScript works (`let`/`const`, arrow functions, template strings). There is no DOM, no `fetch` and no timers other than the ones below.

```js
game({
  countdown: true,               // show 3-2-1 before starting (same as the catalog flag)
  start(ctx) {
    const hud = ctx.root.hud();
    const round = hud.pill(ctx.t('Round', 'Ronda'), '1', '/5');
    const clock = ctx.stopwatch(hud.timer());
    const board = ctx.root.grid(4);          // 4 columns of square cells
    const cell = board.div('cell');
    cell.shape('star', '#f59e0b');
    cell.onTap(() => { cell.pop(); round.set('2'); });
    // ...
    ctx.finish({ score: '9/10', detail: ctx.fmtTime(clock.stop()), grid: '🟩🟩🟥', quality: 0.8 });
  },
});
```

### ctx

| | |
|---|---|
| `root` | The game area (an element, see below) |
| `rng.next()` `rng.int(n)` `rng.range(a, b)` `rng.pick(arr)` `rng.shuffle(arr)` | Random numbers, a fresh seed every play. Never use `Math.random()` |
| `t(en, es)` | Text in the player's language |
| `lang` | `'en'` or `'es'` |
| `accent` | The game's color (hex) |
| `colors.ink` `.ink2` `.muted` `.bg` `.surface` `.surface2` `.good` `.bad` `.soft` | Theme colors (follow light/dark mode) |
| `finish({ score, detail, grid, quality })` | End the game. `score` and `detail` are shown and shared. `grid` is a row of 🟩🟥🟨🟧⬜🔴🟢🔵🟡🟣⚡🎯. `quality` is 0..1 and decides the grey matter and the new best |
| `after(ms, fn)` / `every(ms, fn)` | Timers; both return `{ stop() }`. They stop on their own when the player leaves |
| `frame(fn)` | Calls `fn` every frame until it returns `false` |
| `stopwatch(el)` | Counts up in `el` (a `hud.timer()`); returns `{ ms(), stop() }` |
| `addTime(ms)` | Penalty time added to the stopwatch |
| `now()` | Milliseconds |
| `fmtTime(ms)` | `"12.3s"` |
| `lin(x, worst, best)` | 0..1 score for a value (it works when lower is better too) |
| `log(msg)` / `console.log` | Shows in `adb logcat -s Unity` |

### Elements

Each element is built on another element, and each method returns an element, so calls can be chained.

| Build | |
|---|---|
| `div(cls)` | Box |
| `text(str, cls)` | Text (change it with `.set(str)`) |
| `button(label, fn, cls)` | Button (`cls`: `primary`, `ghost`, `right`, `wrong`) |
| `shape(name, color, label)` | `circle` `square` `triangle` `diamond` `hexagon` `star` `plus` |
| `grid(cols, gap = 8, cellHeight)` | Cells in columns. Children are square unless you pass `cellHeight` |
| `box(ratio)` | Area with height = width × ratio |
| `hud()` | Top bar. On it: `pill(label, value, after)` returns the value element; `timer()` |

| Change | |
|---|---|
| `set(text)` · `setShape(name, color, label)` | |
| `onTap(fn)` | |
| `add(cls)` · `remove(cls)` · `toggle(cls, on)` | CSS classes from the app (`cell`, `status`, `right`, `wrong`, `lit`, …) |
| `style(prop, value)` | `bg` `color` `width` `height` `radius` `opacity` `fontSize` `margin` `padding` `border` `borderColor` `scale` `rotate` |
| `visible = true/false` · `clear()` · `destroy()` | |
| `pop()` · `shake()` · `rise(delayMs)` | Animations |

If a script throws an error, the player sees a short message and the error goes to the log. The app never crashes. A script that runs more than 2 seconds without stopping is cut off.
