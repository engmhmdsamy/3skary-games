/* أونو — ضد الكمبيوتر */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const COLORS = { R: '#e5484d', Y: '#f5c518', G: '#30a46c', B: '#3d7bff' };
  const NAMES = { R: 'أحمر', Y: 'أصفر', G: 'أخضر', B: 'أزرق' };

  A.register({
    id: 'uno', name: 'أونو', em: '🎴', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: 'لعبة الكروت الملونة — ارمي كارت بنفس اللون أو الرقم', keywords: 'uno cards كوتشينة',
    start(host) {
      let deck, me, ai, top, curColor, turn, over, picking;
      const wrap = el('div', 'wrap');
      const info = el('div', 'row');
      const mid = el('div', 'row');
      const handEl = el('div', 'row');
      const btns = el('div', 'btnRow');
      const status = el('div', 'pill', '');
      wrap.appendChild(info); wrap.appendChild(mid); wrap.appendChild(handEl); wrap.appendChild(btns); wrap.appendChild(status);
      host.root.appendChild(wrap);

      function buildDeck() {
        const d = [];
        Object.keys(COLORS).forEach(c => {
          d.push({ c, v: '0' });
          for (let n = 1; n <= 9; n++) { d.push({ c, v: String(n) }); d.push({ c, v: String(n) }); }
          ['skip', 'rev', 'd2'].forEach(t => { d.push({ c, v: t }); d.push({ c, v: t }); });
        });
        for (let i = 0; i < 4; i++) { d.push({ c: 'W', v: 'wild' }); d.push({ c: 'W', v: 'wild4' }); }
        return host.shuffle(d);
      }
      function label(card) {
        if (card.v === 'skip') return '⛔';
        if (card.v === 'rev') return '↺';
        if (card.v === 'd2') return '+2';
        if (card.v === 'wild') return '🎨';
        if (card.v === 'wild4') return '+4';
        return card.v;
      }
      function cardEl(card, w) {
        const d = el('div');
        d.style.width = (w || 44) + 'px';
        d.style.height = (w || 44) * 1.4 + 'px';
        d.style.borderRadius = '8px';
        d.style.display = 'grid';
        d.style.placeItems = 'center';
        d.style.fontWeight = '800';
        d.style.fontSize = (w || 44) * 0.4 + 'px';
        d.style.flex = '0 0 auto';
        d.style.color = '#fff';
        d.style.border = '2px solid rgba(255,255,255,.5)';
        if (card.c === 'W') {
          d.style.background = 'conic-gradient(#e5484d,#f5c518,#30a46c,#3d7bff,#e5484d)';
        } else d.style.background = COLORS[card.c];
        d.textContent = label(card);
        return d;
      }
      function reset() {
        deck = buildDeck();
        me = []; ai = [];
        for (let i = 0; i < 7; i++) { me.push(deck.pop()); ai.push(deck.pop()); }
        top = deck.pop();
        while (top.c === 'W') { deck.unshift(top); top = deck.pop(); }
        curColor = top.c;
        turn = 'me'; over = false; picking = false;
        paint();
      }
      function canPlay(card) {
        return card.c === 'W' || card.c === curColor || card.v === top.v;
      }
      function paint() {
        info.innerHTML = '<span class="pill">كروتك: <b>' + me.length + '</b></span>' +
          '<span class="pill">الكمبيوتر: <b>' + ai.length + '</b></span>' +
          '<span class="pill">اللون الحالي: <b style="color:' + (COLORS[curColor] || '#fff') + '">' + (NAMES[curColor] || '—') + '</b></span>';
        mid.innerHTML = '';
        mid.appendChild(cardEl(top, 54));
        handEl.innerHTML = '';
        me.forEach((c, i) => {
          const e = cardEl(c, 42);
          const ok = canPlay(c);
          if (!ok) e.style.opacity = '.45';
          if (turn === 'me' && !over && ok) e.style.cursor = 'pointer';
          e.addEventListener('click', () => playMine(i));
          handEl.appendChild(e);
        });
        btns.innerHTML = '';
        if (!over) {
          const d = el('button', 'btn ghost', 'اسحب كارت');
          d.addEventListener('click', drawMine);
          btns.appendChild(d);
        }
        status.innerHTML = over ? '' : (turn === 'me' ? 'دورك' : 'الكمبيوتر بيلعب…');
      }
      function playMine(i) {
        if (over || turn !== 'me' || picking) return;
        const c = me[i];
        if (!canPlay(c)) { host.toast('الكارت مش مطابق'); return; }
        if (c.c === 'W') { askColor(i); return; }
        resolve(i);
      }
      function askColor(i) {
        picking = true;
        btns.innerHTML = '';
        status.textContent = 'اختار لون';
        Object.keys(COLORS).forEach(k => {
          const b = el('button', 'btn', NAMES[k]);
          b.style.background = COLORS[k];
          b.addEventListener('click', () => { picking = false; curColor = k; resolve(i, true); });
          btns.appendChild(b);
        });
      }
      function resolve(i, wild) {
        const c = me.splice(i, 1)[0];
        top = c;
        if (!wild) curColor = c.c;
        host.sound.tap();
        if (c.v === 'd2') { for (let k = 0; k < 2; k++) ai.push(deck.pop()); }
        if (c.v === 'wild4') { for (let k = 0; k < 4; k++) ai.push(deck.pop()); }
        if (!me.length) return finish(true);
        if (c.v === 'skip' || c.v === 'rev' || c.v === 'd2' || c.v === 'wild4') { paint(); return setTimeout(aiTurn, 700); }
        turn = 'ai'; paint();
        setTimeout(aiTurn, 650);
      }
      function drawMine() {
        if (over || turn !== 'me') return;
        me.push(deck.pop());
        host.sound.move(); paint();
        turn = 'ai';
        setTimeout(aiTurn, 650);
      }
      function aiTurn() {
        if (over) return;
        turn = 'ai'; paint();
        setTimeout(() => {
          const idx = ai.map((c, i) => canPlay(c) ? i : -1).filter(i => i >= 0);
          if (!idx.length) {
            if (deck.length) ai.push(deck.pop());
            host.sound.move();
            turn = 'me'; paint();
            return;
          }
          const pick = idx[host.rnd(idx.length)];
          const c = ai.splice(pick, 1)[0];
          top = c;
          curColor = c.c === 'W' ? Object.keys(COLORS)[host.rnd(4)] : c.c;
          host.sound.tap();
          if (c.v === 'd2') { for (let k = 0; k < 2; k++) me.push(deck.pop()); }
          if (c.v === 'wild4') { for (let k = 0; k < 4; k++) me.push(deck.pop()); }
          if (!ai.length) return finish(false);
          paint();
          if (c.v === 'skip' || c.v === 'rev' || c.v === 'd2' || c.v === 'wild4') { turn = 'me'; paint(); return; }
          turn = 'me'; paint();
        }, 500);
      }
      function finish(won) {
        over = true; paint();
        status.innerHTML = won ? 'خلصت كروتك — كسبت! 🎉' : 'الكمبيوتر خلص — خسرت 😅';
        won ? host.sound.win() : host.sound.lose();
        btns.innerHTML = '';
        const b = el('button', 'btn', 'لعبة جديدة'); b.addEventListener('click', reset); btns.appendChild(b);
      }
      reset();
      return { destroy() {} };
    }
  });
})();
