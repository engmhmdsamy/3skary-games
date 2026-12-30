/* ألغاز ٤: نونوجرام · سودوكو ٦×٦ · سودوكو ٤×٤ · أكمل النمط */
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

  /* ============ 1. نونوجرام ============ */
  A.register({
    id: 'nonogram', name: 'نونوجرام', em: '⬛', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'املأ المربعات حسب الأرقام في كل صف وعمود', keywords: 'nonogram picross',
    start(host) {
      const N = 5;
      let sol, grid, clues, won;
      const wrap = el('div', 'wrap');
      const board = el('div');
      board.style.display = 'grid';
      board.style.gap = '2px';
      const info = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(info);
      host.root.appendChild(wrap);
      const cells = [];
      function clueFor(line) {
        const out = []; let run = 0;
        line.forEach(v => { if (v) run++; else if (run) { out.push(run); run = 0; } });
        if (run) out.push(run);
        return out.length ? out : [0];
      }
      function reset() {
        // ارسم شكل عشوائي مقبول (٤٠٪ مربعات)
        do {
          sol = [];
          for (let i = 0; i < N * N; i++) sol.push(Math.random() < 0.55 ? 1 : 0);
        } while (sol.filter(v => v).length < 7 || sol.filter(v => v).length > 16);
        grid = Array(N * N).fill(0);
        clues = { rows: [], cols: [] };
        for (let r = 0; r < N; r++) clues.rows.push(clueFor(sol.slice(r * N, r * N + N)));
        for (let c = 0; c < N; c++) clues.cols.push(clueFor([0,1,2,3,4].map(r => sol[r * N + c])));
        won = false;
        board.innerHTML = ''; cells.length = 0;
        board.style.gridTemplateColumns = '34px repeat(' + N + ',1fr)';
        // صف الأعمدة (تلميحات) فوق
        board.appendChild(el('div', '', ''));
        for (let c = 0; c < N; c++) {
          const d = el('div', '', clues.cols[c].join('<br>'));
          d.style.fontSize = '11px'; d.style.color = '#9ecbff'; d.style.textAlign = 'center';
          d.style.display = 'grid'; d.style.placeItems = 'center';
          board.appendChild(d);
        }
        for (let r = 0; r < N; r++) {
          const cl = el('div', '', clues.rows[r].join(' '));
          cl.style.fontSize = '11px'; cl.style.color = '#9ecbff';
          cl.style.display = 'grid'; cl.style.placeItems = 'center';
          board.appendChild(cl);
          for (let c = 0; c < N; c++) {
            const i = r * N + c;
            const d = el('div', 'cell');
            d.style.borderRadius = '4px'; d.style.padding = '10px 0';
            d.addEventListener('click', () => tap(i));
            cells[i] = d; board.appendChild(d);
          }
        }
        fitBox(host, board, 60);
        paint();
      }
      function tap(i) {
        if (won) return;
        grid[i] = grid[i] ? 0 : 1;
        host.sound.tap(); paint();
        if (grid.every((v, k) => v === sol[k])) {
          won = true; host.sound.win();
          info.innerHTML = 'حليتها صح! 🎉';
        }
      }
      function paint() {
        for (let i = 0; i < N * N; i++) {
          cells[i].style.background = grid[i] ? '#5ee7ff' : '#18213f';
        }
        if (!won) info.innerHTML = 'دوس على المربع يلوّن أو يرجع';
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ سودوكو عام ============ */
  function sudokuGame(id, name, em, size, bh, bw, holes, desc) {
    A.register({
      id, name, em, tag: 'فردية', cats: ['solo', 'brain'], desc, keywords: 'sudoku',
      start(host) {
        let sol, cur, fixed, sel = -1;
        const wrap = el('div', 'wrap');
        const board = el('div', 'board');
        const pad = el('div', 'pad');
        const info = el('div', 'pill', '');
        wrap.appendChild(board); wrap.appendChild(pad); wrap.appendChild(info);
        host.root.appendChild(wrap);
        const cells = [];
        function makeSolved() {
          const g = Array(size * size).fill(0);
          function ok(i, v) {
            const r = Math.floor(i / size), c = i % size;
            for (let k = 0; k < size; k++) if (g[r * size + k] === v || g[k * size + c] === v) return false;
            const br = Math.floor(r / bh) * bh, bc = Math.floor(c / bw) * bw;
            for (let rr = br; rr < br + bh; rr++) for (let cc = bc; cc < bc + bw; cc++) if (g[rr * size + cc] === v) return false;
            return true;
          }
          function fill(i) {
            if (i === size * size) return true;
            for (const v of host.shuffle(Array.from({ length: size }, (_, k) => k + 1))) {
              if (ok(i, v)) { g[i] = v; if (fill(i + 1)) return true; g[i] = 0; }
            }
            return false;
          }
          fill(0);
          return g;
        }
        function reset() {
          sol = makeSolved();
          cur = sol.slice();
          const idx = host.shuffle(Array.from({ length: size * size }, (_, i) => i));
          for (let k = 0; k < holes; k++) cur[idx[k]] = 0;
          fixed = cur.map(v => v !== 0);
          sel = -1;
          board.innerHTML = ''; cells.length = 0;
          board.style.gridTemplateColumns = 'repeat(' + size + ',1fr)';
          board.style.gap = '1px'; board.style.background = '#3a4874'; board.style.padding = '1px';
          for (let i = 0; i < size * size; i++) {
            const d = el('div', 'cell');
            d.style.fontSize = (size === 4 ? '7vmin' : '4.6vmin');
            d.style.borderRadius = '0';
            const r = Math.floor(i / size), c = i % size;
            d.style.borderRight = (c % bw === bw - 1 && c !== size - 1) ? '2px solid #5d6ea3' : 'none';
            d.style.borderBottom = (r % bh === bh - 1 && r !== size - 1) ? '2px solid #5d6ea3' : 'none';
            d.addEventListener('click', () => select(i));
            cells.push(d); board.appendChild(d);
          }
          pad.innerHTML = '';
          pad.style.gridTemplateColumns = 'repeat(' + (size + 1) + ',1fr)';
          for (let v = 1; v <= size; v++) {
            const b = el('button', 'kbtn', String(v));
            b.addEventListener('click', () => put(v));
            pad.appendChild(b);
          }
          const er = el('button', 'kbtn', '⌫');
          er.addEventListener('click', () => put(0));
          pad.appendChild(er);
          paint(); fitBox(host, board, 120);
        }
        function select(i) { if (fixed[i]) { host.toast('الرقم ده ثابت'); return; } sel = i; paint(); host.sound.tap(); }
        function put(v) {
          if (sel < 0) { host.toast('اختار مربع الأول'); return; }
          if (fixed[sel]) return;
          cur[sel] = v; host.sound.tap(); paint();
          if (cur.every((x, i) => x === sol[i])) { host.sound.win(); info.innerHTML = 'حليتها صح 🎉'; }
        }
        function paint() {
          for (let i = 0; i < size * size; i++) {
            const d = cells[i], v = cur[i];
            d.textContent = v || '';
            d.style.color = fixed[i] ? '#dce8ff' : '#7fd0ff';
            d.style.fontWeight = fixed[i] ? '800' : '600';
            d.style.background = i === sel ? 'rgba(0,210,255,.28)' : (fixed[i] ? '#1a2342' : '#141c36');
            if (v && !fixed[i] && sol[i] !== v) d.style.color = '#ff8080';
          }
          info.innerHTML = 'فاضل <b>' + cur.filter(v => !v).length + '</b> مربع';
        }
        reset();
        return { destroy() {} };
      }
    });
  }
  sudokuGame('sudoku6', 'سودوكو ٦×٦', '🔲', 6, 2, 3, 14, 'سودوكو أصغر وأسرع — ٦×٦');
  sudokuGame('sudoku4', 'سودوكو ٤×٤', '🔳', 4, 2, 2, 6, 'سودوكو سهل للأطفال — ٤×٤');

  /* ============ 4. أكمل النمط ============ */
  A.register({
    id: 'pattern', name: 'أكمل النمط', em: '🔺', tag: 'ذكاء', cats: ['brain'],
    desc: 'اعرف الشكل اللي جاي في السلسلة', keywords: 'pattern نمط',
    start(host) {
      const SET = ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠'];
      let score, round;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const show = el('div', 'row');
      show.style.fontSize = '7vmin';
      const choices = el('div', 'row');
      choices.style.fontSize = '7vmin';
      wrap.appendChild(top); wrap.appendChild(show); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function make() {
        const a = SET[host.rnd(6)], b = SET[host.rnd(6)];
        const kind = host.rnd(4);
        let seq = [];
        if (kind === 0) seq = [a, b, a, b, a, b];
        else if (kind === 1) seq = [a, a, b, a, a, b];
        else if (kind === 2) seq = [a, b, a, a, b, a];
        else { const c = SET[host.rnd(6)]; seq = [a, b, c, a, b, c]; }
        const ans = seq[seq.length - 1];
        const shown = seq.slice(0, seq.length - 1);
        top.innerHTML = '<span class="pill">سؤال <b>' + round + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
        show.innerHTML = '';
        shown.forEach(s => show.appendChild(el('span', '', s)));
        show.appendChild(el('span', '', '❓'));
        choices.innerHTML = '';
        const opts = [ans];
        while (opts.length < 4) {
          const o = SET[host.rnd(6)];
          if (opts.indexOf(o) < 0) opts.push(o);
        }
        host.shuffle(opts).forEach(o => {
          const b2 = el('button', 'btn ghost', o);
          b2.style.fontSize = '7vmin'; b2.style.padding = '8px 12px';
          b2.addEventListener('click', () => {
            if (o === ans) { score++; round++; host.sound.ok(); setTimeout(make, 300); }
            else host.sound.bad();
          });
          choices.appendChild(b2);
        });
      }
      score = 0; round = 1; make();
      return { destroy() {} };
    }
  });
})();
