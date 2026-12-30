/* ألعاب الكوتشينة: سبعة ونص · طرنيب (حكم) · حرب الكروت · كونكان لايت */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const SUITS = ['♠', '♥', '♦', '♣'];
  const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const RED = s => s === '♥' || s === '♦';

  function makeDeck(n) {
    const d = [];
    SUITS.forEach(s => RANKS.forEach((r, i) => d.push({ s, r, v: i + 1 })));
    return d;
  }
  function cardFace(c, w, h, dim) {
    const d = el('div');
    d.style.width = (w || 40) + 'px'; d.style.height = (h || 58) + 'px';
    d.style.borderRadius = '8px'; d.style.flex = '0 0 auto';
    d.style.display = 'grid'; d.style.placeItems = 'center';
    d.style.background = '#f4f7ff';
    d.style.color = RED(c.s) ? '#d92323' : '#16203a';
    d.style.border = '1px solid #b9c4dd';
    d.style.fontSize = '14px'; d.style.fontWeight = '700';
    d.style.opacity = dim ? '.35' : '1';
    d.innerHTML = '<div style="text-align:center;line-height:1.05">' + c.r + '<br><span style="font-size:16px">' + c.s + '</span></div>';
    return d;
  }
  function cardBack(w, h) {
    const d = el('div');
    d.style.width = (w || 40) + 'px'; d.style.height = (h || 58) + 'px';
    d.style.borderRadius = '8px'; d.style.flex = '0 0 auto';
    d.style.background = 'repeating-linear-gradient(45deg,#2b3a6b,#2b3a6b 4px,#22305c 4px,#22305c 8px)';
    d.style.border = '1px solid #4a5c96';
    return d;
  }

  /* ============ 1. سبعة ونص ============ */
  A.register({
    id: 'sevenhalf', name: 'سبعة ونص', em: '🃏', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: 'اقرب لـ ٧.٥ من غير ما تعديها', keywords: 'كوتشينة cards blackjack 7.5',
    start(host) {
      let deck, mine, dealer, over, wins, losses;
      const wrap = el('div', 'wrap');
      const dl = el('div', 'row');
      const ml = el('div', 'row');
      const btns = el('div', 'btnRow');
      const status = el('div', 'pill', '');
      wrap.appendChild(el('div', 'pill', 'كروت الكمبيوتر'));
      wrap.appendChild(dl);
      wrap.appendChild(el('div', 'pill', 'كروتك'));
      wrap.appendChild(ml);
      wrap.appendChild(btns); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function val(c) { return c.r === 'A' ? 1 : (c.v >= 10 ? 0.5 : c.v); }
      function total(cards) { return cards.reduce((s, c) => s + val(c), 0); }
      function reset() {
        deck = host.shuffle(makeDeck());
        mine = [deck.pop(), deck.pop()];
        dealer = [deck.pop(), deck.pop()];
        over = false;
        render();
      }
      function render() {
        dl.innerHTML = ''; ml.innerHTML = '';
        dealer.forEach((c, i) => dl.appendChild(over ? cardFace(c, 40, 58) : (i === 0 ? cardFace(c, 40, 58) : cardBack(40, 58))));
        mine.forEach(c => ml.appendChild(cardFace(c, 44, 64)));
        btns.innerHTML = '';
        if (!over) {
          const d = el('button', 'btn', 'اسحب كارت');
          const s = el('button', 'btn ghost', 'اقف');
          d.addEventListener('click', draw);
          s.addEventListener('click', stand);
          btns.appendChild(d); btns.appendChild(s);
          status.innerHTML = 'مجموعك: <b>' + total(mine) + '</b> · الكمبيوتر: <b>' + total([dealer[0]]) + ' + ؟</b> · نتيجتك: <b>' + wins + ' - ' + losses + '</b>';
        }
      }
      function draw() {
        if (over) return;
        mine.push(deck.pop());
        host.sound.tap();
        const t = total(mine);
        if (t > 7.5) return finish(true);
        render();
        if (mine.length >= 6) stand();
      }
      function stand() {
        if (over) return;
        while (total(dealer) < 6 && dealer.length < 7) dealer.push(deck.pop());
        const dt = total(dealer);
        const mt = total(mine);
        if (dt > 7.5) return finish(false);
        if (mt > dt) return finish(false);
        if (mt === dt) return tie();
        return finish(true);
      }
      function tie() {
        over = true; render(); host.sound.move();
        status.innerHTML = 'تعادل — المجموع <b>' + total(mine) + '</b> للطرفين · ' + wins + ' - ' + losses;
        addAgain();
      }
      function finish(lose) {
        over = true;
        if (lose) { losses++; host.sound.lose(); } else { wins++; host.sound.win(); }
        render();
        status.innerHTML = (lose ? 'خسرت الجولة 😅' : 'كسبت الجولة 🎉') + ' — مجموعك <b>' + total(mine) + '</b> والكمبيوتر <b>' + total(dealer) + '</b> · ' + wins + ' - ' + losses;
        addAgain();
      }
      function addAgain() {
        const b = el('button', 'btn', 'جولة جديدة');
        b.addEventListener('click', () => { reset(); });
        btns.appendChild(b);
      }
      wins = 0; losses = 0;
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. طرنيب (حكم) ============ */
  A.register({
    id: 'tarneeb', name: 'طرنيب (حكم)', em: '♠️', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: '٨ لعبـات — اكسب الأكتر والطرنيب بيقلب الطاولة', keywords: 'طرنيب حكم كوتشينة trick',
    start(host) {
      const TR = ['A','K','Q','J','10','9','8','7'];
      let deck, mine, ai, trump, turn, table, tricks, over, leader;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const tbl = el('div', 'row');
      const hand = el('div', 'row');
      const status = el('div', 'pill', '');
      wrap.appendChild(top); wrap.appendChild(tbl); wrap.appendChild(hand); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function reset() {
        deck = [];
        SUITS.forEach(s => TR.forEach((r, i) => deck.push({ s, r, v: 8 - i })));
        deck = host.shuffle(deck);
        mine = deck.splice(0, 8); ai = deck.splice(0, 8);
        trump = SUITS[host.rnd(4)];
        turn = 'me'; leader = 'me'; table = {}; tricks = { me: 0, ai: 0 }; over = false;
        render();
      }
      function paint() {
        top.innerHTML = '<span class="pill">الطرنيب: <b style="color:' + (RED(trump) ? '#ff8080' : '#fff') + '">' + trump + '</b></span>' +
          '<span class="pill">لعبـاتك: <b>' + tricks.me + '</b> · الكمبيوتر: <b>' + tricks.ai + '</b></span>';
        tbl.innerHTML = '';
        if (table.me) tbl.appendChild(cardFace(table.me, 46, 66));
        if (table.ai) tbl.appendChild(cardFace(table.ai, 46, 66));
        if (!table.me && !table.ai) tbl.appendChild(el('div', 'pill', 'ابدأ بالكارت'));
        hand.innerHTML = '';
        mine.forEach((c, i) => {
          const e = cardFace(c, 42, 60);
          e.style.cursor = 'pointer';
          if (over || turn !== 'me') e.style.opacity = '.6';
          e.addEventListener('click', () => playMe(i));
          hand.appendChild(e);
        });
        status.innerHTML = over ? '' : (turn === 'me' ? 'دورك' : 'الكمبيوتر بيلعب…');
      }
      function render() { paint(); }
      function followOk(card) {
        if (!table.me && !table.ai) return true;
        const led = table.me ? table.me.s : table.ai.s;
        if (card.s === led) return true;
        const hasLed = mine.some(c => c.s === led);
        return !hasLed;
      }
      function playMe(i) {
        if (over || turn !== 'me') return;
        const c = mine[i];
        if (!followOk(c)) { host.toast('لازم تلعب من نفس النوع ' + (table.me ? table.me.s : table.ai.s)); return; }
        mine.splice(i, 1);
        table.me = c; host.sound.tap();
        if (table.ai) return judge();
        turn = 'ai'; paint(); setTimeout(aiPlay, 480);
      }
      function aiPlay() {
        if (over) return;
        const led = table.me ? table.me.s : null;
        let pick = -1;
        if (led) {
          const idx = ai.map((c, i) => c.s === led ? i : -1).filter(i => i >= 0);
          if (idx.length) {
            // لو الكارت اللي على الطاولة طلع كسبان، جرّب تكسبه
            pick = idx[0];
          } else {
            const tr = ai.map((c, i) => c.s === trump ? i : -1).filter(i => i >= 0);
            pick = tr.length ? tr[0] : 0;
          }
        } else pick = 0;
        const c = ai.splice(pick, 1)[0];
        table.ai = c; host.sound.move();
        judge();
      }
      function judge() {
        if (!table.me || !table.ai) { paint(); return; }
        const led = leader === 'me' ? table.me.s : table.ai.s;
        const meWins = (function () {
          if (table.me.s === table.ai.s) return table.me.v > table.ai.v;
          if (table.ai.s === trump) return false;
          if (table.me.s === trump) return true;
          return table.me.s === led;
        })();
        if (meWins) tricks.me++; else tricks.ai++;
        paint();
        table = {};
        leader = meWins ? 'me' : 'ai';
        turn = leader;
        if (tricks.me + tricks.ai >= 8) return finish();
        paint();
        if (turn === 'ai') setTimeout(aiPlay, 500);
      }
      function finish() {
        over = true;
        host.sound.win();
        const won = tricks.me > tricks.ai;
        status.innerHTML = (won ? 'كسبت ' : tricks.me === tricks.ai ? 'تعادل ' : 'خسرت ') + '<b>' + tricks.me + ' - ' + tricks.ai + '</b>';
        const b = el('button', 'btn', 'لعبة جديدة');
        b.addEventListener('click', reset);
        wrap.appendChild(b);
        if (!won) host.sound.lose();
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. حرب الكروت ============ */
  A.register({
    id: 'war', name: 'حرب الكروت', em: '🎴', tag: 'ضد الكمبيوتر', cats: ['friends'],
    desc: 'كل واحد يقلب كارت — الأعلى ياخد الاتنين', keywords: 'war cards كوتشينة',
    start(host) {
      let deck, mine, ai, over, rounds;
      const wrap = el('div', 'wrap');
      const row = el('div', 'row');
      const status = el('div', 'pill', '');
      const btn = el('button', 'btn', 'اقلب كارت');
      wrap.appendChild(row); wrap.appendChild(btn); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function reset() {
        deck = host.shuffle(makeDeck());
        mine = deck.splice(0, 26); ai = deck.splice(0, 26);
        over = false; rounds = 0;
        paint(null, null);
      }
      function paint(a, b) {
        row.innerHTML = '';
        if (a) row.appendChild(cardFace(a, 54, 78));
        else row.appendChild(cardBack(54, 78));
        row.appendChild(el('div', 'pill', 'ضد'));
        if (b) row.appendChild(cardFace(b, 54, 78));
        else row.appendChild(cardBack(54, 78));
        status.innerHTML = 'كروتك: <b>' + mine.length + '</b> · الكمبيوتر: <b>' + ai.length + '</b>';
      }
      btn.addEventListener('click', () => {
        if (over) { reset(); btn.textContent = 'اقلب كارت'; return; }
        const a = mine.pop(), b = ai.pop();
        rounds++;
        host.sound.tap();
        if (a.v > b.v) { mine.unshift(a, b); host.sound.ok(); }
        else if (b.v > a.v) { ai.unshift(a, b); host.sound.bad(); }
        else { mine.unshift(a); ai.unshift(b); host.toast('تعادل — الكروت رجعت'); }
        paint(a, b);
        if (!mine.length || !ai.length) {
          over = true;
          const won = !ai.length;
          status.innerHTML = (won ? 'كسبت الحرب! 🎉' : 'الكمبيوتر كسب 😅') + ' بعد <b>' + rounds + '</b> جولة';
          btn.textContent = 'لعبة جديدة';
          won ? host.sound.win() : host.sound.lose();
        }
      });
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 4. كونكان لايت (رامي) ============ */
  A.register({
    id: 'rummy', name: 'كونكان لايت', em: '🀄', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: 'لمّ مجموعات متشابهة أو سلاسل وخلص كروتك', keywords: 'rummy كونكان كوتشينة',
    start(host) {
      let deck, discard, mine, ai, myMelds, aiMelds, phase, over, sel;
      const wrap = el('div', 'wrap');
      const info = el('div', 'row');
      const meldsEl = el('div', 'row');
      const handEl = el('div', 'row');
      const btns = el('div', 'btnRow');
      const status = el('div', 'pill', '');
      wrap.appendChild(info); wrap.appendChild(meldsEl); wrap.appendChild(handEl); wrap.appendChild(btns); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function reset() {
        deck = host.shuffle(makeDeck());
        mine = deck.splice(0, 7); ai = deck.splice(0, 7);
        discard = [deck.pop()];
        myMelds = []; aiMelds = []; sel = []; phase = 'draw'; over = false;
        paint();
      }
      function sortHand(h) { h.sort((a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || b.v - a.v); }
      function paint() {
        info.innerHTML = '<span class="pill">السحب: <b>' + deck.length + '</b></span><span class="pill">كروت الكمبيوتر: <b>' + ai.length + '</b></span>';
        meldsEl.innerHTML = '';
        myMelds.forEach(m => {
          const box = el('div', 'row');
          box.style.gap = '2px';
          m.forEach(c => { const e = cardFace(c, 26, 38); box.appendChild(e); });
          meldsEl.appendChild(box);
        });
        handEl.innerHTML = '';
        sortHand(mine);
        mine.forEach((c, i) => {
          const e = cardFace(c, 38, 54);
          e.style.cursor = 'pointer';
          if (sel.indexOf(i) >= 0) e.style.outline = '2px solid #00d2ff';
          e.addEventListener('click', () => {
            const k = sel.indexOf(i);
            if (k >= 0) sel.splice(k, 1); else sel.push(i);
            host.sound.tap(); paint();
          });
          handEl.appendChild(e);
        });
        btns.innerHTML = '';
        if (discard.length) {
          const d = cardFace(discard[discard.length - 1], 34, 48);
          btns.appendChild(d);
        }
        if (over) {
          const b = el('button', 'btn', 'لعبة جديدة'); b.addEventListener('click', reset); btns.appendChild(b);
          return;
        }
        if (phase === 'draw') {
          const a = el('button', 'btn', 'اسحب من السحب');
          a.addEventListener('click', () => { mine.push(deck.pop()); phase = 'act'; sel = []; host.sound.tap(); paint(); });
          const b = el('button', 'btn ghost', 'خد من المرمى');
          b.addEventListener('click', () => { if (discard.length) { mine.push(discard.pop()); phase = 'act'; sel = []; host.sound.tap(); paint(); } });
          btns.appendChild(a); btns.appendChild(b);
        } else {
          const m = el('button', 'btn ghost', 'نزّل المجموعة');
          m.addEventListener('click', meld);
          const d = el('button', 'btn', 'ارمِ الكارت');
          d.addEventListener('click', throwCard);
          btns.appendChild(m); btns.appendChild(d);
        }
        status.innerHTML = phase === 'draw' ? 'اسحب كارت الأول' : 'اختار كروت وانزّل مجموعة، أو ارمي كارت';
      }
      function validMeld(cards) {
        if (cards.length < 3) return false;
        if (cards.every(c => c.r === cards[0].r)) return true;
        if (cards.every(c => c.s === cards[0].s)) {
          const vs = cards.map(c => c.v).sort((a, b) => a - b);
          for (let i = 1; i < vs.length; i++) if (vs[i] !== vs[i - 1] + 1) return false;
          return true;
        }
        return false;
      }
      function meld() {
        const cards = sel.map(i => mine[i]);
        if (!validMeld(cards)) { host.toast('لازم ٣ كروت: نفس الرقم أو سلسلة من نفس النوع'); host.sound.bad(); return; }
        myMelds.push(cards);
        mine = mine.filter((c, i) => sel.indexOf(i) < 0);
        sel = []; host.sound.ok();
        paint();
        if (!mine.length) return win();
      }
      function throwCard() {
        if (sel.length !== 1) { host.toast('اختار كارت واحد ترميه'); return; }
        discard.push(mine[sel[0]]);
        mine.splice(sel[0], 1);
        sel = [];
        host.sound.tap();
        paint();
        if (!mine.length) return win();
        phase = 'draw';
        setTimeout(aiTurn, 620);
      }
      function win() {
        over = true; host.sound.win();
        status.innerHTML = 'خلصت كروتك — كسبت! 🎉';
        paint();
      }
      function aiTurn() {
        if (over) return;
        ai.push(deck.pop());
        // يحاول ينزّل أي مجموعة
        let melded = false;
        for (let r = 0; r < RANKS.length; r++) {
          const same = ai.filter(c => c.r === RANKS[r]);
          if (same.length >= 3) { aiMelds.push(same.slice(0, 3)); ai = ai.filter(c => same.slice(0, 3).indexOf(c) < 0); melded = true; break; }
        }
        if (!melded) {
          for (const s of SUITS) {
            const ofS = ai.filter(c => c.s === s).sort((a, b) => a.v - b.v);
            for (let i = 0; i + 2 < ofS.length; i++) {
              if (ofS[i].v + 1 === ofS[i + 1].v && ofS[i + 1].v + 1 === ofS[i + 2].v) {
                const trio = [ofS[i], ofS[i + 1], ofS[i + 2]];
                aiMelds.push(trio);
                ai = ai.filter(c => trio.indexOf(c) < 0);
                melded = true; break;
              }
            }
            if (melded) break;
          }
        }
        if (!ai.length) {
          over = true; host.sound.lose();
          status.innerHTML = 'الكمبيوتر خلص كروته — خسرت 😅';
          return paint();
        }
        // يرمي أعلى كارت مش داخل مجموعة
        ai.sort((a, b) => b.v - a.v);
        discard.push(ai.shift());
        host.sound.move();
        paint();
      }
      reset();
      return { destroy() {} };
    }
  });
})();
