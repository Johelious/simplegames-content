// Lights Off: tapping a cell flips it and its four neighbours. Turn every light off in as few taps as you can.
game({
  countdown: true,

  start(ctx) {
    const N = 5;
    const PRESSES = 5 + ctx.rng.int(3);          // 5..7 hidden taps build today's board, so it is always solvable

    // Build the puzzle by tapping random cells on a dark board
    let start;
    do {
      start = new Array(N * N).fill(false);
      const picks = ctx.rng.shuffle([...Array(N * N).keys()]).slice(0, PRESSES);
      for (const i of picks) toggleAround(start, i);
    } while (start.filter(x => x).length < 4);   // some tap sets cancel out; ask for a real puzzle

    const hud = ctx.root.hud();
    const tapsEl = hud.pill(ctx.t('Taps', 'Toques'), '0', '');
    const clock = ctx.stopwatch(hud.timer());
    const board = ctx.root.grid(N, 8);
    board.rise();
    const status = ctx.root.text(ctx.t('Can be solved in ' + PRESSES + ' taps', 'Se puede resolver en ' + PRESSES + ' toques'), 'status');
    ctx.root.button(ctx.t('Start over', 'Empezar de nuevo'), restart, 'ghost');

    let lit = start.slice(), taps = 0, over = false;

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
      lit.forEach((on, i) => cells[i].style('bg', on ? ctx.accent : ctx.colors.surface2));
    }

    function tap(i) {
      if (over) return;
      toggleAround(lit, i);
      for (const j of neighbours(i)) cells[j].pop();
      taps++;
      tapsEl.set(String(taps));
      paint();
      const left = lit.filter(x => x).length;
      if (left === 0) {
        over = true;
        status.set(ctx.t('All off!', '¡Todo apagado!'));
        ctx.after(500, end);
      } else {
        status.set(ctx.t(left + ' lights on', left + ' luces encendidas'));
      }
    }

    function restart() {
      if (over) return;
      lit = start.slice();
      paint();
      board.shake();
      status.set(ctx.t('Back to the start (taps still count)', 'Vuelta al principio (los toques siguen contando)'));
    }

    function end() {
      const ms = clock.stop();
      const extra = taps - PRESSES;
      const stars = extra <= 0 ? 5 : extra <= 3 ? 4 : extra <= 7 ? 3 : extra <= 12 ? 2 : 1;
      ctx.finish({
        score: ctx.t(taps + ' taps', taps + ' toques'),
        detail: ctx.fmtTime(ms),
        grid: '🟨'.repeat(stars) + '⬜'.repeat(5 - stars),
        quality: 0.75 * ctx.lin(taps, PRESSES * 3 + 6, PRESSES) + 0.25 * ctx.lin(ms, 150000, 20000),
      });
    }
  },
});
