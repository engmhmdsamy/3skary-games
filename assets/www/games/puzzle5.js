/* ألغاز ٥: الصناديق (سوكوبان) · ترتيب الكور · السيجة */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  function fitBox(host, box, pad) {
    function f() {
      const r = host.root.getBoundingClientRect();
      const s = Math.max(150, Math.min(r.width - 12, r.height - 12 - (pad || 0)));
      box.style.width = s + 'px'; box.style.height = s + 'px';
    }
    f(); host.on(window, 'resize', f); setTimeout(f, 50);
    return f;
  }

  /* ============ 1. الصناديق ============ */
  A.register({
    id: 'sokoban', name: 'الصناديق', em: '📦', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'زوّق كل صندوق على هدفه — مستويات بتصعب', keywords: 'sokoban boxes',
    start(host) {
      const LEVELS = [
        ['#######',
         '#     #',
         '# .$  #',
         '#  @  #',
         '#  .$ #',
         '#     #',
         '#######'],
        ['########',
         '#      #',
         '# .$.  #',
         '#  @   #',
         '# .$.  #',
         '#      #',
         '########'],
        ['#########',
         '#       #',
         '# .$ .$ #',
         '#   @   #',
         '# .$ .$ #',
         '#       #',
         '#########']
      ];
      let grid, px, py, moves, level, won;
      const wrap = el('div', 'wrap');
      const board = el('div');
      board.style.display = 'grid';
      board.style.gap = '1px';
      const info = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(info);
      host.root.appendChild(wrap);
      const cells = [];
      function load(lv) {
        level = lv;
        const map = LEVELS[lv % LEVELS.length];
        const H = map.length, W = map[0].length;
        grid = [];
        for (let r = 0; r < H; r++) {
          grid.push([]);
          for (let c = 0; c < W; c++) {
            const ch = map[r][c];
            grid[r].push(ch === '#' ? 1 : ch === '.' ? 2 : ch === '$' ? 3 : ch === '@' ? 4 : ch === '*' ? 5 : 0);
            if (ch === '@') { px = r; py = c; }
          }
        }
        moves = 0; won = false;
        board.innerHTML = ''; cells.length = 0;
        board.style.gridTemplateColumns = 'repeat(' + W + ',1fr)';
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
          const d = el('div', 'cell');
          d.style.borderRadius = '2px'; d.style.padding = '8px 0'; d.style.fontSize = '3.6vmin';
          cells.push(d); board.appendChild(d);
        }
        fitBox(host, board, 80);
        paint();
      }
      function paint() {
        let i = 0;
        for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[r].length; c++) {
          const v = grid[r][c], d = cells[i++];
          const isPlayer = (r === px && c === py);
          d.textContent = '';
          if (v === 1) { d.style.background = '#2c3a6b'; }
          else if (v === 2) { d.style.background = '#141c36'; d.textContent = '•'; d.style.color = '#ffd166'; }
          else if (v === 3) { d.style.background = '#141c36'; d.textContent = '📦'; }
          else if (v === 5) { d.style.background = '#141c36'; d.textContent = '✅'; }
          else d.style.background = '#0f1730';
          if (isPlayer) { d.textContent = '🧍'; }
        }
        info.innerHTML = 'مستوى <b>' + (level + 1) + '</b> · حركات <b>' + moves + '</b>' + (won ? ' · خلصت! 🎉' : '');
      }
      function move(dx, dy) {
        if (won) { load(level + 1); return; }
        const nr = px + dx, nc = py + dy;
        if (nr < 0 || nc < 0 || nr >= grid.length || nc >= grid[0].length) return;
        if (grid[nr][nc] === 1) return;
        if (grid[nr][nc] === 3 || grid[nr][nc] === 5) {
          const br = nr + dx, bc = nc + dy;
          if (grid[br][bc] === 1 || grid[br][bc] === 3 || grid[br][bc] === 5) return;
          grid[br][bc] = grid[br][bc] === 2 ? 5 : 3;
          grid[nr][nc] = grid[nr][nc] === 5 ? 2 : 0;
        }
        px = nr; py = nc; moves++;
        host.sound.tap(); paint();
        if (!grid.some(row => row.some(v => v === 3))) { won = true; host.sound.win(); paint(); }
      }
      host.swipe(board, d => {
        if (d === 'left') move(0, -1);
        else if (d === 'right') move(0, 1);
        else if (d === 'up') move(-1, 0);
        else if (d === 'down') move(1, 0);
      });
      host.keys({ ArrowLeft: () => move(0, -1), ArrowRight: () => move(0, 1), ArrowUp: () => move(-1, 0), ArrowDown: () => move(1, 0) });
      load(0);
      return { destroy() {} };
    }
  });

  /* ============ 2. ترتيب الكور ============ */
  A.register({
    id: 'ballsort', name: 'ترتيب الكور', em: '🔴', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'رتّب الكور بنفس اللون في كل أنبوبة', keywords: 'ball sort colors',
    start(host) {
      const CAP = 4, COLORS = ['#e5484d', '#3d7bff', '#30a46c', '#f5c518', '#a855f7'];
      let tubes, sel, moves, won, nColors;
      const wrap = el('div', 'wrap');
      const board = el('div', 'row');
      board.style.alignItems = 'flex-end';
      board.style.gap = '8px';
      const info = el('div', 'pill', '');
      const btns = el('div', 'btnRow');
      wrap.appendChild(board); wrap.appendChild(btns); wrap.appendChild(info);
      host.root.appendChild(wrap);
      function reset(colors) {
        nColors = colors || 4;
        tubes = [];
        for (let i = 0; i < nColors; i++) {
          const t = [];
          for (let k = 0; k < CAP; k++) t.push(i);
          tubes.push(t);
        }
        // خلط بحركات عشوائية صحيحة
        for (let k = 0; k < 300; k++) {
          const a = host.rnd(tubes.length), b = host.rnd(tubes.length);
          if (a === b) continue;
          if (!tubes[a].length || tubes[b].length >= CAP) continue;
          tubes[b].push(tubes[a].pop());
        }
        tubes.push([], []);
        sel = -1; moves = 0; won = false;
        paint();
      }
      function paint() {
        board.innerHTML = '';
        const h = Math.min(120, Math.max(80, window.innerHeight * 0.16));
        tubes.forEach((t, i) => {
          const box = el('div');
          box.style.width = '34px'; box.style.height = h + 'px';
          box.style.borderRadius = '8px';
          box.style.border = '2px solid ' + (sel === i ? '#00d2ff' : 'rgba(255,255,255,.2)');
          box.style.display = 'flex'; box.style.flexDirection = 'column-reverse';
          box.style.justifyContent = 'flex-start';
          box.style.padding = '3px'; box.style.gap = '2px';
          box.style.cursor = 'pointer';
          t.forEach(col => {
            const b = el('div');
            b.style.width = '100%'; b.style.height = (h - 12) / CAP - 2 + 'px';
            b.style.borderRadius = '6px';
            b.style.background = COLORS[col];
            box.appendChild(b);
          });
          box.addEventListener('click', () => tap(i));
          board.appendChild(box);
        });
        btns.innerHTML = '';
        const b = el('button', 'btn ghost', 'من الأول'); b.addEventListener('click', () => reset(nColors)); btns.appendChild(b);
        info.innerHTML = 'حركات: <b>' + moves + '</b>' + (won ? ' · رتبتهم كلهم! 🎉' : '');
      }
      function tap(i) {
        if (won) return;
        if (sel < 0) {
          if (!tubes[i].length) return;
          sel = i; host.sound.tap(); paint(); return;
        }
        if (sel === i) { sel = -1; paint(); return; }
        const from = tubes[sel], to = tubes[i];
        const col = from[from.length - 1];
        if (to.length >= CAP || (to.length && to[to.length - 1] !== col)) { host.sound.bad(); sel = -1; paint(); return; }
        to.push(from.pop()); moves++; sel = -1;
        host.sound.move(); paint();
        const done = tubes.every(t => t.length === 0 || (t.length === CAP && t.every(x => x === t[0])));
        if (done) { won = true; host.sound.win(); paint(); }
      }
      reset(4);
      return { destroy() {} };
    }
  });

  /* ============ 3. السيجة ============ */
  A.register({
    id: 'morris', name: 'السيجة', em: '⭕', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: 'لعبة السيجة الكلاسيكية — صف ٣ على خط', keywords: 'morris mills سيجة',
    start(host) {
      // 24 نقطة: 3 حلقات × 8
      const RINGS = [
        [[0, 0], [0, 3], [0, 6], [3, 6], [6, 6], [6, 3], [6, 0], [3, 0]],
        [[1, 1], [1, 3], [1, 5], [3, 5], [5, 5], [5, 3], [5, 1], [3, 1]],
        [[2, 2], [2, 3], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [3, 2]]
      ];
      const LINES = [
        [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0],
        [8, 9, 10], [10, 11, 12], [12, 13, 14], [14, 15, 8],
        [16, 17, 18], [18, 19, 20], [20, 21, 22], [22, 23, 16],
        [1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23]
      ];
      const ADJ = (() => {
        const a = [];
        for (let i = 0; i < 24; i++) a.push([]);
        LINES.forEach(l => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j && a[l[i]].indexOf(l[j]) < 0) a[l[i]].push(l[j]); });
        return a;
      })();
      let bd, toPlace, sel, phase, turn, msg, over;
      const wrap = el('div', 'wrap');
      const board = el('div');
      board.style.position = 'relative';
      board.style.background = '#141c36';
      board.style.borderRadius = '12px';
      const info = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(info);
      host.root.appendChild(wrap);
      const dots = [];
      function reset() {
        bd = Array(24).fill(0);
        toPlace = { 1: 9, 2: 9 };
        sel = -1; phase = 'place'; turn = 1; msg = ''; over = false;
        board.innerHTML = ''; dots.length = 0;
        const size = Math.max(160, Math.min(host.root.clientWidth - 16, host.root.clientHeight - 90));
        board.style.width = size + 'px'; board.style.height = size + 'px';
        const cell = size / 7;
        // خطوط
        RINGS.forEach((ring, ri) => {
          const pos = ring.map(([r, c]) => [c * cell + cell / 2, r * cell + cell / 2]);
          for (let i = 0; i < 8; i++) {
            const a = pos[i], b = pos[(i + 1) % 8];
            const ln = el('div');
            const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            ln.style.position = 'absolute';
            ln.style.width = len + 'px'; ln.style.height = '3px';
            ln.style.background = 'rgba(255,255,255,.14)';
            ln.style.left = a[0] + 'px'; ln.style.top = a[1] + 'px';
            ln.style.transformOrigin = '0 50%';
            ln.style.transform = 'rotate(' + Math.atan2(b[1] - a[1], b[0] - a[0]) + 'rad)';
            board.appendChild(ln);
          }
        });
        // وصلات بين الحلقات
        [[1, 9], [3, 11], [5, 13], [7, 15]].forEach(([a, b]) => {
          const pa = pointOf(a, cell), pb = pointOf(b, cell);
          const ln = el('div');
          ln.style.position = 'absolute';
          ln.style.width = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) + 'px';
          ln.style.height = '3px';
          ln.style.background = 'rgba(255,255,255,.14)';
          ln.style.left = pa[0] + 'px'; ln.style.top = pa[1] + 'px';
          ln.style.transformOrigin = '0 50%';
          ln.style.transform = 'rotate(' + Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) + 'rad)';
          board.appendChild(ln);
        });
        for (let i = 0; i < 24; i++) {
          const [x, y] = pointOf(i, cell);
          const d = el('div');
          d.style.position = 'absolute';
          d.style.width = '30px'; d.style.height = '30px';
          d.style.borderRadius = '50%';
          d.style.left = (x - 15) + 'px'; d.style.top = (y - 15) + 'px';
          d.style.display = 'grid'; d.style.placeItems = 'center';
          d.style.cursor = 'pointer';
          d.style.zIndex = '2';
          d.addEventListener('click', () => tap(i));
          dots[i] = d; board.appendChild(d);
        }
        paint();
      }
      function pointOf(i, cell) {
        const ri = i < 8 ? 0 : i < 16 ? 1 : 2;
        const k = i % 8;
        const [r, c] = RINGS[ri][k];
        return [c * cell + cell / 2, r * cell + cell / 2];
      }
      function paint() {
        for (let i = 0; i < 24; i++) {
          const v = bd[i];
          dots[i].style.background = v === 1 ? '#5ee7ff' : v === 2 ? '#ff9f68' : 'rgba(255,255,255,.18)';
          dots[i].style.boxShadow = sel === i ? '0 0 0 3px #ffd166' : 'none';
          dots[i].style.border = v ? '2px solid rgba(0,0,0,.3)' : '1px solid rgba(255,255,255,.25)';
        }
        info.innerHTML = 'أنت (أزرق): <b>' + (toPlace[1] ? toPlace[1] + ' للتحميل' : countOf(1) + ' قطع') + '</b> · الكمبيوتر: <b>' + (toPlace[2] ? toPlace[2] : countOf(2)) + '</b>' + (msg ? ' · ' + msg : '');
      }
      function countOf(p) { return bd.filter(v => v === p).length; }
      function millAt(i, p) {
        return LINES.some(l => l.indexOf(i) >= 0 && l.every(k => bd[k] === p));
      }
      function tap(i) {
        if (over || turn !== 1) return;
        if (phase === 'place') {
          if (bd[i]) return;
          bd[i] = 1; toPlace[1]--; host.sound.tap();
          if (millAt(i, 1)) {
            const victim = pickVictim(2);
            if (victim >= 0) { bd[victim] = 0; msg = 'قفلت خط — شلت قطعة!'; host.sound.ok(); }
          }
          if (!toPlace[1]) phase = 'move';
          paint();
          if (countOf(2) < 3 && phase === 'move') return finish(true);
          turn = 2; setTimeout(aiTurn, 500);
          return;
        }
        // مرحلة الحركة
        if (sel < 0) {
          if (bd[i] === 1) { sel = i; host.sound.tap(); paint(); }
          return;
        }
        if (bd[i] === 1) { sel = i; paint(); return; }
        if (ADJ[sel].indexOf(i) < 0 || bd[i]) { host.toast('الحركة لازم على خط'); return; }
        const from = sel;
        bd[from] = 0; bd[i] = 1; sel = -1; host.sound.move();
        if (millAt(i, 1)) {
          const victim = pickVictim(2);
          if (victim >= 0) { bd[victim] = 0; msg = 'قفلت خط!'; host.sound.ok(); }
        }
        paint();
        if (countOf(2) < 3 || !hasMoves(2)) return finish(true);
        turn = 2; setTimeout(aiTurn, 500);
      }
      function pickVictim(p) {
        const cands = [];
        for (let i = 0; i < 24; i++) if (bd[i] === p && !millAt(i, p)) cands.push(i);
        if (!cands.length) return -1;
        return cands[host.rnd(cands.length)];
      }
      function hasMoves(p) {
        for (let i = 0; i < 24; i++) if (bd[i] === p) for (const j of ADJ[i]) if (!bd[j]) return true;
        return false;
      }
      function aiTurn() {
        if (over) return;
        if (phase === 'place') {
          let best = -1, bs = -1;
          for (let i = 0; i < 24; i++) {
            if (bd[i]) continue;
            let s = Math.random();
            bd[i] = 2;
            if (millAt(i, 2)) s += 10;
            bd[i] = 0;
            if (s > bs) { bs = s; best = i; }
          }
          if (best < 0) return;
          bd[best] = 2; toPlace[2]--;
          if (millAt(best, 2)) {
            const v = pickVictim(1);
            if (v >= 0) bd[v] = 0;
          }
          if (!toPlace[2]) phase = 'move';
          host.sound.move(); paint();
          if (countOf(1) < 3 && phase === 'move') return finish(false);
          turn = 1; return;
        }
        let best = null, bs = -1;
        for (let i = 0; i < 24; i++) {
          if (bd[i] !== 2) continue;
          for (const j of ADJ[i]) {
            if (bd[j]) continue;
            let s = Math.random();
            bd[i] = 0; bd[j] = 2;
            if (millAt(j, 2)) s += 10;
            bd[j] = 0; bd[i] = 2;
            if (s > bs) { bs = s; best = [i, j]; }
          }
        }
        if (!best) return finish(true);
        bd[best[0]] = 0; bd[best[1]] = 2;
        if (millAt(best[1], 2)) {
          const v = pickVictim(1);
          if (v >= 0) bd[v] = 0;
        }
        host.sound.move(); paint();
        if (countOf(1) < 3 || !hasMoves(1)) return finish(false);
        turn = 1;
      }
      function finish(won) {
        over = true;
        info.innerHTML = won ? 'كسبت! 🎉' : 'الكمبيوتر كسب 😅';
        won ? host.sound.win() : host.sound.lose();
        const b = el('button', 'btn', 'لعبة جديدة'); b.addEventListener('click', reset); wrap.appendChild(b);
      }
      reset();
      return { destroy() {} };
    }
  });
})();
