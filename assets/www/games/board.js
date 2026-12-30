/* ألعاب اللوح والصحاب: إكس أو · أربعة في صف · داما · شطرنج · بص · ريفيرسي · خمسة في صف */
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
  function grid(n, gap) {
    const b = el('div', 'board');
    b.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
    b.style.gridTemplateRows = 'repeat(' + n + ',1fr)';
    b.style.gap = (gap || 4) + 'px';
    return b;
  }

  /* ============ 1. إكس أو ============ */
  A.register({
    id: 'xo', name: 'إكس أو', em: '❌', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'ثلاثة في صف — ضد الكمبيوتر أو مع صاحبك', keywords: 'تيك تاك تو tic tac toe',
    start(host) {
      let bd = Array(9).fill(''), over = false, mode = 'ai', turn = 'X';
      const wrap = el('div', 'wrap');
      const board = grid(3, 6);
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      for (let i = 0; i < 9; i++) {
        const c = el('div', 'cell', '');
        c.style.fontSize = '12vmin'; c.style.borderRadius = '14px';
        c.addEventListener('click', () => play(i));
        cells.push(c); board.appendChild(c);
      }
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2);
      wrap.appendChild(modes);
      fitBox(host, board, 120);

      const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      function winner(b) {
        for (const l of lines) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return b[l[0]];
        return b.every(x => x) ? 'D' : null;
      }
      function draw() {
        cells.forEach((c, i) => { c.textContent = bd[i] === 'X' ? '✕' : bd[i] === 'O' ? '◯' : ''; c.style.color = bd[i] === 'X' ? '#00d2ff' : '#ffb4a2'; });
      }
      function reset() { bd = Array(9).fill(''); over = false; turn = 'X'; draw(); upd(); }
      function upd() {
        status.textContent = over ? '' : (mode === 'ai' ? (turn === 'X' ? 'دورك' : 'الكمبيوتر بيلعب…') : 'دور ' + (turn === 'X' ? '✕' : '◯'));
      }
      function play(i) {
        if (over || bd[i]) return;
        if (mode === 'ai' && turn !== 'X') return;
        bd[i] = turn; host.sound.tap(); draw();
        let w = winner(bd);
        if (w) return finish(w);
        turn = turn === 'X' ? 'O' : 'X'; upd();
        if (mode === 'ai') setTimeout(aiMove, 260);
      }
      function finish(w) {
        over = true;
        if (w === 'D') { status.textContent = 'تعادل 🤝'; host.sound.move(); }
        else { status.textContent = w === 'X' ? 'كسبت! 🎉' : (mode === 'ai' ? 'الكمبيوتر كسب 😅' : 'كسب ' + w); w === 'X' ? host.sound.win() : host.sound.lose(); }
        upd();
      }
      function aiMove() {
        if (over) return;
        let best = -99, bi = -1;
        for (let i = 0; i < 9; i++) {
          if (bd[i]) continue;
          bd[i] = 'O';
          const s = minimax(bd, 'X', 0, true);
          bd[i] = '';
          const sc = -s + Math.random() * 0.3;
          if (sc > best) { best = sc; bi = i; }
        }
        if (bi >= 0) play(bi);
      }
      function minimax(b, who, d, root) {
        const w = winner(b);
        if (w === 'O') return 10 - d;
        if (w === 'X') return d - 10;
        if (w === 'D') return 0;
        let best = who === 'O' ? -99 : 99;
        for (let i = 0; i < 9; i++) {
          if (b[i]) continue;
          b[i] = who;
          const s = minimax(b, who === 'O' ? 'X' : 'O', d + 1);
          b[i] = '';
          best = who === 'O' ? Math.max(best, s) : Math.min(best, s);
        }
        return best;
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. أربعة في صف ============ */
  A.register({
    id: 'connect4', name: 'أربعة في صف', em: '🔴', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'وصّل أربعة أقراص قبل صاحبك', keywords: 'connect four',
    start(host) {
      const C = 7, R = 6;
      let bd, over, mode = 'ai', turn = 1;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(' + C + ',1fr)';
      board.style.gap = '5px';
      board.style.background = '#0e1830';
      board.style.padding = '6px';
      board.style.borderRadius = '14px';
      board.style.border = '1px solid rgba(255,255,255,.08)';
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      const cols = [];
      for (let c = 0; c < C; c++) {
        const col = el('div', 'cell');
        col.style.background = 'transparent'; col.style.border = '0';
        col.style.display = 'grid'; col.style.gridTemplateRows = 'repeat(' + R + ',1fr)';
        col.style.gap = '5px';
        const dots = [];
        for (let r = 0; r < R; r++) {
          const d = el('div', 'cell');
          d.style.width = '100%'; d.style.aspectRatio = '1';
          d.style.borderRadius = '50%'; d.style.background = '#22305c';
          d.style.border = '2px solid #3b4d82';
          dots.push(d); col.appendChild(d);
        }
        col.addEventListener('click', () => drop(c));
        cols.push(dots); board.appendChild(col);
      }
      fitBox(host, board, 120);
      function reset() { bd = []; for (let r = 0; r < R; r++) bd.push(Array(C).fill(0)); over = false; turn = 1; paint(); upd(); }
      function paint() {
        for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) {
          const v = bd[r][c];
          cols[c][r].style.background = v === 1 ? 'radial-gradient(circle at 35% 30%,#ff8a8a,#e01f1f)' : v === 2 ? 'radial-gradient(circle at 35% 30%,#ffe07a,#e0a800)' : '#22305c';
        }
      }
      function upd() { status.textContent = over ? '' : (mode === 'ai' ? (turn === 1 ? 'دورك 🔴' : 'الكمبيوتر بيلعب…') : (turn === 1 ? 'دور 🔴' : 'دور 🟡')); }
      function drop(c) {
        if (over || (mode === 'ai' && turn !== 1)) return;
        let r = -1;
        for (let i = R - 1; i >= 0; i--) if (!bd[i][c]) { r = i; break; }
        if (r < 0) return;
        bd[r][c] = turn; host.sound.move(); paint();
        const w = winAt(r, c, turn);
        if (w) return end(turn);
        if (bd[0].every(x => x)) return end(0);
        turn = turn === 1 ? 2 : 1; upd();
        if (mode === 'ai') setTimeout(ai, 320);
      }
      function winAt(r, c, p) {
        const dirs = [[0,1],[1,0],[1,1],[1,-1]];
        for (const [dr, dc] of dirs) {
          let n = 1;
          for (const s of [1, -1]) {
            let rr = r + dr * s, cc = c + dc * s;
            while (rr >= 0 && rr < R && cc >= 0 && cc < C && bd[rr][cc] === p) { n++; rr += dr * s; cc += dc * s; }
          }
          if (n >= 4) return true;
        }
        return false;
      }
      function end(p) {
        over = true; paint(); upd();
        if (p === 0) { status.textContent = 'تعادل 🤝'; host.sound.move(); }
        else if (p === 1) { status.textContent = 'كسبت! 🎉'; host.sound.win(); }
        else { status.textContent = mode === 'ai' ? 'الكمبيوتر كسب 😅' : 'كسب 🟡'; host.sound.lose(); }
      }
      function ai() {
        if (over) return;
        const opts = [];
        for (let c = 0; c < C; c++) if (!bd[0][c]) {
          let r = R - 1; while (bd[r][c]) r--;
          let sc = 0;
          bd[r][c] = 2; if (winAt(r, c, 2)) sc += 100; bd[r][c] = 0;
          bd[r][c] = 1; if (winAt(r, c, 1)) sc += 90; bd[r][c] = 0;
          sc += 6 - Math.abs(3 - c) * 1.5;
          sc += Math.random();
          opts.push([sc, c]);
        }
        if (!opts.length) return;
        opts.sort((a, b) => b[0] - a[0]);
        drop(opts[0][1]);
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. داما ============ */
  A.register({
    id: 'checkers', name: 'داما', em: '⚫', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'الداما المصرية — أكل إجباري وملكات', keywords: 'checkers draughts',
    start(host) {
      const N = 8;
      let bd, over, mode = 'ai', turn = 1, sel = -1, targets = [];
      const wrap = el('div', 'wrap');
      const board = grid(N, 2);
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      const cells = [];
      for (let i = 0; i < 64; i++) {
        const r = Math.floor(i / 8), c = i % 8;
        const cell = el('div', 'cell');
        cell.style.background = (r + c) % 2 ? '#1b2444' : '#0f1730';
        cell.style.borderRadius = '6px';
        cell.style.fontSize = '4.4vmin';
        cell.addEventListener('click', () => tap(i));
        cells.push(cell); board.appendChild(cell);
      }
      fitBox(host, board, 120);

      function reset() {
        bd = Array(64).fill(0);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) bd[r * 8 + c] = -1;
        for (let r = 5; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) bd[r * 8 + c] = 1;
        over = false; turn = 1; sel = -1; targets = []; paint(); upd();
      }
      function paint() {
        for (let i = 0; i < 64; i++) {
          const v = bd[i], cell = cells[i];
          cell.textContent = '';
          cell.style.outline = '';
          if (v) {
            const d = el('div');
            d.style.width = '78%'; d.style.height = '78%'; d.style.borderRadius = '50%';
            d.style.display = 'grid'; d.style.placeItems = 'center';
            d.style.fontSize = '2.6vmin'; d.style.fontWeight = '800';
            if (v > 0) { d.style.background = 'radial-gradient(circle at 34% 28%,#ffffff,#c7d2ee)'; d.style.border = '2px solid #8fa2cc'; d.style.color = '#2b3a63'; }
            else { d.style.background = 'radial-gradient(circle at 34% 28%,#4a5a86,#111a33)'; d.style.border = '2px solid #060a16'; d.style.color = '#cfe0ff'; }
            if (Math.abs(v) === 2) d.textContent = '♛';
            cell.appendChild(d);
          }
          if (i === sel) cell.style.outline = '2px solid #00d2ff';
          if (targets.some(t => t.to === i)) cell.style.outline = '2px solid #22c55e';
        }
      }
      function upd() {
        status.textContent = over ? '' : (mode === 'ai' ? (turn === 1 ? 'دورك — الأبيض' : 'الكمبيوتر بيلعب…') : (turn === 1 ? 'دور الأبيض' : 'دور الأسود'));
      }
      function movesFor(b, i, side, jumpsOnly) {
        const r = Math.floor(i / 8), c = i % 8, v = b[i], out = [];
        if (!v || Math.sign(v) !== side) return out;
        const king = Math.abs(v) === 2;
        const dirs = king ? [[-1,-1],[-1,1],[1,-1],[1,1]] : (side > 0 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]]);
        const jdirs = king ? dirs : [[-1,-1],[-1,1],[1,-1],[1,1]];
        for (const [dr, dc] of jdirs) {
          const mr = r + dr, mc = c + dc, tr = r + 2 * dr, tc = c + 2 * dc;
          if (tr < 0 || tr > 7 || tc < 0 || tc > 7) continue;
          const mid = b[mr * 8 + mc];
          if (mid && Math.sign(mid) === -side && !b[tr * 8 + tc]) out.push({ from: i, to: tr * 8 + tc, jump: true });
        }
        if (!jumpsOnly) for (const [dr, dc] of dirs) {
          const tr = r + dr, tc = c + dc;
          if (tr < 0 || tr > 7 || tc < 0 || tc > 7) continue;
          if (!b[tr * 8 + tc]) out.push({ from: i, to: tr * 8 + tc, jump: false });
        }
        return out;
      }
      function allMoves(b, side) {
        let jumps = [], simple = [];
        for (let i = 0; i < 64; i++) {
          if (!b[i] || Math.sign(b[i]) !== side) continue;
          const j = movesFor(b, i, side, true);
          if (j.length) jumps = jumps.concat(j);
          else simple = simple.concat(movesFor(b, i, side, false));
        }
        return jumps.length ? jumps : simple;
      }
      function apply(b, mv, side) {
        const v = b[mv.from];
        b[mv.from] = 0;
        if (mv.jump) {
          const mr = Math.floor((Math.floor(mv.from / 8) + Math.floor(mv.to / 8)) / 2);
          const mc = Math.floor(((mv.from % 8) + (mv.to % 8)) / 2);
          b[mr * 8 + mc] = 0;
        }
        let nv = v;
        const r = Math.floor(mv.to / 8);
        if (side > 0 && r === 0) nv = 2;
        if (side < 0 && r === 7) nv = -2;
        b[mv.to] = nv;
        return { more: mv.jump ? movesFor(b, mv.to, side, true).length > 0 : false };
      }
      function tap(i) {
        if (over || (mode === 'ai' && turn !== 1)) return;
        const t = targets.filter(x => x.to === i)[0];
        if (t) return doMove(t);
        if (bd[i] && Math.sign(bd[i]) === turn) {
          const ms = allMoves(bd, turn).filter(m => m.from === i);
          sel = i; targets = ms; paint();
          if (!ms.length) host.toast('مفيش حركة للقطعة دي');
          return;
        }
        sel = -1; targets = []; paint();
      }
      function doMove(mv) {
        const res = apply(bd, mv, turn);
        host.sound.move(); sel = -1; targets = []; paint();
        const oppMoves = allMoves(bd, -turn);
        const myPieces = bd.some(v => Math.sign(v) === turn);
        if (!oppMoves.length || !bd.some(v => Math.sign(v) === -turn)) return end(turn);
        if (res.more) { sel = mv.to; targets = movesFor(bd, mv.to, turn, true); paint(); return; }
        turn = -turn; upd();
        if (mode === 'ai' && turn === -1) setTimeout(ai, 380);
      }
      function end(who) {
        over = true; upd();
        const won = who === turn;
        status.textContent = who === 1 ? 'كسب الأبيض 🎉' : 'كسب الأسود';
        if (mode === 'ai') { status.textContent = who === 1 ? 'كسبت! 🎉' : 'الكمبيوتر كسب 😅'; who === 1 ? host.sound.win() : host.sound.lose(); }
        else host.sound.win();
      }
      function ai() {
        if (over) return;
        const ms = allMoves(bd, -1);
        if (!ms.length) return end(1);
        const scored = ms.map(m => {
          const b = bd.slice();
          const wasKing = Math.abs(b[m.from]) === 2;
          apply(b, m, -1);
          let s = Math.random() * 2;
          if (m.jump) s += 10;
          const r = Math.floor(m.to / 8);
          s += (7 - r) * 0.4;
          if (!wasKing && r === 7) s += 6;
          if (m.to % 8 === 0 || m.to % 8 === 7) s += 1.2;
          const oppNext = allMoves(b, 1);
          if (!oppNext.length) s += 50;
          if (oppNext.some(x => x.to === m.to)) s -= 4;
          return [s, m];
        });
        scored.sort((a, b) => b[0] - a[0]);
        doMove(scored[0][1]);
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 4. شطرنج ============ */
  A.register({
    id: 'chess', name: 'شطرنج', em: '♞', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'الشطرنج الكامل — ضد الكمبيوتر أو مع صاحبك', keywords: 'chess',
    start(host) {
      let bd, over, mode = 'ai', turn = 'w', sel = -1, targets = [], lastMove = null, busy = false;
      const G = {
        'wP':'♙','wN':'♘','wB':'♗','wR':'♖','wQ':'♕','wK':'♔',
        'bP':'♟','bN':'♞','bB':'♝','bR':'♜','bQ':'♛','bK':'♚'
      };
      const wrap = el('div', 'wrap');
      const board = grid(8, 2);
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      const cells = [];
      for (let i = 0; i < 64; i++) {
        const r = Math.floor(i / 8), c = i % 8;
        const cell = el('div', 'cell');
        cell.style.background = (r + c) % 2 ? '#26304f' : '#e8ecf6';
        cell.style.borderRadius = '5px';
        cell.style.fontSize = '5.4vmin';
        cell.style.lineHeight = '1';
        cell.addEventListener('click', () => tap(i));
        cells.push(cell); board.appendChild(cell);
      }
      fitBox(host, board, 120);

      const N = 8;
      const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
      function setup() {
        bd = Array(64).fill(null);
        const back = ['R','N','B','Q','K','B','N','R'];
        for (let c = 0; c < 8; c++) {
          bd[c] = 'b' + back[c];
          bd[8 + c] = 'bP';
          bd[48 + c] = 'wP';
          bd[56 + c] = 'w' + back[c];
        }
        over = false; turn = 'w'; sel = -1; targets = []; lastMove = null; busy = false;
      }
      function side(p) { return p ? p[0] : null; }
      function type(p) { return p ? p[1] : null; }

      function genMoves(b, from) {
        const p = b[from]; if (!p) return [];
        const s = side(p), t = type(p);
        const r = Math.floor(from / 8), c = from % 8, out = [];
        const add = (rr, cc) => {
          if (!inside(rr, cc)) return false;
          const to = rr * 8 + cc, q = b[to];
          if (q && side(q) === s) return false;
          out.push({ from, to });
          return !q;
        };
        if (t === 'P') {
          const dir = s === 'w' ? -1 : 1, startRow = s === 'w' ? 6 : 1;
          if (inside(r + dir, c) && !b[(r + dir) * 8 + c]) {
            out.push({ from, to: (r + dir) * 8 + c });
            if (r === startRow && !b[(r + 2 * dir) * 8 + c]) out.push({ from, to: (r + 2 * dir) * 8 + c });
          }
          for (const dc of [-1, 1]) {
            const rr = r + dir, cc = c + dc;
            if (!inside(rr, cc)) continue;
            const q = b[rr * 8 + cc];
            if (q && side(q) !== s) out.push({ from, to: rr * 8 + cc });
          }
        } else if (t === 'N') {
          [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => add(r + dr, c + dc));
        } else if (t === 'K') {
          [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr, dc]) => add(r + dr, c + dc));
        } else {
          const dirs = t === 'B' ? [[-1,-1],[-1,1],[1,-1],[1,1]] : t === 'R' ? [[-1,0],[1,0],[0,-1],[0,1]] : [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
          for (const [dr, dc] of dirs) {
            let rr = r + dr, cc = c + dc;
            while (inside(rr, cc)) {
              const to = rr * 8 + cc, q = b[to];
              if (q && side(q) === s) break;
              out.push({ from, to });
              if (q) break;
              rr += dr; cc += dc;
            }
          }
        }
        return out;
      }
      function attacked(b, sq, by) {
        const r = Math.floor(sq / 8), c = sq % 8;
        const at = (rr, cc) => (inside(rr, cc) ? b[rr * 8 + cc] : null);
        const is = (p, t) => p && side(p) === by && type(p) === t;
        if (is(at(r - 1, c - 1), 'P') || is(at(r - 1, c + 1), 'P')) { if (by === 'b') return true; }
        if (is(at(r + 1, c - 1), 'P') || is(at(r + 1, c + 1), 'P')) { if (by === 'w') return true; }
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) if (is(at(r + dr, c + dc), 'N')) return true;
        for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
          let rr = r + dr, cc = c + dc;
          while (inside(rr, cc)) {
            const p = at(rr, cc);
            if (p) { if (side(p) === by && (type(p) === 'B' || type(p) === 'Q')) return true; break; }
            rr += dr; cc += dc;
          }
        }
        for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
          let rr = r + dr, cc = c + dc;
          while (inside(rr, cc)) {
            const p = at(rr, cc);
            if (p) { if (side(p) === by && (type(p) === 'R' || type(p) === 'Q')) return true; break; }
            rr += dr; cc += dc;
          }
        }
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          if (is(at(r + dr, c + dc), 'K')) return true;
        }
        return false;
      }
      function kingSq(b, s) { for (let i = 0; i < 64; i++) if (b[i] === s + 'K') return i; return -1; }
      function legal(b, from) {
        const p = b[from]; if (!p) return [];
        const s = side(p);
        return genMoves(b, from).filter(mv => {
          const nb = b.slice();
          nb[mv.to] = nb[from]; nb[from] = null;
          if (type(nb[mv.to]) === 'P' && (Math.floor(mv.to / 8) === 0 || Math.floor(mv.to / 8) === 7)) nb[mv.to] = s + 'Q';
          const k = kingSq(nb, s);
          return k < 0 || !attacked(nb, k, s === 'w' ? 'b' : 'w');
        });
      }
      function allLegal(b, s) {
        const out = [];
        for (let i = 0; i < 64; i++) if (b[i] && side(b[i]) === s) out.push.apply(out, legal(b, i));
        return out;
      }
      function paint() {
        for (let i = 0; i < 64; i++) {
          const cell = cells[i];
          cell.textContent = bd[i] ? G[bd[i]] : '';
          cell.style.color = bd[i] && side(bd[i]) === 'w' ? '#0d1428' : '#0d1428';
          cell.style.outline = '';
          if (lastMove && (i === lastMove.from || i === lastMove.to)) cell.style.boxShadow = 'inset 0 0 0 3px rgba(0,210,255,.55)';
          else cell.style.boxShadow = 'none';
          if (i === sel) cell.style.outline = '3px solid #00d2ff';
          if (targets.some(t => t.to === i)) cell.style.outline = '3px solid #22c55e';
        }
      }
      function upd() {
        status.textContent = over ? '' : (mode === 'ai' ? (turn === 'w' ? 'دورك — الأبيض' : 'الكمبيوتر بيفكر…') : (turn === 'w' ? 'دور الأبيض' : 'دور الأسود'));
      }
      function tap(i) {
        if (over || busy || (mode === 'ai' && turn === 'b')) return;
        const t = targets.filter(x => x.to === i)[0];
        if (t) return doMove(t);
        if (bd[i] && side(bd[i]) === turn) {
          sel = i; targets = legal(bd, i); paint();
          if (!targets.length) host.toast('القطعة دي مش متحركة');
          return;
        }
        sel = -1; targets = []; paint();
      }
      function doMove(mv) {
        const p = bd[mv.from];
        bd[mv.to] = p; bd[mv.from] = null;
        if (type(p) === 'P' && (Math.floor(mv.to / 8) === 0 || Math.floor(mv.to / 8) === 7)) bd[mv.to] = side(p) + 'Q';
        lastMove = mv; sel = -1; targets = [];
        host.sound.move(); paint();
        const opp = turn === 'w' ? 'b' : 'w';
        const oppMoves = allLegal(bd, opp);
        const myMoves = allLegal(bd, turn);
        if (!oppMoves.length) {
          over = true;
          const check = attacked(bd, kingSq(bd, opp), turn);
          status.textContent = check ? (turn === 'w' ? 'كش مات — كسبت! 🎉' : 'كش مات — الكمبيوتر كسب') : 'تعادل — مفيش حركات';
          if (turn === 'w') host.sound.win(); else host.sound.lose();
          return;
        }
        turn = opp; upd();
        if (mode === 'ai' && turn === 'b') { busy = true; setTimeout(ai, 300); }
      }
      const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
      function evalBoard(b, s) {
        let sc = 0;
        for (let i = 0; i < 64; i++) {
          const p = b[i]; if (!p) continue;
          let v = VAL[type(p)];
          if (type(p) === 'P') { const r = Math.floor(i / 8); v += side(p) === 'w' ? (6 - r) * 6 : (r - 1) * 6; }
          sc += side(p) === s ? v : -v;
        }
        return sc;
      }
      function ai() {
        busy = true;
        setTimeout(() => {
          const moves = allLegal(bd, 'b');
          if (!moves.length) { busy = false; return; }
          let best = -1e9, pick = moves[0];
          const scored = moves.map(mv => {
            const nb = bd.slice();
            const cap = nb[mv.to];
            nb[mv.to] = nb[mv.from]; nb[mv.from] = null;
            if (type(nb[mv.to]) === 'P' && Math.floor(mv.to / 8) === 7) nb[mv.to] = 'bQ';
            let s = -evalBoard(nb, 'w');
            if (cap) s += 20;
            s += Math.random() * 12;
            return [s, mv];
          });
          scored.sort((a, b) => b[0] - a[0]);
          // جرّب أفضل ٣ حركات ونشوف رد الخصم
          let bestScore = -1e9, bestMv = scored[0][1];
          scored.slice(0, 3).forEach(([s, mv]) => {
            const nb = bd.slice();
            nb[mv.to] = nb[mv.from]; nb[mv.from] = null;
            if (type(nb[mv.to]) === 'P' && Math.floor(mv.to / 8) === 7) nb[mv.to] = 'bQ';
            const rep = allLegal(nb, 'w');
            let worst = 1e9;
            rep.forEach(r => {
              const nb2 = nb.slice();
              nb2[r.to] = nb2[r.from]; nb2[r.from] = null;
              if (type(nb2[r.to]) === 'P' && Math.floor(r.to / 8) === 0) nb2[r.to] = 'wQ';
              worst = Math.min(worst, -evalBoard(nb2, 'w'));
            });
            if (!rep.length) worst = 1e6;
            if (worst > bestScore) { bestScore = worst; bestMv = mv; }
          });
          busy = false;
          doMove(bestMv);
        }, 60);
      }
      function reset() { setup(); paint(); upd(); }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 5. بص (كوتشينة) ============ */
  A.register({
    id: 'basra', name: 'بص', em: '🃏', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: 'لعبة الكوتشينة المصرية — لمّ الكروت وخد بص', keywords: 'كوتشينة cards basra',
    start(host) {
      const SUITS = ['♠', '♥', '♦', '♣'];
      const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
      let deck, table, hand, aiHand, cap, basra, turn, over, score, aiScore;
      const wrap = el('div', 'wrap');
      const tableEl = el('div', 'row');
      tableEl.style.minHeight = '74px';
      const aiEl = el('div', 'row');
      const aiLbl = el('div', 'pill', 'كروت الكمبيوتر');
      const tblLbl = el('div', 'pill', 'الطاولة');
      const myLbl = el('div', 'pill', 'كروتك — دوس على كارت تلعبه');
      const myEl = el('div', 'row');
      const status = el('div', 'pill', '');
      const scores = el('div', 'row');
      wrap.appendChild(aiLbl); wrap.appendChild(aiEl); wrap.appendChild(tblLbl); wrap.appendChild(tableEl);
      wrap.appendChild(myLbl); wrap.appendChild(myEl); wrap.appendChild(scores); wrap.appendChild(status);
      host.root.appendChild(wrap);

      function cardEl(c, faceUp) {
        const d = el('div');
        d.style.width = '44px'; d.style.height = '64px'; d.style.borderRadius = '8px';
        d.style.display = 'grid'; d.style.placeItems = 'center';
        d.style.fontSize = '15px'; d.style.fontWeight = '700';
        d.style.flex = '0 0 auto';
        if (faceUp) {
          d.style.background = '#f4f7ff'; d.style.color = c.s === '♥' || c.s === '♦' ? '#d92323' : '#16203a';
          d.style.border = '1px solid #b9c4dd';
          d.innerHTML = '<div style="text-align:center;line-height:1.05">' + c.r + '<br><span style="font-size:17px">' + c.s + '</span></div>';
        } else {
          d.style.background = 'repeating-linear-gradient(45deg,#2b3a6b,#2b3a6b 4px,#22305c 4px,#22305c 8px)';
          d.style.border = '1px solid #4a5c96';
        }
        return d;
      }
      function newDeck() {
        const d = [];
        SUITS.forEach(s => RANKS.forEach((r, i) => d.push({ s, r, v: i + 1 })));
        return host.shuffle(d);
      }
      function reset() {
        deck = newDeck(); table = []; cap = []; aiCap = []; basra = 0; aiBasra = 0; over = false; turn = 'you';
        for (let i = 0; i < 4; i++) table.push(deck.pop());
        hand = [deck.pop(), deck.pop(), deck.pop(), deck.pop()];
        aiHand = [deck.pop(), deck.pop(), deck.pop(), deck.pop()];
        render();
      }
      function render() {
        aiEl.innerHTML = ''; tableEl.innerHTML = ''; myEl.innerHTML = ''; scores.innerHTML = '';
        aiHand.forEach(() => aiEl.appendChild(cardEl({}, false)));
        table.forEach(c => tableEl.appendChild(cardEl(c, true)));
        hand.forEach((c, i) => {
          const e = cardEl(c, true);
          e.style.cursor = 'pointer';
          e.style.boxShadow = '0 4px 12px rgba(0,0,0,.4)';
          if (turn === 'you' && !over) e.addEventListener('click', () => playCard(i));
          myEl.appendChild(e);
        });
        const s1 = el('div', 'pill', 'كروتك: <b>' + cap.length + '</b> · بص: <b>' + basra + '</b>');
        const s2 = el('div', 'pill', 'الكمبيوتر: <b>' + aiCap.length + '</b> · بص: <b>' + aiBasra + '</b>');
        scores.appendChild(s1); scores.appendChild(s2);
        if (!over) status.textContent = turn === 'you' ? 'اختار كارت' : 'الكمبيوتر بيلعب…';
      }
      function canTake(card) {
        if (card.r === 'J') return table.slice();
        if (card.s === '♦' && card.r === '7') return table.slice();
        return table.filter(c => c.r === card.r);
      }
      function playCard(i) {
        if (turn !== 'you' || over) return;
        const card = hand.splice(i, 1)[0];
        resolve(card, true);
      }
      function resolve(card, mine) {
        const take = canTake(card);
        const myCap = mine ? cap : aiCap;
        if (take.length) {
          take.forEach(c => { const k = table.indexOf(c); if (k >= 0) table.splice(k, 1); myCap.push(c); });
          myCap.push(card);
          host.sound.tap();
          if (table.length === 0) { if (mine) basra++; else aiBasra++; host.toast('بص! 🎉'); host.sound.ok(); }
        } else {
          table.push(card);
          host.sound.move();
        }
        render();
        if (hand.length === 0 && aiHand.length === 0) {
          if (deck.length >= 8) {
            for (let k = 0; k < 4; k++) hand.push(deck.pop());
            for (let k = 0; k < 4; k++) aiHand.push(deck.pop());
            render();
          } else if (deck.length > 0) {
            while (deck.length && hand.length <= aiHand.length) hand.push(deck.pop());
            while (deck.length) aiHand.push(deck.pop());
            render();
          }
        }
        if (hand.length === 0 && aiHand.length === 0 && deck.length === 0) return finish();
        turn = mine ? 'ai' : 'you';
        render();
        if (turn === 'ai') setTimeout(aiPlay, 550);
      }
      function aiPlay() {
        if (over) return;
        let best = 0, bestScore = -1;
        aiHand.forEach((c, i) => {
          const take = canTake(c);
          let sc = take.length * 2;
          if (take.length === table.length && table.length > 0) sc += 12;
          if (c.r === 'J' || (c.s === '♦' && c.r === '7')) sc += take.length ? 3 : -6;
          if (c.r === '7' || c.r === 'K') sc -= 0.5;
          sc += Math.random();
          if (sc > bestScore) { bestScore = sc; best = i; }
        });
        const card = aiHand.splice(best, 1)[0];
        resolve(card, false);
      }
      function finish() {
        over = true;
        table.forEach(c => cap.push(c));
        const myPts = cap.length + basra * 10 + (cap.length > aiCap.length ? 7 : 0);
        const aiPts = aiCap.length + aiBasra * 10 + (aiCap.length > cap.length ? 7 : 0);
        const win = myPts > aiPts;
        status.innerHTML = (win ? 'كسبت! 🎉 ' : myPts === aiPts ? 'تعادل ' : 'الكمبيوتر كسب 😅 ') +
          '— نقاطك <b>' + myPts + '</b> والكمبيوتر <b>' + aiPts + '</b>';
        if (win) host.sound.win(); else host.sound.lose();
        const btn = el('button', 'btn', 'من الأول');
        btn.addEventListener('click', reset);
        wrap.appendChild(btn);
        render();
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 6. ريفيرسي ============ */
  A.register({
    id: 'reversi', name: 'أوثيلو', em: '⚪', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'اقلب قطع الخصم وامتلك اللوح', keywords: 'reversi othello',
    start(host) {
      let bd, over, mode = 'ai', turn = 1, busy = false;
      const wrap = el('div', 'wrap');
      const board = grid(8, 3);
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      const cells = [];
      for (let i = 0; i < 64; i++) {
        const cell = el('div', 'cell');
        cell.style.background = '#0e1730'; cell.style.borderRadius = '7px';
        cell.style.fontSize = '4vmin';
        cell.addEventListener('click', () => tap(i));
        cells.push(cell); board.appendChild(cell);
      }
      fitBox(host, board, 120);
      const DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      function reset() {
        bd = Array(64).fill(0);
        bd[27] = 1; bd[28] = 2; bd[35] = 2; bd[36] = 1;
        over = false; turn = 1; busy = false; paint(); upd();
      }
      function flips(b, i, p) {
        if (b[i]) return [];
        const r = Math.floor(i / 8), c = i % 8, out = [];
        for (const [dr, dc] of DIRS) {
          const line = [];
          let rr = r + dr, cc = c + dc;
          while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
            const v = b[rr * 8 + cc];
            if (!v) break;
            if (v === p) { if (line.length) out.push.apply(out, line); break; }
            line.push(rr * 8 + cc);
            rr += dr; cc += dc;
          }
        }
        return out;
      }
      function legalFor(b, p) {
        const out = [];
        for (let i = 0; i < 64; i++) if (!b[i] && flips(b, i, p).length) out.push(i);
        return out;
      }
      function paint() {
        const cnt = { 1: 0, 2: 0 };
        for (let i = 0; i < 64; i++) {
          const v = bd[i], cell = cells[i];
          cell.innerHTML = '';
          if (v) {
            cnt[v]++;
            const d = el('div');
            d.style.width = '80%'; d.style.height = '80%'; d.style.borderRadius = '50%';
            d.style.background = v === 1 ? 'radial-gradient(circle at 35% 30%,#8fe9ff,#0090b8)' : 'radial-gradient(circle at 35% 30%,#ffd7a0,#e0791f)';
            cell.appendChild(d);
          }
          if (!over && !busy && legalFor(bd, turn).indexOf(i) >= 0 && (mode === 'pvp' || turn === 1)) {
            cell.style.boxShadow = 'inset 0 0 0 2px rgba(34,197,94,.5)';
          } else cell.style.boxShadow = 'none';
        }
        host.setStatus('<span class="pill">🔵 أنت: <b>' + cnt[1] + '</b></span> <span class="pill">🟠 الخصم: <b>' + cnt[2] + '</b></span>');
        return cnt;
      }
      function upd() {
        if (over) return;
        const ms = legalFor(bd, turn);
        if (!ms.length) {
          const other = legalFor(bd, turn === 1 ? 2 : 1);
          if (!other.length) return finish();
          turn = turn === 1 ? 2 : 1;
          host.toast('مفيش حركة — الدور بيتحول');
          if (mode === 'ai' && turn === 2) setTimeout(ai, 400);
          paint();
        }
        status.textContent = mode === 'ai' ? (turn === 1 ? 'دورك' : 'الكمبيوتر بيلعب…') : (turn === 1 ? 'دور 🔵' : 'دور 🟠');
      }
      function finish() {
        over = true;
        const cnt = paint();
        status.textContent = cnt[1] > cnt[2] ? 'كسبت! 🎉 ' + cnt[1] + ' - ' + cnt[2] : cnt[1] === cnt[2] ? 'تعادل 🤝' : 'خسرت ' + cnt[1] + ' - ' + cnt[2];
        cnt[1] > cnt[2] ? host.sound.win() : host.sound.lose();
      }
      function tap(i) {
        if (over || busy) return;
        if (mode === 'ai' && turn !== 1) return;
        const f = flips(bd, i, turn);
        if (!f.length) return;
        bd[i] = turn; f.forEach(k => bd[k] = turn);
        host.sound.move();
        turn = turn === 1 ? 2 : 1;
        paint(); upd();
        if (mode === 'ai' && turn === 2 && !over) { busy = true; setTimeout(ai, 420); }
      }
      function ai() {
        busy = true;
        setTimeout(() => {
          const ms = legalFor(bd, 2);
          busy = false;
          if (!ms.length) { upd(); return; }
          let best = ms[0], bs = -1e9;
          ms.forEach(i => {
            const f = flips(bd, i, 2);
            const r = Math.floor(i / 8), c = i % 8;
            let s = f.length + Math.random();
            if ((r === 0 || r === 7) && (c === 0 || c === 7)) s += 12;
            if ((r === 0 || r === 7) || (c === 0 || c === 7)) s += 3;
            if (s > bs) { bs = s; best = i; }
          });
          tap(best);
        }, 50);
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 7. خمسة في صف ============ */
  A.register({
    id: 'gomoku', name: 'خمسة في صف', em: '⚫', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'حط حجرك ووصّل خمسة على التوالي', keywords: 'gomoku five in a row',
    start(host) {
      const N = 11;
      let bd, over, mode = 'ai', turn = 1, busy = false;
      const wrap = el('div', 'wrap');
      const board = grid(N, 1);
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      board.style.background = '#8a6a3a'; board.style.padding = '1px';
      const cells = [];
      for (let i = 0; i < N * N; i++) {
        const cell = el('div', 'cell');
        cell.style.background = '#d9b382'; cell.style.borderRadius = '2px';
        cell.style.boxShadow = 'inset 0 0 0 1px rgba(90,60,20,.55)';
        cell.addEventListener('click', () => place(i));
        cells.push(cell); board.appendChild(cell);
      }
      fitBox(host, board, 120);
      function reset() { bd = Array(N * N).fill(0); over = false; turn = 1; busy = false; paint(); upd(); }
      function paint() {
        for (let i = 0; i < N * N; i++) {
          const v = bd[i], cell = cells[i];
          cell.textContent = '';
          if (v) {
            const d = el('div');
            d.style.width = '82%'; d.style.height = '82%'; d.style.borderRadius = '50%';
            d.style.background = v === 1 ? 'radial-gradient(circle at 35% 30%,#5b6b96,#0a1128)' : 'radial-gradient(circle at 35% 30%,#ffffff,#c3ccdf)';
            cell.appendChild(d);
          }
        }
      }
      function upd() { status.textContent = over ? '' : (mode === 'ai' ? (turn === 1 ? 'دورك (الأسود)' : 'الكمبيوتر بيلعب…') : (turn === 1 ? 'دور الأسود' : 'دور الأبيض')); }
      function winAt(i, p) {
        const r = Math.floor(i / N), c = i % N;
        const dirs = [[0,1],[1,0],[1,1],[1,-1]];
        for (const [dr, dc] of dirs) {
          let n = 1;
          for (const s of [1, -1]) {
            let rr = r + dr * s, cc = c + dc * s;
            while (rr >= 0 && rr < N && cc >= 0 && cc < N && bd[rr * N + cc] === p) { n++; rr += dr * s; cc += dc * s; }
          }
          if (n >= 5) return true;
        }
        return false;
      }
      function place(i) {
        if (over || bd[i] || busy) return;
        if (mode === 'ai' && turn !== 1) return;
        bd[i] = turn; host.sound.move(); paint();
        if (winAt(i, turn)) {
          over = true; upd();
          status.textContent = turn === 1 ? 'كسبت! 🎉' : (mode === 'ai' ? 'الكمبيوتر كسب 😅' : 'كسب الأبيض');
          turn === 1 ? host.sound.win() : host.sound.lose();
          return;
        }
        turn = turn === 1 ? 2 : 1; upd();
        if (mode === 'ai' && turn === 2) { busy = true; setTimeout(ai, 260); }
      }
      function lineScore(i, p) {
        const r = Math.floor(i / N), c = i % N;
        let total = 0;
        for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
          let n = 1, open = 0;
          for (const s of [1, -1]) {
            let rr = r + dr * s, cc = c + dc * s;
            while (rr >= 0 && rr < N && cc >= 0 && cc < N && bd[rr * N + cc] === p) { n++; rr += dr * s; cc += dc * s; }
            if (rr >= 0 && rr < N && cc >= 0 && cc < N && !bd[rr * N + cc]) open++;
          }
          if (n >= 5) total += 100000;
          else if (n === 4 && open >= 1) total += 4000;
          else if (n === 3 && open === 2) total += 400;
          else if (n === 3) total += 80;
          else if (n === 2 && open === 2) total += 20;
        }
        return total;
      }
      function ai() {
        busy = true;
        setTimeout(() => {
          let best = -1, bs = -1;
          const center = Math.floor(N / 2) * N + Math.floor(N / 2);
          for (let i = 0; i < N * N; i++) {
            if (bd[i]) continue;
            let near = false;
            for (let dr = -2; dr <= 2 && !near; dr++) for (let dc = -2; dc <= 2; dc++) {
              const rr = Math.floor(i / N) + dr, cc = (i % N) + dc;
              if (rr >= 0 && rr < N && cc >= 0 && cc < N && bd[rr * N + cc]) { near = true; break; }
            }
            if (!near && i !== center) continue;
            const mine = lineScore(i, 2), theirs = lineScore(i, 1);
            const s = mine * 1.1 + theirs + Math.random() * 8;
            if (s > bs) { bs = s; best = i; }
          }
          busy = false;
          if (best < 0) best = 0;
          place(best);
        }, 60);
      }
      reset();
      return { destroy() {} };
    }
  });
})();
