/* ألغاز إضافية: توصيل الأنابيب · تلوين الخريطة · ذاكرة الأرقام */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  function fitBox(host, box, pad) {
    function f() {
      const r = host.root.getBoundingClientRect();
      const s = Math.max(140, Math.min(r.width - 12, r.height - 12 - (pad || 0)));
      box.style.width = s + 'px'; box.style.height = s + 'px';
    }
    f(); host.on(window, 'resize', f); setTimeout(f, 50);
    return f;
  }

  /* ============ 1. توصيل الأنابيب ============ */
  A.register({
    id: 'pipes', name: 'توصيل الأنابيب', em: '🔧', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'لف الأنابيب ووصّل كل الشبكة بالمصدر', keywords: 'pipes plumbing',
    start(host) {
      const N = 6;
      let cells, moves, won;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
      board.style.gap = '3px';
      const info = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(info);
      host.root.appendChild(wrap);
      const els = [];
      // اتجاهات: 0 شمال، 1 شرق، 2 جنوب، 3 غرب
      const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
      function reset() {
        cells = [];
        for (let i = 0; i < N * N; i++) cells.push({ mask: [false, false, false, false], rot: 0 });
        // شجرة تغطية عشوائية
        const seen = Array(N * N).fill(false);
        const stack = [0];
        seen[0] = true;
        while (stack.length) {
          const cur = stack[stack.length - 1];
          const r = Math.floor(cur / N), c = cur % N;
          const opts = [];
          for (let d = 0; d < 4; d++) {
            const rr = r + DR[d], cc = c + DC[d];
            if (rr >= 0 && rr < N && cc >= 0 && cc < N) {
              const ni = rr * N + cc;
              if (!seen[ni]) opts.push([d, ni]);
            }
          }
          if (!opts.length) { stack.pop(); continue; }
          const [d, ni] = opts[host.rnd(opts.length)];
          cells[cur].mask[d] = true;
          cells[ni].mask[(d + 2) % 4] = true;
          seen[ni] = true;
          stack.push(ni);
        }
        cells.forEach(c => { c.rot = host.rnd(4); });
        moves = 0; won = false;
        board.innerHTML = ''; els.length = 0;
        cells.forEach((c, i) => {
          const d = el('div', 'cell');
          d.style.borderRadius = '6px';
          d.style.background = '#141c36';
          d.style.fontSize = '4vmin';
          d.style.padding = '7px 0';
          d.addEventListener('click', () => turn(i));
          els.push(d); board.appendChild(d);
        });
        fitBox(host, board, 70);
        paint();
      }
      function open(cell, d) {
        const idx = (d - cell.rot + 8) % 4;
        return cell.mask[idx];
      }
      function paint() {
        cells.forEach((c, i) => {
          const d = els[i];
          const n = open(c, 0), e2 = open(c, 1), s = open(c, 2), w = open(c, 3);
          const arm = (on, style) => on ? style : '';
          const col = '#5ee7ff';
          d.style.background = 'linear-gradient(#141c36,#141c36)';
          d.innerHTML = '';
          const box = el('div');
          box.style.position = 'relative';
          box.style.width = '100%'; box.style.height = '100%';
          const mk = (css) => { const b = el('div'); Object.assign(b.style, css); box.appendChild(b); };
          const T = '14%', MID = '43%';
          if (n) mk({ position: 'absolute', left: MID, top: '0%', width: '14%', height: '50%', background: col, borderRadius: '2px' });
          if (s) mk({ position: 'absolute', left: MID, top: '50%', width: '14%', height: '50%', background: col, borderRadius: '2px' });
          if (e2) mk({ position: 'absolute', top: MID, left: '50%', height: '14%', width: '50%', background: col, borderRadius: '2px' });
          if (w) mk({ position: 'absolute', top: MID, left: '0%', height: '14%', width: '50%', background: col, borderRadius: '2px' });
          if (i === 0) mk({ position: 'absolute', left: '30%', top: '30%', width: '40%', height: '40%', background: '#ffd166', borderRadius: '50%' });
          d.appendChild(box);
        });
        const ok = checkWin();
        info.innerHTML = 'لفّات: <b>' + moves + '</b>' + (ok ? ' · وصّلت كل الشبكة! 🎉' : '');
      }
      function checkWin() {
        const seen = Array(N * N).fill(false);
        const q = [0]; seen[0] = true;
        let count = 1;
        while (q.length) {
          const cur = q.pop();
          const r = Math.floor(cur / N), c = cur % N;
          for (let d = 0; d < 4; d++) {
            if (!open(cells[cur], d)) continue;
            const rr = r + DR[d], cc = c + DC[d];
            if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
            const ni = rr * N + cc;
            if (!seen[ni] && open(cells[ni], (d + 2) % 4)) { seen[ni] = true; count++; q.push(ni); }
          }
        }
        if (count === N * N && !won) { won = true; host.sound.win(); }
        return won;
      }
      function turn(i) {
        if (won) return;
        cells[i].rot = (cells[i].rot + 1) % 4;
        moves++; host.sound.tap(); paint();
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. تلوين الخريطة ============ */
  A.register({
    id: 'colorfill', name: 'تلوين الخريطة', em: '🎨', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'خلي الخريطة كلها لون واحد في أقل حركات', keywords: 'flood fill colors',
    start(host) {
      const N = 8, COLORS = ['#e5484d', '#f5c518', '#30a46c', '#3d7bff', '#a855f7', '#f97316'];
      let grid, moves, maxMoves, over;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
      board.style.gap = '2px';
      const btns = el('div', 'row');
      const info = el('div', 'pill', '');
      wrap.appendChild(info); wrap.appendChild(board); wrap.appendChild(btns);
      host.root.appendChild(wrap);
      const els = [];
      function reset() {
        grid = [];
        for (let i = 0; i < N * N; i++) grid.push(host.rnd(COLORS.length));
        grid[0] = grid[0];
        moves = 0; maxMoves = 26; over = false;
        board.innerHTML = ''; els.length = 0;
        for (let i = 0; i < N * N; i++) {
          const d = el('div', 'cell');
          d.style.borderRadius = '4px'; d.style.padding = '9px 0';
          els.push(d); board.appendChild(d);
        }
        btns.innerHTML = '';
        COLORS.forEach((c, k) => {
          const b = el('button', 'btn ghost');
          b.style.background = c; b.style.minWidth = '42px'; b.style.height = '38px'; b.style.padding = '0';
          b.addEventListener('click', () => paintColor(k));
          btns.appendChild(b);
        });
        fitBox(host, board, 110);
        draw();
      }
      function draw() {
        for (let i = 0; i < N * N; i++) els[i].style.background = COLORS[grid[i]];
        info.innerHTML = 'حركات: <b>' + moves + '</b> من ' + maxMoves;
      }
      function paintColor(k) {
        if (over) return;
        const from = grid[0];
        if (k === from) return;
        const seen = Array(N * N).fill(false);
        const q = [0]; seen[0] = true;
        while (q.length) {
          const cur = q.pop();
          grid[cur] = k;
          const r = Math.floor(cur / N), c = cur % N;
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
            const rr = r + dr, cc = c + dc;
            if (rr < 0 || rr >= N || cc < 0 || cc >= N) return;
            const ni = rr * N + cc;
            if (!seen[ni] && grid[ni] === from) { seen[ni] = true; q.push(ni); }
          });
        }
        moves++; host.sound.tap(); draw();
        if (grid.every(v => v === grid[0])) {
          over = true; host.sound.win();
          info.innerHTML = 'خلصتها في <b>' + moves + '</b> حركة 🎉';
        } else if (moves >= maxMoves) {
          over = true; host.sound.lose();
          info.innerHTML = 'خلصت الحركات — جرّب تاني';
          const b = el('button', 'btn', 'من الأول'); b.addEventListener('click', reset); btns.appendChild(b);
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. ذاكرة الأرقام ============ */
  A.register({
    id: 'numspan', name: 'ذاكرة الأرقام', em: '🔢', tag: 'ذكاء', cats: ['brain'],
    desc: 'افتكر الأرقام ورتّبها زي ما شفتها', keywords: 'digit span memory',
    start(host) {
      let seq, typed, level, phase, timerId;
      const wrap = el('div', 'wrap');
      const info = el('div', 'row');
      const show = el('div', 'big', '');
      show.style.fontSize = '11vmin'; show.style.letterSpacing = '6px'; show.style.direction = 'ltr';
      const pad = el('div', 'pad');
      pad.style.gridTemplateColumns = 'repeat(5,1fr)';
      const status = el('div', 'pill', '');
      wrap.appendChild(info); wrap.appendChild(show); wrap.appendChild(pad); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function reset() {
        level = 3; newRound();
      }
      function newRound() {
        seq = [];
        for (let i = 0; i < level; i++) seq.push(host.rnd(10));
        typed = []; phase = 'show';
        paintPad();
        show.textContent = seq.join(' ');
        info.innerHTML = '<span class="pill">مستوى <b>' + level + '</b></span>';
        status.textContent = 'بص على الأرقام…';
        let t = Math.max(1.2, level * 0.6);
        clearTimeout(timerId);
        timerId = setTimeout(() => {
          show.textContent = '؟';
          phase = 'type';
          status.textContent = 'اكتب الأرقام بالترتيب';
          paintPad();
        }, t * 1000);
      }
      function paintPad() {
        pad.innerHTML = '';
        for (let d = 0; d <= 9; d++) {
          const b = el('button', 'kbtn', String(d));
          b.style.fontSize = '18px';
          if (phase !== 'type') b.style.opacity = '.4';
          b.addEventListener('click', () => press(d));
          pad.appendChild(b);
        }
        const cl = el('button', 'kbtn', '⌫');
        cl.style.gridColumn = 'span 2';
        cl.addEventListener('click', () => { if (phase === 'type') { typed.pop(); show.textContent = typed.join(' ') || '؟'; } });
        pad.appendChild(cl);
      }
      function press(d) {
        if (phase !== 'type') return;
        typed.push(d);
        show.textContent = typed.join(' ');
        host.sound.tap();
        if (typed.length === seq.length) {
          if (typed.join('') === seq.join('')) {
            host.sound.ok(); level++; status.textContent = 'صح! استعد لمستوى أصعب';
            setTimeout(newRound, 700);
          } else {
            host.sound.lose(); phase = 'done';
            status.innerHTML = 'غلط — الرقم الصح كان <b>' + seq.join('') + '</b> · وصلت لمستوى <b>' + level + '</b>';
            host.setBest(level);
            const b = el('button', 'btn', 'العب تاني');
            b.addEventListener('click', reset);
            pad.appendChild(b);
          }
        }
      }
      reset();
      return { destroy() { clearTimeout(timerId); } };
    }
  });
})();
