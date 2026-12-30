/* سوليتير كلوندايك — فردية كوتشينة */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const SUITS = ['♠', '♥', '♦', '♣'];
  const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const RED = s => s === '♥' || s === '♦';

  A.register({
    id: 'solitaire', name: 'سوليتير', em: '🃏', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'لعبة الكوتشينة الكلاسيكية اللي بتلعبها لوحدك', keywords: 'solitaire klondike patience',
    start(host) {
      let stock, waste, found, tab, sel, moves, won;
      const wrap = el('div', 'wrap');
      wrap.style.gap = '4px';
      const topRow = el('div', 'row');
      topRow.style.alignItems = 'flex-start';
      const cols = el('div');
      cols.style.display = 'flex';
      cols.style.gap = '3px';
      cols.style.width = '100%';
      cols.style.justifyContent = 'center';
      const info = el('div', 'pill', '');
      wrap.appendChild(topRow); wrap.appendChild(cols); wrap.appendChild(info);
      host.root.appendChild(wrap);

      function cardEl(c, faceUp, w) {
        const d = el('div');
        d.style.width = (w || 40) + 'px';
        d.style.height = Math.round((w || 40) * 1.45) + 'px';
        d.style.borderRadius = '5px';
        d.style.flex = '0 0 auto';
        d.style.fontSize = Math.round((w || 40) * 0.36) + 'px';
        d.style.fontWeight = '700';
        d.style.display = 'grid';
        d.style.placeItems = 'center';
        if (faceUp) {
          d.style.background = '#f6f8ff';
          d.style.color = RED(c.s) ? '#d92323' : '#16203a';
          d.style.border = '1px solid #b9c4dd';
          d.textContent = c.r + c.s;
        } else {
          d.style.background = 'repeating-linear-gradient(45deg,#2b3a6b,#2b3a6b 3px,#22305c 3px,#22305c 6px)';
          d.style.border = '1px solid #4a5c96';
        }
        return d;
      }
      function reset() {
        const deck = [];
        SUITS.forEach(s => RANKS.forEach((r, i) => deck.push({ s, r, v: i + 1, up: false })));
        host.shuffle(deck);
        tab = [[], [], [], [], [], [], []];
        for (let i = 0; i < 7; i++) for (let k = 0; k <= i; k++) {
          const c = deck.pop(); c.up = (k === i); tab[i].push(c);
        }
        stock = deck; waste = []; found = { '♠': [], '♥': [], '♦': [], '♣': [] };
        sel = null; moves = 0; won = false;
        paint();
      }
      function paint() {
        topRow.innerHTML = '';
        const cw = Math.max(30, Math.min(46, Math.floor((window.innerWidth - 26) / 7) - 4));
        // السحب
        const st = el('div');
        st.style.cursor = 'pointer';
        if (stock.length) st.appendChild(cardEl({}, false, cw));
        else {
          const e = cardEl({}, false, cw); e.style.opacity = '.35'; st.appendChild(e);
        }
        st.addEventListener('click', draw);
        topRow.appendChild(st);
        const ws = el('div');
        ws.style.marginRight = '4px';
        if (waste.length) {
          const c = waste[waste.length - 1];
          const e = cardEl(c, true, cw);
          if (sel && sel.from === 'waste') e.style.outline = '2px solid #00d2ff';
          e.addEventListener('click', () => pick('waste', waste.length - 1));
          ws.appendChild(e);
        }
        topRow.appendChild(ws);
        const sp = el('div');
        sp.style.flex = '1';
        topRow.appendChild(sp);
        SUITS.forEach(s => {
          const box = el('div');
          box.style.cursor = 'pointer';
          box.style.marginLeft = '3px';
          const pile = found[s];
          if (pile.length) box.appendChild(cardEl(pile[pile.length - 1], true, cw));
          else {
            const e = el('div', '', s);
            e.style.width = cw + 'px'; e.style.height = Math.round(cw * 1.45) + 'px';
            e.style.border = '1px dashed rgba(255,255,255,.25)';
            e.style.borderRadius = '5px'; e.style.display = 'grid'; e.style.placeItems = 'center';
            e.style.color = RED(s) ? '#a33' : '#889';
            box.appendChild(e);
          }
          box.addEventListener('click', () => drop('found', s));
          topRow.appendChild(box);
        });
        cols.innerHTML = '';
        tab.forEach((pile, i) => {
          const col = el('div');
          col.style.width = cw + 'px';
          col.style.minHeight = (cw * 1.45 + 60) + 'px';
          col.style.position = 'relative';
          col.style.cursor = 'pointer';
          col.addEventListener('click', (e) => { if (e.target === col) drop('tab', i); });
          let offset = 0;
          pile.forEach((c, k) => {
            const e = cardEl(c, c.up, cw);
            e.style.position = 'absolute';
            e.style.top = offset + 'px';
            if (c.up) offset += Math.round(cw * 0.42); else offset += Math.round(cw * 0.22);
            if (sel && sel.from === 'tab' && sel.col === i && k >= sel.idx) e.style.outline = '2px solid #00d2ff';
            if (c.up) e.addEventListener('click', (ev) => { ev.stopPropagation(); pick('tab', i, k); });
            col.appendChild(e);
          });
          cols.appendChild(col);
        });
        info.innerHTML = 'حركات: <b>' + moves + '</b> · السحب: <b>' + stock.length + '</b>' + (won ? ' · كسبت! 🎉' : '');
      }
      function draw() {
        if (won) return;
        if (!stock.length) {
          if (!waste.length) return;
          stock = waste.reverse(); waste = [];
          stock.forEach(c => c.up = false);
          host.sound.tap(); paint(); return;
        }
        const c = stock.pop(); c.up = true; waste.push(c);
        host.sound.tap(); paint();
      }
      function pick(from, col, idx) {
        if (won) return;
        if (from === 'waste') {
          sel = { from: 'waste' };
          host.sound.tap(); paint(); return;
        }
        const pile = tab[col];
        if (idx == null) idx = pile.length - 1;
        if (!pile[idx] || !pile[idx].up) return;
        sel = { from: 'tab', col, idx };
        host.sound.tap(); paint();
      }
      function movableRun(from, col, idx) {
        if (from === 'waste') return [waste[waste.length - 1]];
        const run = tab[col].slice(idx);
        for (let i = 1; i < run.length; i++) {
          const a = run[i - 1], b = run[i];
          if (!b.up || a.v !== b.v + 1 || RED(a.s) === RED(b.s)) return null;
        }
        return run;
      }
      function drop(kind, target) {
        if (won || !sel) return;
        const run = movableRun(sel.from, sel.col, sel.idx);
        if (!run || !run.length) { sel = null; paint(); return; }
        const first = run[0];
        if (kind === 'found') {
          if (run.length > 1) { host.toast('حرّك كارت واحد بس للأساس'); return; }
          const pile = found[target];
          if (first.s !== target) { host.toast('الأساس بيتقبل نفس النوع بس'); return; }
          if (pile.length ? first.v !== pile[pile.length - 1].v + 1 : first.v !== 1) { host.toast('الترتيب غلط'); return; }
          pile.push(first);
        } else {
          const pile = tab[target];
          if (!pile.length) {
            if (first.v !== 13) { host.toast('العمود الفاضي بياخد ملك بس'); return; }
          } else {
            const top = pile[pile.length - 1];
            if (!top.up || top.v !== first.v + 1 || RED(top.s) === RED(first.s)) { host.toast('مش متوافق'); return; }
          }
          run.forEach(c => pile.push(c));
        }
        // شيل من المصدر
        if (sel.from === 'waste') waste.pop();
        else {
          tab[sel.col].splice(sel.idx, run.length);
          const left = tab[sel.col];
          if (left.length && !left[left.length - 1].up) left[left.length - 1].up = true;
        }
        moves++; sel = null;
        host.sound.move();
        if (SUITS.every(s => found[s].length === 13)) { won = true; host.sound.win(); }
        paint();
      }
      // الضغط على الأساس بيتم من paint (listener)، والعمود الفاضي كذلك
      reset();
      return { destroy() {} };
    }
  });
})();
