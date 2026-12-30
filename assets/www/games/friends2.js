/* ألعاب الاتنين: دومينو · كنكة · معركة السفن · نقطة وخط · حجر ورقة مقص · هوكي هواء */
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

  /* ============ 1. دومينو ============ */
  A.register({
    id: 'dominoes', name: 'دومينو', em: '🎲', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: 'وصل الطرف المطابق وخلّص قطعك', keywords: 'domino دومينو',
    start(host) {
      let boneyard, mine, ai, chain, over, score;
      const wrap = el('div', 'wrap');
      const boardEl = el('div', 'row');
      const handEl = el('div', 'row');
      const status = el('div', 'pill', '');
      wrap.appendChild(boardEl); wrap.appendChild(handEl); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function tileEl(t, w, h, clickable) {
        const d = el('div');
        d.style.width = (w || 42) + 'px'; d.style.height = (h || 42) + 'px';
        d.style.borderRadius = '7px';
        d.style.background = '#f4f7ff'; d.style.color = '#16203a';
        d.style.border = '1px solid #b9c4dd';
        d.style.display = 'flex'; d.style.flexDirection = 'column';
        d.style.alignItems = 'center'; d.style.justifyContent = 'center';
        d.style.fontWeight = '800'; d.style.fontSize = '14px'; d.style.lineHeight = '1';
        d.style.flex = '0 0 auto';
        d.innerHTML = '<span>' + t.a + '</span><span style="border-top:1px solid #b9c4dd;width:70%;margin:2px 0"></span><span>' + t.b + '</span>';
        if (clickable) d.style.cursor = 'pointer';
        return d;
      }
      function reset() {
        boneyard = [];
        for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) boneyard.push({ a, b });
        host.shuffle(boneyard);
        mine = boneyard.splice(0, 7); ai = boneyard.splice(0, 7);
        chain = [boneyard.pop()];
        over = false;
        paint();
      }
      function ends() {
        return { left: chain[0].a, right: chain[chain.length - 1].b };
      }
      function paint() {
        boardEl.innerHTML = '';
        chain.slice(-9).forEach(t => boardEl.appendChild(tileEl(t, 36, 36)));
        const e = ends();
        const info = el('div', 'pill', 'الأطراف: <b>' + e.left + '</b> · <b>' + e.right + '</b>');
        handEl.innerHTML = '';
        mine.forEach((t, i) => {
          const d = tileEl(t, 44, 44, true);
          const fits = t.a === e.left || t.b === e.left || t.a === e.right || t.b === e.right;
          if (!fits) d.style.opacity = '.45';
          d.addEventListener('click', () => playMine(i));
          handEl.appendChild(d);
        });
        status.innerHTML = '';
        status.appendChild(info);
        const s2 = el('span', 'pill', 'كروتك: <b>' + mine.length + '</b> · الكمبيوتر: <b>' + ai.length + '</b> · السحب: <b>' + boneyard.length + '</b>');
        status.appendChild(s2);
      }
      function playMine(i) {
        if (over) return;
        const t = mine[i], e = ends();
        if (t.b === e.right || t.a === e.right) { chain.push({ a: t.a, b: t.b }); }
        else if (t.b === e.left) { chain.unshift({ a: t.b, b: t.a }); }
        else if (t.a === e.left) { chain.unshift({ a: t.a, b: t.b }); }
        else { host.toast('مش متطابق مع الأطراف'); return; }
        mine.splice(i, 1); host.sound.tap(); paint();
        if (!mine.length) return finish(true);
        setTimeout(aiTurn, 520);
      }
      function aiTurn() {
        if (over) return;
        let moved = false;
        for (let k = 0; k < ai.length; k++) {
          const t = ai[k], e = ends();
          if (t.a === e.right || t.b === e.right) { chain.push({ a: t.a, b: t.b }); ai.splice(k, 1); moved = true; break; }
          if (t.b === e.left) { chain.unshift({ a: t.b, b: t.a }); ai.splice(k, 1); moved = true; break; }
          if (t.a === e.left) { chain.unshift({ a: t.a, b: t.b }); ai.splice(k, 1); moved = true; break; }
        }
        if (!moved) {
          if (boneyard.length) { ai.push(boneyard.pop()); host.sound.move(); paint(); return setTimeout(aiTurn, 420); }
          host.toast('الكمبيوتر عدّى دوره');
        } else host.sound.move();
        paint();
        if (!ai.length) return finish(false);
      }
      function finish(won) {
        over = true;
        const pips = h => h.reduce((s, t) => s + t.a + t.b, 0);
        status.innerHTML = won ? 'خلصت قطعك — كسبت! 🎉' : 'الكمبيوتر خلص — خسرت 😅';
        won ? host.sound.win() : host.sound.lose();
        const b = el('button', 'btn', 'لعبة جديدة'); b.addEventListener('click', reset); wrap.appendChild(b);
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. كنكة ============ */
  A.register({
    id: 'mancala', name: 'كنكة', em: '🥜', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'وزّع الحصى واجمع أكتر في بيتك', keywords: 'mancala كنكة',
    start(host) {
      let b, over, mode = 'ai', busy;
      const wrap = el('div', 'wrap');
      const grid = el('div');
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = 'repeat(8,1fr)';
      grid.style.gap = '5px';
      grid.style.width = '100%';
      const status = el('div', 'pill', '');
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2);
      wrap.appendChild(grid); wrap.appendChild(modes); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      // 14 خلية: 0..5 بتاعتك، 6 بيتك، 7..12 الكمبيوتر، 13 بيته
      function layout() {
        grid.innerHTML = ''; cells.length = 0;
        const order = [13, 12, 11, 10, 9, 8, 7, 6, 0, 1, 2, 3, 4, 5];
        // صف علوي: بيت الكمبيوتر + بيته، ثم بيتك + بيوتك
        for (let k = 0; k < 16; k++) {
          const slot = el('div');
          slot.style.minHeight = '46px';
          grid.appendChild(slot);
        }
      }
      function build() {
        grid.innerHTML = ''; cells.length = 0;
        const mk = (i, label) => {
          const d = el('div', 'cell');
          d.style.padding = '8px 0';
          d.style.borderRadius = '12px';
          d.style.fontSize = '14px';
          d.style.fontWeight = '700';
          d.style.minHeight = '48px';
          d.dataset.i = i;
          d.addEventListener('click', () => play(i));
          cells[i] = d;
          return d;
        };
        // صف الكمبيوتر (معكوس عشان RTL): 12..7
        const top = el('div');
        top.style.display = 'grid'; top.style.gridTemplateColumns = 'repeat(6,1fr)'; top.style.gap = '5px';
        for (let i = 12; i >= 7; i--) top.appendChild(mk(i));
        const mid = el('div');
        mid.style.display = 'grid'; mid.style.gridTemplateColumns = '1fr 6fr 1fr'; mid.style.gap = '5px';
        const aiStore = mk(13); const myStore = mk(6);
        const spacer = el('div');
        mid.appendChild(myStore); mid.appendChild(spacer); mid.appendChild(aiStore);
        const bottom = el('div');
        bottom.style.display = 'grid'; bottom.style.gridTemplateColumns = 'repeat(6,1fr)'; bottom.style.gap = '5px';
        for (let i = 0; i < 6; i++) bottom.appendChild(mk(i));
        grid.innerHTML = '';
        grid.style.display = 'flex'; grid.style.flexDirection = 'column';
        grid.appendChild(top); grid.appendChild(mid); grid.appendChild(bottom);
        paint();
      }
      function reset() {
        b = Array(14).fill(0);
        for (let i = 0; i < 14; i++) if (i !== 6 && i !== 13) b[i] = 4;
        over = false; busy = false;
        build();
      }
      function paint() {
        for (let i = 0; i < 14; i++) {
          const d = cells[i]; if (!d) continue;
          d.textContent = b[i];
          if (i === 6) { d.style.background = 'rgba(0,210,255,.22)'; d.style.fontSize = '18px'; }
          else if (i === 13) { d.style.background = 'rgba(255,159,104,.22)'; d.style.fontSize = '18px'; }
          else d.style.background = '#18213f';
        }
        status.innerHTML = 'بيتك: <b>' + b[6] + '</b> · بيت الكمبيوتر: <b>' + b[13] + '</b>';
        if (over) return;
        if (!b.slice(0, 6).some(x => x)) { over = true; b[13] += b.slice(7, 13).reduce((a, c) => a + c, 0); paint(); return; }
        if (!b.slice(7, 13).some(x => x)) { over = true; b[6] += b.slice(0, 6).reduce((a, c) => a + c, 0); paint(); return; }
        if (b[6] + b[13] === 48) { over = true; finish(); }
      }
      function play(i) {
        if (over || busy) return;
        if (mode === 'ai' && i > 5) return;
        if (i === 6 || i === 13) return;
        if (!b[i]) { host.toast('الحفرة فاضية'); return; }
        sow(i);
      }
      function sow(i) {
        let stones = b[i]; b[i] = 0;
        let k = i;
        const mySide = i < 6;
        while (stones > 0) {
          k = (k + 1) % 14;
          if (mySide && k === 13) continue;
          if (!mySide && k === 6) continue;
          b[k]++; stones--;
        }
        host.sound.tap();
        let extra = (mySide && k === 6) || (!mySide && k === 13);
        // أكل: آخر حصاة في حفرة فاضية من بتاعتك
        if (mySide && k >= 0 && k <= 5 && b[k] === 1) {
          const opp = 12 - k;
          if (b[opp] > 0) { b[6] += b[opp] + 1; b[opp] = 0; b[k] = 0; host.sound.ok(); }
        }
        if (!mySide && k >= 7 && k <= 12 && b[k] === 1) {
          const opp = 12 - k;
          if (b[opp] > 0) { b[13] += b[opp] + 1; b[opp] = 0; b[k] = 0; host.sound.ok(); }
        }
        paint();
        if (over) return;
        if (extra) {
          if (mode === 'ai' && !mySide) setTimeout(aiTurn, 500);
          return;
        }
        if (mode === 'ai' && mySide) { busy = true; setTimeout(aiTurn, 620); }
      }
      function aiTurn() {
        busy = false;
        if (over) return;
        let best = -1, bs = -1;
        for (let i = 7; i <= 12; i++) {
          if (!b[i]) continue;
          let s = b[i] + Math.random();
          if ((i + b[i]) % 14 === 13) s += 8;
          if (s > bs) { bs = s; best = i; }
        }
        if (best < 0) { finish(); return; }
        sow(best);
      }
      function finish() {
        over = true; paint();
        const won = b[6] > b[13];
        status.innerHTML = (won ? 'كسبت! 🎉 ' : b[6] === b[13] ? 'تعادل ' : 'الكمبيوتر كسب 😅 ') + '<b>' + b[6] + ' - ' + b[13] + '</b>';
        won ? host.sound.win() : host.sound.lose();
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. معركة السفن ============ */
  A.register({
    id: 'battleship', name: 'معركة السفن', em: '🚢', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: 'اقصف سفن الخصم قبل ما يقصف سفنك', keywords: 'battleship سفن',
    start(host) {
      const N = 8, SHIPS = [4, 3, 3, 2];
      let enemy, own, enemyHits, ownHits, over, busy, view = 'enemy';
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
      board.style.gap = '3px';
      const status = el('div', 'pill', '');
      const btns = el('div', 'btnRow');
      wrap.appendChild(board); wrap.appendChild(btns); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      function place() {
        const g = Array(N * N).fill(0); // 1 = سفينة
        SHIPS.forEach(len => {
          for (let k = 0; k < 300; k++) {
            const horiz = Math.random() < 0.5;
            const r = host.rnd(N), c = host.rnd(N);
            if (horiz ? c + len > N : r + len > N) continue;
            let ok = true;
            for (let i = 0; i < len; i++) {
              const rr = r + (horiz ? 0 : i), cc = c + (horiz ? i : 0);
              for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                const r2 = rr + dr, c2 = cc + dc;
                if (r2 >= 0 && r2 < N && c2 >= 0 && c2 < N && g[r2 * N + c2]) ok = false;
              }
            }
            if (!ok) continue;
            for (let i = 0; i < len; i++) {
              const rr = r + (horiz ? 0 : i), cc = c + (horiz ? i : 0);
              g[rr * N + cc] = 1;
            }
            break;
          }
        });
        return g;
      }
      function reset() {
        enemy = place(); own = place();
        enemyHits = Array(N * N).fill(0); ownHits = Array(N * N).fill(0);
        over = false; busy = false; view = 'enemy';
        board.innerHTML = ''; cells.length = 0;
        for (let i = 0; i < N * N; i++) {
          const c = el('div', 'cell');
          c.style.padding = '7px 0'; c.style.borderRadius = '6px'; c.style.fontSize = '13px';
          c.addEventListener('click', () => fire(i));
          cells.push(c); board.appendChild(c);
        }
        fitBox(host, board, 110);
        paint();
      }
      function paint() {
        for (let i = 0; i < N * N; i++) {
          const c = cells[i];
          c.textContent = ''; c.style.background = '#18213f';
          if (view === 'enemy') {
            if (enemyHits[i] === 1) { c.textContent = '✕'; c.style.background = 'rgba(239,68,68,.35)'; }
            else if (enemyHits[i] === 2) { c.textContent = '•'; c.style.background = 'rgba(255,255,255,.12)'; }
          } else {
            if (own[i]) c.style.background = '#2a3a63';
            if (ownHits[i] === 1) { c.textContent = '💥'; c.style.background = 'rgba(239,68,68,.45)'; }
            else if (ownHits[i] === 2) { c.textContent = '•'; c.style.background = 'rgba(255,255,255,.12)'; }
          }
        }
        const leftE = enemy.filter((v, i) => v && enemyHits[i] !== 1).length;
        const leftO = own.filter((v, i) => v && ownHits[i] !== 1).length;
        status.innerHTML = 'خلايا سفن العدو الباقية: <b>' + leftE + '</b> · سفنك الباقية: <b>' + leftO + '</b>';
        btns.innerHTML = '';
        const t = el('button', 'btn ghost', view === 'enemy' ? 'شوف خريطتك' : 'شوف مياه العدو');
        t.addEventListener('click', () => { view = view === 'enemy' ? 'own' : 'enemy'; paint(); });
        btns.appendChild(t);
      }
      function fire(i) {
        if (over || busy || view !== 'enemy' || enemyHits[i]) return;
        enemyHits[i] = enemy[i] ? 1 : 2;
        if (enemy[i]) host.sound.ok(); else host.sound.bad();
        paint();
        if (enemy.every((v, k) => !v || enemyHits[k] === 1)) {
          over = true; host.sound.win();
          status.innerHTML = 'غرقت كل سفن العدو — كسبت! 🎉';
          return;
        }
        busy = true;
        setTimeout(aiFire, 550);
      }
      function aiFire() {
        if (over) return;
        // بحث: لو فيه إصابة، جرّب حواليها
        let target = -1;
        for (let i = 0; i < N * N; i++) {
          if (ownHits[i] === 1) {
            const r = Math.floor(i / N), c = i % N;
            [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
              const rr = r + dr, cc = c + dc;
              if (target < 0 && rr >= 0 && rr < N && cc >= 0 && cc < N && !ownHits[rr * N + cc]) target = rr * N + cc;
            });
          }
        }
        if (target < 0) {
          const free = [];
          for (let i = 0; i < N * N; i++) if (!ownHits[i]) free.push(i);
          target = free[host.rnd(free.length)];
        }
        ownHits[target] = own[target] ? 1 : 2;
        if (own[target]) host.sound.bad(); else host.sound.tap();
        busy = false;
        paint();
        if (own.every((v, k) => !v || ownHits[k] === 1)) {
          over = true; host.sound.lose();
          status.innerHTML = 'العدو غرق سفنك — خسرت 😅';
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 4. نقطة وخط ============ */
  A.register({
    id: 'dots', name: 'نقطة وخط', em: '🔷', tag: 'لاعب أو اتنين', cats: ['friends', 'brain'],
    desc: 'ارسم خطوط وقفل أكبر عدد مربعات', keywords: 'dots boxes',
    start(host) {
      const N = 5; // عدد النقاط
      let h, v, box, turn, over, mode = 'ai', busy;
      const wrap = el('div', 'wrap');
      const board = el('div');
      board.style.display = 'grid';
      board.style.gap = '2px';
      board.style.width = '100%';
      board.style.maxWidth = '380px';
      const status = el('div', 'pill', '');
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2);
      wrap.appendChild(board); wrap.appendChild(modes); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const S = N * 2 - 1;
      board.style.gridTemplateColumns = 'repeat(' + S + ',1fr)';
      const nodes = [];
      function reset() {
        h = {}; v = {}; box = {};
        for (let r = 0; r < N; r++) for (let c = 0; c < N - 1; c++) h[r + ',' + c] = 0;
        for (let r = 0; r < N - 1; r++) for (let c = 0; c < N; c++) v[r + ',' + c] = 0;
        for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) box[r + ',' + c] = 0;
        turn = 1; over = false; busy = false;
        board.innerHTML = ''; nodes.length = 0;
        for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) {
          const d = el('div');
          d.style.aspectRatio = '1';
          d.style.display = 'grid'; d.style.placeItems = 'center';
          d.style.fontSize = '14px'; d.style.borderRadius = '4px';
          const er = (r - 1) / 2, ec = (c - 1) / 2;
          if (r % 2 === 0 && c % 2 === 0) {
            d.style.background = '#e9eeff'; d.style.borderRadius = '50%';
            d.style.width = '7px'; d.style.height = '7px'; d.style.aspectRatio = 'auto';
            d.style.justifySelf = 'center'; d.style.alignSelf = 'center';
          } else if (r % 2 === 0) {
            d.dataset.kind = 'h'; d.dataset.r = r / 2; d.dataset.c = ec;
            d.style.minHeight = '12px';
            d.addEventListener('click', () => clickH(r / 2, ec));
          } else if (c % 2 === 0) {
            d.dataset.kind = 'v'; d.dataset.r = er; d.dataset.c = c / 2;
            d.style.minHeight = '12px';
            d.addEventListener('click', () => clickV(er, c / 2));
          } else {
            d.dataset.kind = 'b'; d.dataset.r = er; d.dataset.c = ec;
          }
          nodes.push(d); board.appendChild(d);
        }
        paint();
      }
      function paint() {
        nodes.forEach(d => {
          const k = d.dataset.kind;
          if (k === 'h') {
            const on = h[d.dataset.r + ',' + d.dataset.c];
            d.style.background = on ? '#5ee7ff' : 'rgba(255,255,255,.06)';
            d.style.borderRadius = '3px';
          } else if (k === 'v') {
            const on = v[d.dataset.r + ',' + d.dataset.c];
            d.style.background = on ? '#5ee7ff' : 'rgba(255,255,255,.06)';
            d.style.borderRadius = '3px';
          } else if (k === 'b') {
            const o = box[d.dataset.r + ',' + d.dataset.c];
            d.style.background = o === 1 ? 'rgba(0,210,255,.3)' : o === 2 ? 'rgba(255,159,104,.3)' : '#141c36';
            d.textContent = o ? (o === 1 ? '🔵' : '🟠') : '';
          }
        });
        let s1 = 0, s2 = 0;
        Object.keys(box).forEach(k => { if (box[k] === 1) s1++; if (box[k] === 2) s2++; });
        status.innerHTML = 'أنت: <b>' + s1 + '</b> · الخصم: <b>' + s2 + '</b>' + (over ? (s1 > s2 ? ' — كسبت! 🎉' : s1 === s2 ? ' — تعادل' : ' — خسرت') : (turn === 1 ? ' — دورك' : ' — دور الخصم'));
      }
      function completedBoxes() {
        const out = [];
        for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) {
          if (box[r + ',' + c]) continue;
          if (h[r + ',' + c] && h[(r + 1) + ',' + c] && v[r + ',' + c] && v[r + ',' + (c + 1)]) out.push(r + ',' + c);
        }
        return out;
      }
      function apply(kind, r, c, p) {
        if (kind === 'h') h[r + ',' + c] = 1; else v[r + ',' + c] = 1;
        const done = completedBoxes();
        done.forEach(k => box[k] = p);
        paint();
        const remaining = Object.keys(h).filter(k => !h[k]).length + Object.keys(v).filter(k => !v[k]).length;
        if (!remaining) {
          over = true; paint();
          host.sound.win();
          return true;
        }
        return done.length > 0;
      }
      function clickH(r, c) {
        if (over || busy || h[r + ',' + c]) return;
        if (mode === 'ai' && turn !== 1) return;
        host.sound.tap();
        const again = apply('h', r, c, turn);
        if (!again) turn = turn === 1 ? 2 : 1;
        if (mode === 'ai' && turn === 2 && !over) { busy = true; setTimeout(aiTurn, 420); }
      }
      function clickV(r, c) {
        if (over || busy || v[r + ',' + c]) return;
        if (mode === 'ai' && turn !== 1) return;
        host.sound.tap();
        const again = apply('v', r, c, turn);
        if (!again) turn = turn === 1 ? 2 : 1;
        if (mode === 'ai' && turn === 2 && !over) { busy = true; setTimeout(aiTurn, 420); }
      }
      function aiTurn() {
        busy = false;
        if (over) return;
        // ١) لو فيه خط يقفل مربع، خده
        const hs = Object.keys(h).filter(k => !h[k]), vs = Object.keys(v).filter(k => !v[k]);
        const tryScore = (kind, key) => {
          const [r, c] = key.split(',').map(Number);
          if (kind === 'h') h[key] = 1; else v[key] = 1;
          const n = completedBoxes().length;
          if (kind === 'h') h[key] = 0; else v[key] = 0;
          return n;
        };
        let best = null, bestScore = -1;
        hs.forEach(k => { const s = tryScore('h', k); if (s > bestScore) { bestScore = s; best = ['h', k]; } });
        vs.forEach(k => { const s = tryScore('v', k); if (s > bestScore) { bestScore = s; best = ['v', k]; } });
        if (!best) return;
        const [kind, key] = best;
        const [r, c] = key.split(',').map(Number);
        host.sound.move();
        const again = apply(kind, r, c, 2);
        if (!again) turn = 1;
        if (again && !over) { busy = true; setTimeout(aiTurn, 420); }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 5. حجر ورقة مقص ============ */
  A.register({
    id: 'rps', name: 'حجر ورقة مقص', em: '✊', tag: 'لاعب أو اتنين', cats: ['friends'],
    desc: 'الأول لـ ٥ نقاط', keywords: 'rock paper scissors',
    start(host) {
      const OPT = [['✊', 'حجر'], ['✋', 'ورقة'], ['✌️', 'مقص']];
      let s1, s2, over, mode = 'ai', p1pick;
      const wrap = el('div', 'wrap');
      const score = el('div', 'big', '0 - 0');
      const show = el('div', 'row');
      const btns = el('div', 'pad');
      btns.style.gridTemplateColumns = 'repeat(3,1fr)';
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2);
      wrap.appendChild(score); wrap.appendChild(show); wrap.appendChild(btns); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      function reset() {
        s1 = 0; s2 = 0; over = false; p1pick = null;
        paint();
      }
      function paint() {
        score.textContent = s1 + ' - ' + s2;
        show.innerHTML = '';
        btns.innerHTML = '';
        OPT.forEach(([em, name], i) => {
          const b = el('button', 'btn ghost', em + '\n' + name);
          b.style.fontSize = '9vmin'; b.style.padding = '10px 0';
          b.addEventListener('click', () => pick(i));
          btns.appendChild(b);
        });
        if (over) {
          const t = el('div', 'pill', s1 > s2 ? 'كسبت المباراة 🎉' : 'خسرت المباراة 😅');
          show.appendChild(t);
        }
      }
      function pick(i) {
        if (over) return;
        if (mode === 'ai') {
          const j = host.rnd(3);
          round(i, j);
        } else {
          if (p1pick === null) { p1pick = i; show.innerHTML = ''; show.appendChild(el('div', 'pill', 'اللاعب الأول اختار — دور اللاعب التاني')); return; }
          const a = p1pick; p1pick = null;
          round(a, i);
        }
      }
      function round(a, b) {
        show.innerHTML = '';
        show.appendChild(el('div', 'big', OPT[a][0]));
        show.appendChild(el('div', 'pill', 'ضد'));
        show.appendChild(el('div', 'big', OPT[b][0]));
        const res = (a - b + 3) % 3;
        if (res === 0) { host.sound.move(); show.appendChild(el('div', 'pill', 'تعادل')); }
        else if (res === 1) { s1++; host.sound.ok(); }
        else { s2++; host.sound.bad(); }
        score.textContent = s1 + ' - ' + s2;
        if (s1 >= 5 || s2 >= 5) { over = true; host.sound.win(); }
        const keep = show.innerHTML;
        setTimeout(() => { paint(); if (!over) show.innerHTML = keep; }, 600);
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 6. هوكي هواء ============ */
  A.register({
    id: 'airhockey', name: 'هوكي هواء', em: '🏒', tag: 'لاعب أو اتنين', cats: ['friends', 'arcade'],
    desc: 'اضرب القرص في مرمى الخصم', keywords: 'air hockey هوكي',
    start(host) {
      const W = 320, H = 480;
      const g = host.canvas(W, H);
      let puck, me, ai, s1, s2, mode = 'ai', over;
      const wrap = el('div', 'wrap');
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      function reset() {
        puck = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 11 };
        me = { x: W / 2, y: H - 60, r: 24 };
        ai = { x: W / 2, y: 60, r: 24 };
        s1 = 0; s2 = 0; over = false;
      }
      g.cv.addEventListener('touchmove', e => {
        const p = g.pos(e);
        const half = H / 2;
        if (mode === 'ai' || p.y > half) { me.x = Math.max(me.r, Math.min(W - me.r, p.x)); me.y = Math.max(half + me.r, Math.min(H - me.r, p.y)); }
        else { ai.x = Math.max(ai.r, Math.min(W - ai.r, p.x)); ai.y = Math.max(ai.r, Math.min(half - ai.r, p.y)); }
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('mousemove', e => {
        const p = g.pos(e);
        if (mode === 'ai' || p.y > H / 2) { me.x = Math.max(me.r, Math.min(W - me.r, p.x)); me.y = Math.max(H / 2 + me.r, Math.min(H - me.r, p.y)); }
        else { ai.x = Math.max(ai.r, Math.min(W - ai.r, p.x)); ai.y = Math.max(ai.r, Math.min(H / 2 - ai.r, p.y)); }
      });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          puck.x += puck.vx * dt; puck.y += puck.vy * dt;
          const fr = Math.pow(0.55, dt);
          puck.vx *= fr; puck.vy *= fr;
          const goalW = 110;
          const inGoal = Math.abs(puck.x - W / 2) < goalW / 2;
          if (puck.x < puck.r) { puck.x = puck.r; puck.vx = Math.abs(puck.vx); }
          if (puck.x > W - puck.r) { puck.x = W - puck.r; puck.vx = -Math.abs(puck.vx); }
          if (puck.y < puck.r && !inGoal) { puck.y = puck.r; puck.vy = Math.abs(puck.vy); }
          if (puck.y > H - puck.r && !inGoal) { puck.y = H - puck.r; puck.vy = -Math.abs(puck.vy); }
          // مرمى
          if (puck.y < 8 && inGoal) { s1++; host.sound.ok(); puck = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 11 }; }
          if (puck.y > H - 8 && inGoal) { s2++; host.sound.bad(); puck = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 11 }; }
          if (s1 >= 5 || s2 >= 5) { over = true; host.sound.win(); }
          // تصادم
          [[me, 1], [ai, -1]].forEach(([p]) => {
            const dx = puck.x - p.x, dy = puck.y - p.y;
            const d = Math.hypot(dx, dy);
            if (d < puck.r + p.r) {
              const nx = dx / (d || 1), ny = dy / (d || 1);
              const push = (puck.r + p.r - d);
              puck.x += nx * push; puck.y += ny * push;
              puck.vx = nx * 320; puck.vy = ny * 320;
              host.sound.tap();
            }
          });
          if (mode === 'ai') {
            const targetX = puck.x, targetY = Math.min(H / 2 - 40, puck.y - 10);
            ai.x += Math.max(-300 * dt, Math.min(300 * dt, (targetX - ai.x) * 6 * dt));
            ai.y += Math.max(-300 * dt, Math.min(300 * dt, (targetY - ai.y) * 6 * dt));
            ai.x = Math.max(ai.r, Math.min(W - ai.r, ai.x));
            ai.y = Math.max(ai.r, Math.min(H / 2 - ai.r, ai.y));
          }
        }
        // رسم
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(255,255,255,.18)'; c.setLineDash([10, 10]);
        c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#5ee7ff'; c.beginPath(); c.arc(W / 2, 0, 55, 0, Math.PI); c.fill();
        c.fillStyle = '#ff9f68'; c.beginPath(); c.arc(W / 2, H, 55, Math.PI, Math.PI * 2); c.fill();
        c.fillStyle = '#5ee7ff'; c.beginPath(); c.arc(me.x, me.y, me.r, 0, 7); c.fill();
        c.fillStyle = '#ff9f68'; c.beginPath(); c.arc(ai.x, ai.y, ai.r, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(puck.x, puck.y, puck.r, 0, 7); c.fill();
        c.font = 'bold 26px system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.35)';
        c.fillText(String(s1), W / 2, H - 30);
        c.fillText(String(s2), W / 2, 40);
        if (over) {
          c.fillStyle = 'rgba(6,10,22,.82)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.font = 'bold 24px system-ui';
          c.fillText(s1 >= 5 ? 'كسبت! 🎉' : 'خسرت 😅', W / 2, H / 2 - 8);
          c.font = '15px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText(s1 + ' - ' + s2 + ' · دوس ↻ فوق', W / 2, H / 2 + 26);
        }
      });
      return { destroy() {} };
    }
  });
})();
