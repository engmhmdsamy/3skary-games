/* لوح ٥: ناطحات السحاب · سلم وثعبان · 2048 كبير */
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

  /* ============ 1. ناطحات السحاب ============ */
  A.register({
    id: 'skyscrapers', name: 'ناطحات السحاب', em: '🏙️', tag: 'ذكاء', cats: ['brain'],
    desc: '٤×٤ — كل صف وعمود من غير تكرار، والأرقام على الأطراف تقول إنت شايف كام', keywords: 'skyscrapers logic',
    start(host) {
      const N = 4;
      let sol, grid, clues;
      const wrap = el('div', 'wrap');
      const board = el('div');
      board.style.display = 'grid';
      board.style.gap = '3px';
      const info = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(info);
      host.root.appendChild(wrap);
      const cells = [];
      function visible(line) {
        let max = 0, n = 0;
        line.forEach(v => { if (v > max) { max = v; n++; } });
        return n;
      }
      function makeLatin() {
        const base = host.shuffle([1, 2, 3, 4]);
        const g = [];
        for (let r = 0; r < N; r++) {
          const row = [];
          for (let c = 0; c < N; c++) row.push(base[(c + r) % N]);
          g.push(row);
        }
        // لف الصفوف والأعمدة بشكل عشوائي
        host.shuffle([0, 1, 2, 3]).forEach((r, i) => { if (i % 2) { const t = g[r]; g[r] = g[(r + 1) % 4]; g[(r + 1) % 4] = t; } });
        return g;
      }
      function reset() {
        sol = makeLatin();
        grid = [];
        for (let r = 0; r < N; r++) grid.push([0, 0, 0, 0]);
        clues = { top: [], bottom: [], left: [], right: [] };
        for (let c = 0; c < N; c++) {
          const col = [0, 1, 2, 3].map(r => sol[r][c]);
          clues.top.push(visible(col));
          clues.bottom.push(visible(col.slice().reverse()));
        }
        for (let r = 0; r < N; r++) {
          clues.left.push(visible(sol[r]));
          clues.right.push(visible(sol[r].slice().reverse()));
        }
        board.innerHTML = ''; cells.length = 0;
        board.style.gridTemplateColumns = '28px repeat(' + N + ',1fr) 28px';
        // صف تلميحات فوق
        board.appendChild(el('div', '', ''));
        for (let c = 0; c < N; c++) {
          const d = el('div', '', String(clues.top[c]));
          d.style.color = '#ffd166'; d.style.fontSize = '13px'; d.style.textAlign = 'center';
          board.appendChild(d);
        }
        board.appendChild(el('div', '', ''));
        for (let r = 0; r < N; r++) {
          const l = el('div', '', String(clues.left[r]));
          l.style.color = '#ffd166'; l.style.fontSize = '13px'; l.style.display = 'grid'; l.style.placeItems = 'center';
          board.appendChild(l);
          for (let c = 0; c < N; c++) {
            const i = r * N + c;
            const d = el('div', 'cell');
            d.style.borderRadius = '6px'; d.style.padding = '10px 0'; d.style.fontSize = '18px';
            d.addEventListener('click', () => tap(r, c));
            cells[i] = d; board.appendChild(d);
          }
          const rt = el('div', '', String(clues.right[r]));
          rt.style.color = '#ffd166'; rt.style.fontSize = '13px'; rt.style.display = 'grid'; rt.style.placeItems = 'center';
          board.appendChild(rt);
        }
        board.appendChild(el('div', '', ''));
        for (let c = 0; c < N; c++) {
          const d = el('div', '', String(clues.bottom[c]));
          d.style.color = '#ffd166'; d.style.fontSize = '13px'; d.style.textAlign = 'center';
          board.appendChild(d);
        }
        fitBox(host, board, 70);
        paint();
      }
      function tap(r, c) {
        grid[r][c] = (grid[r][c] + 1) % 5;
        host.sound.tap(); paint(); check();
      }
      function paint() {
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const v = grid[r][c];
          const d = cells[r * N + c];
          d.textContent = v || '';
          d.style.background = v ? '#22305c' : '#141c36';
          d.style.color = v && sol[r][c] === v ? '#8ef0a0' : '#dce8ff';
        }
        info.innerHTML = 'دوس على المربع يغيّر الرقم';
      }
      function check() {
        for (let r = 0; r < N; r++) {
          const row = grid[r];
          if (new Set(row).size !== N || row.indexOf(0) >= 0) return;
        }
        for (let c = 0; c < N; c++) {
          const col = [0, 1, 2, 3].map(r => grid[r][c]);
          if (new Set(col).size !== N) return;
        }
        for (let c = 0; c < N; c++) {
          const col = [0, 1, 2, 3].map(r => grid[r][c]);
          if (visible(col) !== clues.top[c] || visible(col.slice().reverse()) !== clues.bottom[c]) return;
        }
        for (let r = 0; r < N; r++) {
          if (visible(grid[r]) !== clues.left[r] || visible(grid[r].slice().reverse()) !== clues.right[r]) return;
        }
        host.sound.win();
        info.innerHTML = 'حليتها صح! 🎉';
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. سلم وثعبان ============ */
  A.register({
    id: 'snakeladder', name: 'سلم وثعبان', em: '🎲', tag: 'ضد الكمبيوتر', cats: ['friends', 'arcade'],
    desc: 'ارمى الزهر واطلع السلالم — أول واحد يوصل ١٠٠', keywords: 'snakes ladders سلم ثعبان',
    start(host) {
      const LADDER = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 };
      const SNAKE = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 };
      let pos, aiPos, turn, over, msg, rolling;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(10,1fr)';
      board.style.gap = '1px';
      const top = el('div', 'row');
      const btn = el('button', 'btn', 'ارمى الزهر 🎲');
      wrap.appendChild(top); wrap.appendChild(board); wrap.appendChild(btn);
      host.root.appendChild(wrap);
      const cells = [];
      function reset() {
        pos = 0; aiPos = 0; turn = 1; over = false; msg = '';
        board.innerHTML = ''; cells.length = 0;
        for (let i = 0; i < 100; i++) {
          const d = el('div', 'cell');
          d.style.fontSize = '2.4vmin'; d.style.padding = '3px 0'; d.style.borderRadius = '3px';
          d.style.minHeight = '0';
          cells.push(d); board.appendChild(d);
        }
        fitBox(host, board, 120);
        paint();
      }
      function label(n) {
        if (LADDER[n]) return n + '⬆️' + LADDER[n];
        if (SNAKE[n]) return n + '⬇️' + SNAKE[n];
        return String(n);
      }
      function paint() {
        for (let i = 0; i < 100; i++) {
          const n = i + 1;
          cells[i].textContent = label(n);
          cells[i].style.background = LADDER[n] ? 'rgba(34,197,94,.22)' : SNAKE[n] ? 'rgba(239,68,68,.22)' : '#141c36';
        }
        if (pos > 0) { cells[pos - 1].style.background = 'rgba(0,210,255,.5)'; cells[pos - 1].textContent = '🧍' + pos; }
        if (aiPos > 0) { cells[aiPos - 1].style.background = 'rgba(255,159,104,.5)'; cells[aiPos - 1].textContent = '🤖' + aiPos; }
        top.innerHTML = '<span class="pill">أنت: <b>' + pos + '</b></span><span class="pill">الكمبيوتر: <b>' + aiPos + '</b></span>' + (msg ? '<span class="pill">' + msg + '</span>' : '');
      }
      function roll() {
        if (over || rolling) return;
        rolling = true;
        const d = 1 + host.rnd(6);
        host.sound.tap();
        msg = 'جبت ' + d;
        move(d, true);
      }
      function move(d, mine) {
        if (mine) {
          pos = Math.min(100, pos + d);
          if (LADDER[pos]) { pos = LADDER[pos]; msg += ' · سلم!'; }
          else if (SNAKE[pos]) { pos = SNAKE[pos]; msg += ' · ثعبان!'; }
        } else {
          aiPos = Math.min(100, aiPos + d);
          if (LADDER[aiPos]) aiPos = LADDER[aiPos];
          else if (SNAKE[aiPos]) aiPos = SNAKE[aiPos];
        }
        paint();
        if (mine && pos >= 100) { over = true; rolling = false; host.sound.win(); msg = 'كسبت! 🎉'; paint(); return; }
        if (!mine && aiPos >= 100) { over = true; rolling = false; host.sound.lose(); msg = 'الكمبيوتر كسب 😅'; paint(); return; }
        if (mine) { turn = 2; setTimeout(() => { move(1 + host.rnd(6), false); rolling = false; turn = 1; }, 650); }
      }
      btn.addEventListener('click', () => { if (over) { reset(); return; } roll(); });
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. 2048 كبير ============ */
  A.register({
    id: 'g2048big', name: '2048 كبير', em: '🔢', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'نسخة ٥×٥ — مساحة أكبر وأرقام أكبر', keywords: '2048 big',
    start(host) {
      const N = 5;
      let bd, score, over, won;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const COL = { 2: '#3a4a7a', 4: '#4a5a8a', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e', 4096: '#e2b100' };
      const cells = [];
      function reset() {
        bd = Array(N * N).fill(0); score = 0; over = false; won = false;
        board.innerHTML = ''; cells.length = 0;
        board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
        board.style.gap = '6px';
        for (let i = 0; i < N * N; i++) {
          const c = el('div', 'cell');
          c.style.borderRadius = '10px'; c.style.fontWeight = '800';
          cells.push(c); board.appendChild(c);
        }
        addTile(); addTile(); paint();
        fitBox(host, board, 90);
      }
      function addTile() {
        const empty = [];
        for (let i = 0; i < N * N; i++) if (!bd[i]) empty.push(i);
        if (!empty.length) return;
        bd[empty[host.rnd(empty.length)]] = Math.random() < 0.9 ? 2 : 4;
      }
      function paint() {
        for (let i = 0; i < N * N; i++) {
          const v = bd[i], c = cells[i];
          c.textContent = v || '';
          c.style.background = v ? (COL[v] || '#3c3a32') : '#141c36';
          c.style.color = v >= 8 ? '#2b1c0d' : '#fff';
          c.style.fontSize = (v >= 1024 ? '3vmin' : '4.2vmin');
        }
        status.innerHTML = 'نقاط: <b>' + score + '</b> · أحسن: <b>' + Math.max(host.getBest(), score) + '</b>';
      }
      function slide(dir) {
        if (over) return;
        const before = bd.join(',');
        const lines = [];
        for (let r = 0; r < N; r++) {
          const line = [];
          for (let c = 0; c < N; c++) line.push(r * N + c);
          lines.push(dir === 'left' ? line : line.slice().reverse());
        }
        if (dir === 'up' || dir === 'down') {
          lines.length = 0;
          for (let c = 0; c < N; c++) {
            const line = [];
            for (let r = 0; r < N; r++) line.push(r * N + c);
            lines.push(dir === 'up' ? line : line.slice().reverse());
          }
        }
        lines.forEach(line => {
          const vals = line.map(i => bd[i]).filter(v => v);
          const out = [];
          for (let i = 0; i < vals.length; i++) {
            if (vals[i] === vals[i + 1]) { out.push(vals[i] * 2); score += vals[i] * 2; if (vals[i] * 2 >= 2048) won = true; i++; }
            else out.push(vals[i]);
          }
          while (out.length < N) out.push(0);
          line.forEach((i, k) => bd[i] = out[k]);
        });
        if (bd.join(',') !== before) { addTile(); host.sound.move(); paint(); }
        if (won && !over) { over = true; host.sound.win(); host.setBest(score); status.innerHTML = 'وصلت 2048! 🎉 نقاطك <b>' + score + '</b>'; return; }
        if (!canMove()) { over = true; host.sound.lose(); host.setBest(score); status.innerHTML = 'خلصت الحركات — نقاطك <b>' + score + '</b>'; }
      }
      function canMove() {
        for (let i = 0; i < N * N; i++) if (!bd[i]) return true;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const v = bd[r * N + c];
          if (c < N - 1 && bd[r * N + c + 1] === v) return true;
          if (r < N - 1 && bd[(r + 1) * N + c] === v) return true;
        }
        return false;
      }
      host.swipe(board, d => { if (d !== 'tap') slide(d); });
      host.keys({ ArrowLeft: () => slide('left'), ArrowRight: () => slide('right'), ArrowUp: () => slide('up'), ArrowDown: () => slide('down') });
      reset();
      return { destroy() {} };
    }
  });
})();
