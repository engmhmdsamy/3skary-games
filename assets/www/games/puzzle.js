/* ألعاب الذكاء الفردية: الذاكرة · 2048 · لغز الأرقام · كانسة الألغام · سودوكو · هانوي · إطفاء الأنوار */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  function fitBox(host, box, pad) {
    function f() {
      const r = host.root.getBoundingClientRect();
      const s = Math.max(120, Math.min(r.width - 12, r.height - 12 - (pad || 0)));
      box.style.width = s + 'px'; box.style.height = s + 'px';
    }
    f(); host.on(window, 'resize', f); setTimeout(f, 50);
    return f;
  }

  /* ============ 1. لعبة الذاكرة ============ */
  A.register({
    id: 'memory', name: 'لعبة الذاكرة', em: '🧠', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'اقلع الكروت المتشابهة بأقل عدد محاولات', keywords: 'memory match',
    start(host) {
      const EMO = ['🍎','🍌','🍇','🍉','🍓','🥕','🍕','🍩','🐱','🐶','🦊','🐼','⚽','🎈','🚗','⭐','🌙','🔥'];
      let pairs = 8, deck, open = [], found = 0, moves = 0, lock = false;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      const sizes = el('div', 'btnRow');
      [['4×4', 8], ['5×4', 10], ['6×4', 12]].forEach(([label, p]) => {
        const b = el('button', 'btn ghost', label);
        b.addEventListener('click', () => { pairs = p; reset(); });
        sizes.appendChild(b);
      });
      wrap.appendChild(sizes);
      host.root.appendChild(wrap);
      function reset() {
        const total = pairs * 2;
        const cols = total === 16 ? 4 : total === 20 ? 5 : 6;
        deck = host.shuffle(EMO.slice(0, pairs).concat(EMO.slice(0, pairs)));
        open = []; found = 0; moves = 0; lock = false;
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
        board.style.gap = '6px';
        deck.forEach((em, i) => {
          const c = el('div', 'cell');
          c.style.aspectRatio = '1/1'; c.style.fontSize = '5.2vmin'; c.style.borderRadius = '12px';
          c.dataset.i = i;
          c.addEventListener('click', () => flip(i, c));
          board.appendChild(c);
        });
        fitBox(host, board, 110);
        upd();
      }
      function upd() {
        const best = host.store.get('best', 0);
        status.innerHTML = 'محاولات: <b>' + moves + '</b> · اتكشف: <b>' + found + '/' + pairs + '</b>' + (best ? ' · أحسن: <b>' + best + '</b>' : '');
      }
      function flip(i, c) {
        if (lock || c.classList.contains('done') || c.dataset.up) return;
        c.dataset.up = '1'; c.textContent = deck[i]; c.style.background = '#22305c';
        host.sound.tap();
        open.push({ i, c });
        if (open.length === 2) {
          moves++; upd();
          const [a, b] = open;
          if (deck[a.i] === deck[b.i]) {
            a.c.classList.add('done'); b.c.classList.add('done');
            a.c.style.background = 'rgba(34,197,94,.28)'; b.c.style.background = 'rgba(34,197,94,.28)';
            found++; open = []; host.sound.ok(); upd();
            if (found === pairs) {
              host.sound.win();
              const bm = host.store.get('best', 0);
              if (!bm || moves < bm) host.store.set('best', moves);
              status.innerHTML = 'خلصت في <b>' + moves + '</b> محاولة 🎉';
            }
          } else {
            lock = true;
            setTimeout(() => {
              a.c.textContent = ''; b.c.textContent = '';
              a.c.style.background = ''; b.c.style.background = '';
              delete a.c.dataset.up; delete b.c.dataset.up;
              open = []; lock = false;
            }, 620);
            host.sound.bad();
          }
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. 2048 ============ */
  A.register({
    id: 'g2048', name: '2048', em: '🔢', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'ادمج الأرقام المتشابهة لحد 2048', keywords: '2048 numbers',
    start(host) {
      let bd, score, over, won;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const COL = { 2: ['#3a4a7a', '#fff'], 4: ['#4a5a8a', '#fff'], 8: ['#f2b179', '#2b1c0d'], 16: ['#f59563', '#2b1c0d'], 32: ['#f67c5f', '#fff'], 64: ['#f65e3b', '#fff'], 128: ['#edcf72', '#2b1c0d'], 256: ['#edcc61', '#2b1c0d'], 512: ['#edc850', '#2b1c0d'], 1024: ['#edc53f', '#2b1c0d'], 2048: ['#edc22e', '#2b1c0d'] };
      const cells = [];
      function reset() {
        bd = Array(16).fill(0); score = 0; over = false; won = false;
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(4,1fr)';
        board.style.gap = '8px';
        cells.length = 0;
        for (let i = 0; i < 16; i++) {
          const c = el('div', 'cell');
          c.style.borderRadius = '12px'; c.style.fontSize = '5vmin'; c.style.fontWeight = '800';
          cells.push(c); board.appendChild(c);
        }
        addTile(); addTile(); paint();
        fitBox(host, board, 110);
      }
      function addTile() {
        const empty = [];
        for (let i = 0; i < 16; i++) if (!bd[i]) empty.push(i);
        if (!empty.length) return;
        const i = empty[host.rnd(empty.length)];
        bd[i] = Math.random() < 0.9 ? 2 : 4;
      }
      function paint() {
        for (let i = 0; i < 16; i++) {
          const v = bd[i], c = cells[i];
          c.textContent = v || '';
          const col = COL[v] || ['#3c3a32', '#fff'];
          c.style.background = v ? col[0] : '#141c36';
          c.style.color = col[1];
          c.style.fontSize = (v >= 1024 ? '3.6vmin' : '5vmin');
        }
        const best = Math.max(host.getBest(), score);
        status.innerHTML = 'نقاط: <b>' + score + '</b> · أحسن: <b>' + best + '</b>';
      }
      function slide(dir) {
        if (over) return;
        const before = bd.join(',');
        const idx = [];
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) idx.push([r, c]);
        const lines = [];
        if (dir === 'left') for (let r = 0; r < 4; r++) lines.push([0,1,2,3].map(c => r * 4 + c));
        if (dir === 'right') for (let r = 0; r < 4; r++) lines.push([3,2,1,0].map(c => r * 4 + c));
        if (dir === 'up') for (let c = 0; c < 4; c++) lines.push([0,1,2,3].map(r => r * 4 + c));
        if (dir === 'down') for (let c = 0; c < 4; c++) lines.push([3,2,1,0].map(r => r * 4 + c));
        lines.forEach(line => {
          const vals = line.map(i => bd[i]).filter(v => v);
          const out = [];
          for (let i = 0; i < vals.length; i++) {
            if (vals[i] === vals[i + 1]) { out.push(vals[i] * 2); score += vals[i] * 2; if (vals[i] * 2 === 2048) won = true; i++; }
            else out.push(vals[i]);
          }
          while (out.length < 4) out.push(0);
          line.forEach((i, k) => bd[i] = out[k]);
        });
        if (bd.join(',') !== before) { addTile(); host.sound.move(); paint(); }
        if (won && !over) { over = true; host.sound.win(); status.innerHTML = 'وصلت 2048! 🎉 نقاطك <b>' + score + '</b>'; host.setBest(score); return; }
        if (!canMove()) { over = true; host.sound.lose(); host.setBest(score); status.innerHTML = 'خلصت الحركات — نقاطك <b>' + score + '</b>'; }
      }
      function canMove() {
        for (let i = 0; i < 16; i++) if (!bd[i]) return true;
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const v = bd[r * 4 + c];
          if (c < 3 && bd[r * 4 + c + 1] === v) return true;
          if (r < 3 && bd[(r + 1) * 4 + c] === v) return true;
        }
        return false;
      }
      host.swipe(board, d => { if (d !== 'tap') slide(d); });
      host.keys({ ArrowLeft: () => slide('left'), ArrowRight: () => slide('right'), ArrowUp: () => slide('up'), ArrowDown: () => slide('down') });
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. لغز الأرقام ============ */
  A.register({
    id: 'slide15', name: 'لغز الأرقام', em: '🧩', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'رتّب الأرقام من 1 لـ 15 في المربع', keywords: '15 puzzle sliding',
    start(host) {
      let bd, moves, over;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      function reset() {
        bd = [];
        for (let i = 1; i <= 15; i++) bd.push(i);
        bd.push(0);
        // shuffle بحركات شرعية عشان تبقى قابلة للحل
        let blank = 15;
        for (let k = 0; k < 400; k++) {
          const opts = [];
          const r = Math.floor(blank / 4), c = blank % 4;
          if (r > 0) opts.push(blank - 4);
          if (r < 3) opts.push(blank + 4);
          if (c > 0) opts.push(blank - 1);
          if (c < 3) opts.push(blank + 1);
          const n = opts[host.rnd(opts.length)];
          bd[blank] = bd[n]; bd[n] = 0; blank = n;
        }
        moves = 0; over = false;
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(4,1fr)';
        board.style.gap = '6px';
        cells.length = 0;
        for (let i = 0; i < 16; i++) {
          const c = el('div', 'cell');
          c.style.fontSize = '6vmin'; c.style.fontWeight = '800'; c.style.borderRadius = '12px';
          c.addEventListener('click', () => tap(i));
          cells.push(c); board.appendChild(c);
        }
        paint(); fitBox(host, board, 100);
      }
      function paint() {
        for (let i = 0; i < 16; i++) {
          const v = bd[i];
          cells[i].textContent = v || '';
          cells[i].style.background = v ? '#22305c' : '#0b1122';
          cells[i].style.color = v ? '#dce8ff' : 'transparent';
        }
        status.innerHTML = 'حركات: <b>' + moves + '</b>';
      }
      function tap(i) {
        if (over) return;
        const blank = bd.indexOf(0);
        const r1 = Math.floor(i / 4), c1 = i % 4, r2 = Math.floor(blank / 4), c2 = blank % 4;
        if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
        bd[blank] = bd[i]; bd[i] = 0; moves++;
        host.sound.tap(); paint();
        if (bd.every((v, k) => v === (k === 15 ? 0 : k + 1))) {
          over = true; host.sound.win();
          status.innerHTML = 'حليتها في <b>' + moves + '</b> حركة 🎉';
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 4. كانسة الألغام ============ */
  A.register({
    id: 'mines', name: 'كانسة الألغام', em: '💣', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'افتح المربعات من غير ما تدوس على لغز', keywords: 'minesweeper',
    start(host) {
      const N = 9, MINES = 10;
      let mine, open, flag, over, started, flagsLeft;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const status = el('div', 'pill', '');
      const tools = el('div', 'btnRow');
      let flagMode = false;
      const fb = el('button', 'btn ghost', '🚩 وضع العلم');
      fb.addEventListener('click', () => { flagMode = !flagMode; fb.style.background = flagMode ? 'rgba(239,68,68,.3)' : ''; });
      tools.appendChild(fb);
      wrap.appendChild(board); wrap.appendChild(tools); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      function reset() {
        mine = Array(N * N).fill(false);
        open = Array(N * N).fill(false);
        flag = Array(N * N).fill(false);
        over = false; started = false; flagsLeft = MINES;
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
        board.style.gap = '3px';
        cells.length = 0;
        for (let i = 0; i < N * N; i++) {
          const c = el('div', 'cell');
          c.style.fontSize = '3.6vmin'; c.style.borderRadius = '6px';
          c.style.background = '#2a3559';
          c.addEventListener('click', () => { if (flagMode) toggleFlag(i); else dig(i); });
          c.addEventListener('contextmenu', e => { e.preventDefault(); toggleFlag(i); });
          cells.push(c); board.appendChild(c);
        }
        paint(); fitBox(host, board, 120);
      }
      function neighbors(i) {
        const r = Math.floor(i / N), c = i % N, out = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < N && cc >= 0 && cc < N) out.push(rr * N + cc);
        }
        return out;
      }
      function place(first) {
        const banned = new Set([first].concat(neighbors(first)));
        let placed = 0;
        while (placed < MINES) {
          const i = host.rnd(N * N);
          if (mine[i] || banned.has(i)) continue;
          mine[i] = true; placed++;
        }
        started = true;
      }
      function dig(i) {
        if (over || open[i] || flag[i]) return;
        if (!started) place(i);
        if (mine[i]) {
          over = true;
          cells[i].style.background = '#ef4444'; cells[i].textContent = '💥';
          mine.forEach((m, k) => { if (m) { cells[k].textContent = '💣'; cells[k].style.background = 'rgba(239,68,68,.25)'; } });
          host.sound.lose(); status.textContent = 'دست على لغز 💥 — جرّب تاني';
          return;
        }
        const stack = [i];
        while (stack.length) {
          const k = stack.pop();
          if (open[k] || flag[k]) continue;
          open[k] = true;
          const nb = neighbors(k).filter(x => mine[x]).length;
          cells[k].style.background = '#141c36';
          cells[k].textContent = nb ? nb : '';
          cells[k].style.color = ['', '#7fd0ff', '#8ef0a0', '#ffd166', '#ff9f9f', '#c9a7ff', '#9ad6ff', '#ffffff', '#ffb3c1'][nb] || '#fff';
          if (!nb) neighbors(k).forEach(x => { if (!open[x] && !mine[x]) stack.push(x); });
        }
        host.sound.tap();
        const closed = open.filter(x => !x).length;
        if (closed === MINES) { over = true; host.sound.win(); status.textContent = 'نضفتها كلها! 🎉'; }
        paint();
      }
      function toggleFlag(i) {
        if (over || open[i]) return;
        flag[i] = !flag[i];
        cells[i].textContent = flag[i] ? '🚩' : '';
        cells[i].style.background = flag[i] ? 'rgba(239,68,68,.2)' : '#2a3559';
        host.sound.tap();
        flagsLeft = MINES - flag.filter(Boolean).length;
        paint();
      }
      function paint() { status.innerHTML = 'أعلام باقية: <b>' + (MINES - flag.filter(Boolean).length) + '</b> من ' + MINES; }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 5. سودوكو ============ */
  A.register({
    id: 'sudoku', name: 'سودوكو', em: '🔲', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'املأ المربع بالأرقام من غير تكرار', keywords: 'sudoku',
    start(host) {
      let sol, puz, cur, sel = -1, fixed;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const pad = el('div', 'pad');
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(pad); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      function makeSolved() {
        const g = Array(81).fill(0);
        function ok(g, i, v) {
          const r = Math.floor(i / 9), c = i % 9;
          for (let k = 0; k < 9; k++) {
            if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false;
          }
          const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
          for (let rr = br; rr < br + 3; rr++) for (let cc = bc; cc < bc + 3; cc++) if (g[rr * 9 + cc] === v) return false;
          return true;
        }
        function fill(i) {
          if (i === 81) return true;
          const nums = host.shuffle([1,2,3,4,5,6,7,8,9]);
          for (const v of nums) {
            if (ok(g, i, v)) { g[i] = v; if (fill(i + 1)) return true; g[i] = 0; }
          }
          return false;
        }
        fill(0);
        return g;
      }
      function reset() {
        sol = makeSolved();
        puz = sol.slice();
        const idxs = host.shuffle(Array.from({ length: 81 }, (_, i) => i));
        for (let k = 0; k < 44; k++) puz[idxs[k]] = 0;
        cur = puz.slice();
        fixed = puz.map(v => v !== 0);
        sel = -1;
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(9,1fr)';
        board.style.gap = '1px';
        board.style.background = '#3a4874';
        board.style.padding = '1px';
        cells.length = 0;
        for (let i = 0; i < 81; i++) {
          const c = el('div', 'cell');
          c.style.fontSize = '3.6vmin'; c.style.borderRadius = '0';
          const r = Math.floor(i / 9), cc = i % 9;
          c.style.borderRight = (cc % 3 === 2 && cc !== 8) ? '2px solid #5d6ea3' : 'none';
          c.style.borderBottom = (r % 3 === 2 && r !== 8) ? '2px solid #5d6ea3' : 'none';
          c.addEventListener('click', () => select(i));
          cells.push(c); board.appendChild(c);
        }
        pad.innerHTML = '';
        for (let v = 1; v <= 9; v++) {
          const b = el('button', 'kbtn', String(v));
          b.addEventListener('click', () => put(v));
          pad.appendChild(b);
        }
        const er = el('button', 'kbtn', '⌫');
        er.addEventListener('click', () => put(0));
        pad.appendChild(er);
        pad.style.gridTemplateColumns = 'repeat(5,1fr)';
        paint(); fitBox(host, board, 210);
      }
      function select(i) { if (fixed[i]) { host.toast('الرقم ده ثابت'); return; } sel = i; paint(); host.sound.tap(); }
      function put(v) {
        if (sel < 0) { host.toast('اختار مربع الأول'); return; }
        if (fixed[sel]) return;
        cur[sel] = v;
        host.sound.tap(); paint();
        checkWin();
      }
      function paint() {
        for (let i = 0; i < 81; i++) {
          const v = cur[i], c = cells[i];
          c.textContent = v || '';
          c.style.color = fixed[i] ? '#dce8ff' : '#7fd0ff';
          c.style.fontWeight = fixed[i] ? '800' : '600';
          c.style.background = i === sel ? 'rgba(0,210,255,.28)' : (fixed[i] ? '#1a2342' : '#141c36');
          if (v && !fixed[i] && sol[i] !== v) c.style.color = '#ff8080';
        }
        const empty = cur.filter(v => !v).length;
        status.innerHTML = 'فاضل <b>' + empty + '</b> مربع';
      }
      function checkWin() {
        if (cur.every((v, i) => v === sol[i])) {
          host.sound.win();
          status.innerHTML = 'حليت السودوكو صح 🎉';
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 6. أبراج هانوي ============ */
  A.register({
    id: 'hanoi', name: 'أبراج هانوي', em: '🗼', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'انقل كل الأقراص للبرج التالت بأقل حركات', keywords: 'hanoi towers',
    start(host) {
      let pegs, moves, sel = -1, disks = 5, over;
      const wrap = el('div', 'wrap');
      const area = el('div', 'row');
      area.style.alignItems = 'flex-end';
      area.style.height = '52vmin';
      area.style.width = '100%';
      const status = el('div', 'pill', '');
      const sizes = el('div', 'btnRow');
      [3, 4, 5, 6].forEach(n => {
        const b = el('button', 'btn ghost', n + ' أقراص');
        b.addEventListener('click', () => { disks = n; reset(); });
        sizes.appendChild(b);
      });
      wrap.appendChild(area); wrap.appendChild(sizes); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const pegEls = [];
      function reset() {
        pegs = [[], [], []];
        for (let i = disks; i >= 1; i--) pegs[0].push(i);
        moves = 0; sel = -1; over = false;
        area.innerHTML = ''; pegEls.length = 0;
        for (let p = 0; p < 3; p++) {
          const col = el('div');
          col.style.flex = '1'; col.style.height = '100%';
          col.style.display = 'flex'; col.style.flexDirection = 'column-reverse';
          col.style.alignItems = 'center'; col.style.justifyContent = 'flex-start';
          col.style.gap = '3px'; col.style.padding = '0 3px';
          col.style.borderRadius = '12px';
          col.style.background = 'linear-gradient(180deg,rgba(255,255,255,.02),rgba(255,255,255,.05))';
          col.style.position = 'relative';
          col.addEventListener('click', () => tap(p));
          pegEls.push(col); area.appendChild(col);
        }
        paint();
      }
      function paint() {
        for (let p = 0; p < 3; p++) {
          pegEls[p].innerHTML = '';
          pegEls[p].style.outline = sel === p ? '2px solid #00d2ff' : 'none';
          pegs[p].forEach((d, k) => {
            const disk = el('div');
            const w = 20 + (d / disks) * 70;
            disk.style.width = w + '%';
            disk.style.height = Math.max(12, 30 - disks * 1.5) + 'px';
            disk.style.borderRadius = '6px';
            disk.style.background = 'linear-gradient(180deg,hsl(' + (d * 42) + ',80%,62%),hsl(' + (d * 42) + ',75%,45%))';
            disk.style.boxShadow = '0 2px 6px rgba(0,0,0,.4)';
            disk.style.flex = '0 0 auto';
            pegEls[p].appendChild(disk);
          });
        }
        status.innerHTML = 'حركات: <b>' + moves + '</b> · أقل ممكن: <b>' + (Math.pow(2, disks) - 1) + '</b>';
      }
      function tap(p) {
        if (over) return;
        if (sel < 0) {
          if (!pegs[p].length) return;
          sel = p; host.sound.tap(); paint(); return;
        }
        if (sel === p) { sel = -1; paint(); return; }
        const from = pegs[sel], to = pegs[p];
        if (to.length && from[from.length - 1] > to[to.length - 1]) {
          host.sound.bad(); host.toast('القرص الكبير مينفعش فوق الصغير');
          sel = -1; paint(); return;
        }
        to.push(from.pop()); moves++; sel = -1; host.sound.move(); paint();
        if (pegs[2].length === disks) {
          over = true; host.sound.win();
          status.innerHTML = 'خلصتها في <b>' + moves + '</b> حركة 🎉';
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 7. إطفاء الأنوار ============ */
  A.register({
    id: 'lights', name: 'إطفاء الأنوار', em: '💡', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'طفي كل اللمبات — كل دوسة بتقلب اللي حواليها', keywords: 'lights out',
    start(host) {
      const N = 5;
      let bd, moves, over;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      function reset() {
        bd = Array(N * N).fill(false);
        // scramble بدوسات عشوائية (مضمون قابل للحل)
        for (let k = 0; k < 9; k++) toggle(host.rnd(N * N), false);
        if (bd.every(v => !v)) toggle(12, false);
        moves = 0; over = false;
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
        board.style.gap = '8px';
        cells.length = 0;
        for (let i = 0; i < N * N; i++) {
          const c = el('div', 'cell');
          c.style.fontSize = '5vmin'; c.style.borderRadius = '14px';
          c.addEventListener('click', () => { if (!over) { toggle(i, true); } });
          cells.push(c); board.appendChild(c);
        }
        paint(); fitBox(host, board, 90);
      }
      function toggle(i, count) {
        const r = Math.floor(i / N), c = i % N;
        [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
          const rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < N && cc >= 0 && cc < N) bd[rr * N + cc] = !bd[rr * N + cc];
        });
        if (count) { moves++; host.sound.tap(); paint(); }
      }
      function paint() {
        for (let i = 0; i < N * N; i++) {
          cells[i].textContent = bd[i] ? '💡' : '';
          cells[i].style.background = bd[i] ? 'linear-gradient(160deg,#4a3a10,#2a2008)' : '#141c36';
          cells[i].style.boxShadow = bd[i] ? '0 0 16px rgba(255,209,102,.45) inset' : 'none';
        }
        status.innerHTML = 'حركات: <b>' + moves + '</b>';
        if (bd.every(v => !v) && !over) { over = true; host.sound.win(); status.innerHTML = 'طفيته كله في <b>' + moves + '</b> حركة 🎉'; }
      }
      reset();
      return { destroy() {} };
    }
  });
})();
