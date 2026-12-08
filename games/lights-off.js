// Lights Off: tapping a cell flips it and its four neighbours. Turn every light off in as few taps as you can.
game({
  countdown: true,

  start(ctx) {
    const N = 5;
    const PRESSES = 3 + ctx.rng.int(2);          // 3..4 hidden taps build today's board, so it is always solvable
    const HINT_MS = 5000;

    // Build the puzzle by tapping random cells on a dark board
    let start, hidden;
    do {
      start = new Array(N * N).fill(false);
      hidden = ctx.rng.shuffle([...Array(N * N).keys()]).slice(0, PRESSES);
      for (const i of hidden) toggleAround(start, i);
    } while (start.filter(x => x).length < 6);   // skip boards where the crosses cancel too much

    // need[i] is true when cell i still has to be tapped (an odd number of times) to finish
    const need = new Array(N * N).fill(false);
    for (const i of hidden) need[i] = true;

    const hud = ctx.root.hud();
    const tapsEl = hud.pill(ctx.t('Taps', 'Toques'), '0', '');
    const clock = ctx.stopwatch(hud.timer());
    const board = ctx.root.grid(N, 8);
    board.rise();
    const status = ctx.root.text(ctx.t('Can be solved in ' + PRESSES + ' taps', 'Se puede resolver en ' + PRESSES + ' toques'), 'status');
    ctx.root.button(ctx.t('Undo', 'Deshacer'), undo, 'ghost');
    ctx.root.button(ctx.t('Hint (+5s)', 'Pista (+5 s)'), hint, 'ghost');

    let lit = start.slice(), taps = 0, hints = 0, over = false, hinted = -1;
    const history = [];

    const cells = lit.map((_, i) => {
      const cell = board.div('cell');
      cell.style('radius', 14);
      cell.onTap(() => tap(i));
      return cell;
    });
    paint();

    function neighbours(i) {
      const r = Math.floor(i / N), c = i % N, out = [i];
      if (r > 0) out.push(i - N);
      if (r < N - 1) out.push(i + N);
      if (c > 0) out.push(i - 1);
      if (c < N - 1) out.push(i + 1);
      return out;
    }

    function toggleAround(arr, i) {
      for (const j of neighbours(i)) arr[j] = !arr[j];
    }

    function paint() {
      lit.forEach((on, i) => {
        cells[i].style('bg', on ? ctx.accent : ctx.colors.surface2);
        cells[i].style('border', i === hinted ? 5 : 0);
        cells[i].style('borderColor', ctx.colors.ink);
      });
    }

    function flip(i) {
      toggleAround(lit, i);
      need[i] = !need[i];
      if (i === hinted) hinted = -1;
      for (const j of neighbours(i)) cells[j].pop();
      paint();
    }

    function tap(i) {
      if (over) return;
      flip(i);
      history.push(i);
      taps++;
      tapsEl.set(String(taps));
      const left = lit.filter(x => x).length;
      if (left === 0) {
        over = true;
        status.set(ctx.t('All off!', '¡Todo apagado!'));
        ctx.after(500, end);
      } else {
        status.set(ctx.t(left + ' lights on', left + ' luces encendidas'));
      }
    }

    function undo() {
      if (over || history.length === 0) { board.shake(); return; }
      flip(history.pop());
      status.set(ctx.t('Last tap undone', 'Último toque deshecho'));
    }

    function hint() {
      if (over) return;
      const todo = need.map((n, i) => n ? i : -1).filter(i => i >= 0);
      if (todo.length === 0) return;
      if (hinted < 0 || !need[hinted]) {
        hinted = ctx.rng.pick(todo);
        hints++;
        ctx.addTime(HINT_MS);
      }
      paint();
      cells[hinted].pop();
      status.set(ctx.t('Tap the marked cell', 'Toca la casilla marcada'));
    }

    function end() {
      const ms = clock.stop();
      const extra = taps - PRESSES + 2 * hints;
      const stars = extra <= 0 ? 5 : extra <= 2 ? 4 : extra <= 5 ? 3 : extra <= 9 ? 2 : 1;
      ctx.finish({
        score: ctx.t(taps + ' taps', taps + ' toques'),
        detail: ctx.fmtTime(ms) + (hints ? ctx.t(' · ' + hints + ' hint' + (hints > 1 ? 's' : ''), ' · ' + hints + ' pista' + (hints > 1 ? 's' : '')) : ''),
        grid: '🟨'.repeat(stars) + '⬜'.repeat(5 - stars),
        quality: 0.75 * ctx.lin(extra, 14, 0) + 0.25 * ctx.lin(ms, 120000, 15000),
      });
    }
  },
});
