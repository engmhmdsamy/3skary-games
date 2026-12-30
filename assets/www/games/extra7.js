/* إضافات ٧: إكس أو ٥×٥ · خمّن الكود · ذاكرة الحروف · حساب مختلط · أوقف المؤقت · معلومات عامة ٢ */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. إكس أو ٥×٥ ============ */
  A.register({
    id: 'tictactoe5', name: 'إكس أو ٥×٥', em: '✖️', tag: 'ضد الكمبيوتر', cats: ['friends', 'brain'],
    desc: '٤ في صف على شبكة ٥×٥', keywords: 'tic tac toe 5',
    start(host) {
      const N = 5;
      let bd, over, turn, winnerLine;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
      board.style.gap = '4px';
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      const cells = [];
      function reset() {
        bd = Array(N * N).fill(0); over = false; turn = 1; winnerLine = null;
        board.innerHTML = ''; cells.length = 0;
        for (let i = 0; i < N * N; i++) {
          const d = el('div', 'cell');
          d.style.padding = '10px 0'; d.style.fontSize = '5vmin'; d.style.borderRadius = '10px';
          d.addEventListener('click', () => play(i));
          cells.push(d); board.appendChild(d);
        }
        const r = host.root.getBoundingClientRect();
        const s = Math.max(160, Math.min(r.width - 16, r.height - 100));
        board.style.width = s + 'px'; board.style.height = s + 'px';
        paint();
      }
      function winAt(i, p) {
        const r = Math.floor(i / N), c = i % N;
        for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
          const line = [i];
          for (const s of [1, -1]) {
            let rr = r + dr * s, cc = c + dc * s;
            while (rr >= 0 && rr < N && cc >= 0 && cc < N && bd[rr * N + cc] === p) { line.push(rr * N + cc); rr += dr * s; cc += dc * s; }
          }
          if (line.length >= 4) return line;
        }
        return null;
      }
      function play(i) {
        if (over || bd[i] || turn !== 1) return;
        bd[i] = 1; host.sound.tap();
        const w = winAt(i, 1);
        paint();
        if (w) return end(1, w);
        if (bd.every(v => v)) return end(0);
        turn = 2; paint();
        setTimeout(ai, 320);
      }
      function ai() {
        if (over) return;
        const free = [];
        for (let i = 0; i < N * N; i++) if (!bd[i]) free.push(i);
        if (!free.length) return;
        let best = free[0], bs = -1;
        free.forEach(i => {
          bd[i] = 2; const w2 = winAt(i, 2) ? 100 : 0; bd[i] = 0;
          bd[i] = 1; const w1 = winAt(i, 1) ? 90 : 0; bd[i] = 0;
          const mid = 10 - Math.abs(Math.floor(i / N) - 2) - Math.abs((i % N) - 2);
          const s = w2 + w1 + mid + Math.random();
          if (s > bs) { bs = s; best = i; }
        });
        bd[best] = 2; host.sound.move();
        const w = winAt(best, 2);
        paint();
        if (w) return end(2, w);
        if (bd.every(v => v)) return end(0);
        turn = 1; paint();
      }
      function end(who, line) {
        over = true;
        if (line) winnerLine = line;
        status.innerHTML = who === 1 ? 'كسبت! 🎉' : who === 2 ? 'الكمبيوتر كسب 😅' : 'تعادل 🤝';
        who === 1 ? host.sound.win() : host.sound.lose();
        paint();
      }
      function paint() {
        for (let i = 0; i < N * N; i++) {
          const v = bd[i];
          cells[i].textContent = v === 1 ? '✕' : v === 2 ? '◯' : '';
          cells[i].style.color = v === 1 ? '#00d2ff' : '#ffb4a2';
          cells[i].style.background = (winnerLine && winnerLine.indexOf(i) >= 0) ? 'rgba(34,197,94,.35)' : '#18213f';
        }
        if (!over) status.textContent = turn === 1 ? 'دورك ✕' : 'الكمبيوتر بيلعب…';
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. خمّن الكود ============ */
  A.register({
    id: 'colorcode', name: 'خمّن الكود', em: '🎨', tag: 'ذكاء', cats: ['brain'],
    desc: '٤ ألوان مستخبية — خمّنها في ١٠ محاولات', keywords: 'mastermind code',
    start(host) {
      const COL = ['#e5484d', '#3d7bff', '#30a46c', '#f5c518', '#a855f7', '#ff9f68'];
      let secret, guess, tries, over;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const rows = el('div', 'wrap');
      rows.style.justifyContent = 'flex-start';
      const palette = el('div', 'row');
      const btns = el('div', 'btnRow');
      wrap.appendChild(top); wrap.appendChild(rows); wrap.appendChild(palette); wrap.appendChild(btns);
      host.root.appendChild(wrap);
      function reset() {
        secret = [0, 0, 0, 0].map(() => host.rnd(COL.length));
        guess = []; tries = 0; over = false;
        paint();
      }
      function paint() {
        top.innerHTML = '<span class="pill">محاولات: <b>' + tries + '/10</b></span>';
        rows.innerHTML = '';
        palette.innerHTML = '';
        COL.forEach((c, i) => {
          const b = el('button', 'btn ghost');
          b.style.background = c; b.style.width = '42px'; b.style.height = '42px'; b.style.padding = '0';
          b.addEventListener('click', () => { if (guess.length < 4) { guess.push(i); host.sound.tap(); drawGuess(); } });
          palette.appendChild(b);
        });
        const del = el('button', 'btn ghost', '⌫');
        del.addEventListener('click', () => { guess.pop(); drawGuess(); });
        palette.appendChild(del);
        btns.innerHTML = '';
        const ok = el('button', 'btn', 'جرّب');
        ok.addEventListener('click', submit);
        btns.appendChild(ok);
        drawGuess();
      }
      function drawGuess() {
        rows.innerHTML = '';
        const row = el('div', 'row');
        for (let i = 0; i < 4; i++) {
          const d = el('div');
          d.style.width = '34px'; d.style.height = '34px'; d.style.borderRadius = '8px';
          d.style.background = guess[i] != null ? COL[guess[i]] : '#18213f';
          d.style.border = '1px solid rgba(255,255,255,.2)';
          row.appendChild(d);
        }
        rows.appendChild(row);
      }
      function submit() {
        if (over) return;
        if (guess.length !== 4) { host.toast('اختار ٤ ألوان'); return; }
        tries++;
        let exact = 0, near = 0;
        const sLeft = [], gLeft = [];
        for (let i = 0; i < 4; i++) {
          if (guess[i] === secret[i]) exact++;
          else { sLeft.push(secret[i]); gLeft.push(guess[i]); }
        }
        gLeft.forEach(g => {
          const k = sLeft.indexOf(g);
          if (k >= 0) { near++; sLeft.splice(k, 1); }
        });
        const res = el('div', 'pill', 'محاولة ' + tries + ': ✅' + exact + ' · 🔶' + near);
        rows.appendChild(res);
        if (exact === 4) {
          over = true; host.sound.win();
          top.innerHTML = '<span class="pill">كسبت في <b>' + tries + '</b> محاولة 🎉</span>';
          const b = el('button', 'btn', 'لعبة جديدة'); b.addEventListener('click', reset); btns.appendChild(b);
          return;
        }
        if (tries >= 10) {
          over = true; host.sound.lose();
          top.innerHTML = '<span class="pill">خلصت المحاولات — الكود كان: ' + secret.map(i => '<span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:' + COL[i] + '"></span>').join(' ') + '</span>';
          const b = el('button', 'btn', 'لعبة جديدة'); b.addEventListener('click', reset); btns.appendChild(b);
          return;
        }
        guess = [];
        host.sound.move();
        drawGuess();
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. ذاكرة الحروف ============ */
  A.register({
    id: 'memoryletters', name: 'ذاكرة الحروف', em: '🔤', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'لاقي الحروف المتشابهة — نسخة أسهل من لعبة الذاكرة', keywords: 'memory letters حروف',
    start(host) {
      const L = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
      let deck, open, found, moves, lock;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const status = el('div', 'pill', '');
      wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function reset() {
        const picked = host.shuffle(L.slice()).slice(0, 6);
        deck = host.shuffle(picked.concat(picked));
        open = []; found = 0; moves = 0; lock = false;
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(4,1fr)';
        board.style.gap = '8px';
        const r = host.root.getBoundingClientRect();
        const s = Math.max(150, Math.min(r.width - 16, r.height - 90));
        board.style.width = s + 'px'; board.style.height = s + 'px';
        deck.forEach((ch, i) => {
          const d = el('div', 'cell');
          d.style.fontSize = '6vmin'; d.style.borderRadius = '12px';
          d.addEventListener('click', () => flip(i, d));
          board.appendChild(d);
        });
        paint();
      }
      function paint() { status.innerHTML = 'محاولات: <b>' + moves + '</b> · اتكشف: <b>' + found + '/6</b>'; }
      function flip(i, d) {
        if (lock || d.dataset.done || d.dataset.up) return;
        d.dataset.up = '1'; d.textContent = deck[i]; d.style.background = '#22305c';
        host.sound.tap();
        open.push({ i, d });
        if (open.length === 2) {
          moves++; paint();
          const [a, b] = open;
          if (deck[a.i] === deck[b.i]) {
            a.d.dataset.done = '1'; b.d.dataset.done = '1';
            a.d.style.background = 'rgba(34,197,94,.3)'; b.d.style.background = 'rgba(34,197,94,.3)';
            found++; open = []; host.sound.ok(); paint();
            if (found === 6) { host.sound.win(); status.innerHTML = 'خلصتها في <b>' + moves + '</b> محاولة 🎉'; }
          } else {
            lock = true;
            setTimeout(() => {
              a.d.textContent = ''; b.d.textContent = '';
              a.d.style.background = ''; b.d.style.background = '';
              delete a.d.dataset.up; delete b.d.dataset.up;
              open = []; lock = false;
            }, 600);
            host.sound.bad();
          }
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 4. حساب مختلط ============ */
  A.register({
    id: 'mathmix', name: 'حساب مختلط', em: '🧮', tag: 'سرعة', cats: ['brain', 'arcade'],
    desc: 'جمع وطرح وضرب وقسمة — ٦٠ ثانية', keywords: 'math mixed حساب',
    start(host) {
      let q, ans, score, left, over, timer;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const qEl = el('div', 'big', '');
      qEl.style.fontSize = '10vmin';
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function newQ() {
        const op = ['+', '−', '×', '÷'][host.rnd(4)];
        let a, b, r;
        if (op === '+') { a = 10 + host.rnd(80); b = 5 + host.rnd(40); r = a + b; }
        else if (op === '−') { a = 30 + host.rnd(70); b = 5 + host.rnd(a - 6); r = a - b; }
        else if (op === '×') { a = 2 + host.rnd(11); b = 2 + host.rnd(11); r = a * b; }
        else { b = 2 + host.rnd(9); r = 2 + host.rnd(11); a = b * r; }
        q = a + ' ' + op + ' ' + b; ans = r;
        qEl.textContent = q;
        const opts = [r];
        while (opts.length < 4) {
          const v = r + (host.rnd(11) - 5);
          if (v >= 0 && opts.indexOf(v) < 0) opts.push(v);
        }
        choices.innerHTML = '';
        host.shuffle(opts).forEach(v => {
          const b2 = el('button', 'btn ghost', String(v));
          b2.style.fontSize = '5vmin'; b2.style.padding = '14px';
          b2.addEventListener('click', () => {
            if (over) return;
            if (v === ans) { score++; host.sound.ok(); b2.style.background = 'rgba(34,197,94,.4)'; newQ(); }
            else { host.sound.bad(); b2.style.background = 'rgba(239,68,68,.4)'; }
            paint();
          });
          choices.appendChild(b2);
        });
      }
      function paint() { top.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span><span class="pill">وقت: <b>' + left + '</b></span>'; }
      function start() {
        score = 0; left = 60; over = false;
        paint(); newQ();
        clearInterval(timer);
        timer = setInterval(() => {
          left--; paint();
          if (left <= 0) {
            clearInterval(timer); over = true; host.setBest(score);
            qEl.textContent = 'خلص الوقت!';
            choices.innerHTML = '';
            const d = el('div', 'muted', 'جبت <b>' + score + '</b> · أحسن: <b>' + host.getBest() + '</b>');
            choices.appendChild(d);
            const b = el('button', 'btn', 'العب تاني'); b.addEventListener('click', start); choices.appendChild(b);
            host.sound.lose();
          }
        }, 1000);
      }
      start();
      return { destroy() { clearInterval(timer); } };
    }
  });

  /* ============ 5. أوقف المؤقت ============ */
  A.register({
    id: 'stopwatch', name: 'أوقف المؤقت', em: '⏱️', tag: 'ذكاء', cats: ['brain', 'arcade'],
    desc: 'دوس لما المؤقت يوصل ١٠.٠ ثانية بالظبط', keywords: 'stopwatch timing',
    start(host) {
      let running, t0, stopped, best, tries, sumErr;
      const wrap = el('div', 'wrap');
      const show = el('div', 'big', '');
      show.style.fontSize = '13vmin'; show.style.direction = 'ltr';
      const msg = el('div', 'pill', '');
      const btn = el('button', 'btn', 'ابدأ');
      wrap.appendChild(show); wrap.appendChild(msg); wrap.appendChild(btn);
      host.root.appendChild(wrap);
      function fmt(ms) { return (ms / 1000).toFixed(2) + 'ث'; }
      function reset() {
        running = false; stopped = false; t0 = 0; tries = 0; sumErr = 0;
        best = host.store.get('best', 0);
        show.textContent = '0.00';
        msg.innerHTML = best ? 'أحسن محاولة: <b>' + best.toFixed(2) + '</b> ث' : 'جرّب توصل لـ١٠.٠٠ بالظبط';
        btn.textContent = 'ابدأ';
      }
      btn.addEventListener('click', () => {
        if (!running && !stopped) {
          running = true; t0 = performance.now();
          btn.textContent = 'أوقف!';
          return;
        }
        if (running) {
          const el2 = (performance.now() - t0) / 1000;
          running = false; stopped = true;
          const err = Math.abs(el2 - 10);
          tries++;
          show.textContent = el2.toFixed(2);
          if (!best || err < best) { best = err; host.store.set('best', err); }
          msg.innerHTML = 'فرق <b>' + err.toFixed(2) + '</b> ثانية · أحسن فرق: <b>' + best.toFixed(2) + '</b> · محاولات: <b>' + tries + '</b>';
          if (err < 0.1) { host.sound.win(); msg.innerHTML = 'قريب جدًا! 🎯 ' + msg.innerHTML; }
          else host.sound.move();
          btn.textContent = 'تاني';
          return;
        }
        reset();
      });
      host.loop(() => {
        if (running) show.textContent = ((performance.now() - t0) / 1000).toFixed(2);
      });
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 6. معلومات عامة ٢ ============ */
  A.register({
    id: 'general2', name: 'معلومات عامة ٢', em: '🧠', tag: 'ذكاء', cats: ['brain'],
    desc: '١٠ أسئلة متنوعة جديدة', keywords: 'trivia general معلومات',
    start(host) {
      const QS = [
        ['كم عدد أيام شهر فبراير في السنة الكبيسة؟', '29', ['28', '30', '31']],
        ['إيه أكبر قارة في العالم؟', 'آسيا', ['أفريقيا', 'أوروبا', 'أمريكا الشمالية']],
        ['مين رسم الموناليزا؟', 'ليوناردو دافنشي', ['بيكاسو', 'فان جوخ', 'مايكل أنجلو']],
        ['كم عدد لاعبي فريق كرة السلة في الملعب؟', '5', ['6', '7', '11']],
        ['أطول جبل في العالم؟', 'إيفرست', ['كليمنجارو', 'مونت بلانك', 'الألب']],
        ['العملة المستخدمة في اليابان؟', 'الين', ['اليوان', 'الوون', 'الدولار']],
        ['كم عدد قلوب الأخطبوط؟', '3', ['1', '2', '4']],
        ['الحيوان اللي بيغير لونه؟', 'الحرباء', ['الأرنب', 'القط', 'الحصان']],
        ['أصغر دولة في العالم؟', 'الفاتيكان', ['مالطا', 'موناكو', 'البحرين']],
        ['كم عدد الحروف في كلمة «مستشفى»؟', '6', ['7', '5', '8']],
        ['إيه أسرع وسيلة انتقال؟', 'الطيارة', ['القطار', 'العربية', 'المركب']],
        ['في أي فصل بيتساقط الثلج في مصر؟', 'مفيش', ['الشتا', 'الصيف', 'الربيع']]
      ];
      let score, i, list;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const qEl = el('div', 'big', '');
      qEl.style.fontSize = '20px'; qEl.style.lineHeight = '1.8'; qEl.style.textAlign = 'center';
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(1,1fr)';
      wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function start() {
        list = host.shuffle(QS.slice()).slice(0, 10);
        score = 0; i = 0; next();
      }
      function next() {
        if (i >= list.length) {
          top.innerHTML = '';
          qEl.textContent = 'خلصت! جبت ' + score + ' من ' + list.length;
          choices.innerHTML = '';
          const b = el('button', 'btn', 'العب تاني'); b.addEventListener('click', start); choices.appendChild(b);
          return;
        }
        const q = list[i];
        top.innerHTML = '<span class="pill">سؤال <b>' + (i + 1) + '/' + list.length + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
        qEl.textContent = q[0];
        choices.innerHTML = '';
        host.shuffle(q[2].concat([q[1]])).forEach(o => {
          const b = el('button', 'btn ghost', o);
          b.style.padding = '13px'; b.style.fontSize = '16px';
          b.addEventListener('click', () => {
            if (o === q[1]) { score++; host.sound.ok(); b.style.background = 'rgba(34,197,94,.4)'; }
            else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
            i++; setTimeout(next, 320);
          });
          choices.appendChild(b);
        });
      }
      start();
      return { destroy() {} };
    }
  });
})();
