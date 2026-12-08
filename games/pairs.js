// Pairs: flip two cards at a time and find all 8 matching pairs in as few moves as you can.
game({
  countdown: true,

  start(ctx) {
    const PAIRS = 8;
    const shapes = ctx.rng.shuffle(['circle', 'square', 'triangle', 'diamond', 'hexagon', 'star', 'plus']);
    const colors = ctx.rng.shuffle(['#ef4444', '#3b82f6', '#22a55e', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#334155']);
    const kinds = [];
    for (let i = 0; i < PAIRS; i++) kinds.push({ shape: shapes[i % shapes.length], color: colors[i] });
    const deck = ctx.rng.shuffle(kinds.concat(kinds));

    const hud = ctx.root.hud();
    const pairsEl = hud.pill(ctx.t('Pairs', 'Parejas'), '0', '/' + PAIRS);
    const clock = ctx.stopwatch(hud.timer());
    const board = ctx.root.grid(4, 10);
    board.rise();
    const status = ctx.root.text(ctx.t('Find the matching pairs', 'Encuentra las parejas'), 'status');

    let open = [], found = 0, moves = 0, busy = false;

    const cards = deck.map(kind => {
      const cell = board.div('cell');
      const face = cell.shape(kind.shape, kind.color);
      const card = { kind, cell, face, done: false };
      show(card, false);
      cell.onTap(() => flip(card));
      return card;
    });

    function show(card, up) {
      card.face.visible = up;
      card.cell.style('bg', up ? ctx.colors.surface : ctx.accent);
    }

    function flip(card) {
      if (busy || card.done || open.indexOf(card) >= 0) return;
      show(card, true);
      card.cell.pop();
      open.push(card);
      if (open.length < 2) return;

      moves++;
      const a = open[0], b = open[1];
      open = [];
      if (a.kind === b.kind) {
        a.done = b.done = true;
        found++;
        pairsEl.set(String(found));
        status.set(ctx.t('Match!', '¡Pareja!'));
        ctx.after(250, () => { a.cell.style('opacity', 0.45); b.cell.style('opacity', 0.45); });
        if (found === PAIRS) ctx.after(450, end);
      } else {
        busy = true;
        status.set(ctx.t('Not a pair', 'No son pareja'));
        ctx.after(700, () => { show(a, false); show(b, false); busy = false; });
      }
    }

    function end() {
      const ms = clock.stop();
      const stars = moves <= 11 ? 5 : moves <= 14 ? 4 : moves <= 18 ? 3 : moves <= 23 ? 2 : 1;
      ctx.finish({
        score: ctx.t(moves + ' moves', moves + ' movimientos'),
        detail: ctx.fmtTime(ms),
        grid: '🟩'.repeat(stars) + '⬜'.repeat(5 - stars),
        quality: 0.75 * ctx.lin(moves, 28, 8) + 0.25 * ctx.lin(ms, 90000, 20000),
      });
    }
  },
});
