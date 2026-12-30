/* ألعاب الذكاء والسرعة: رياضيات · تسلسل · المختلف · جدول التركيز · ذاكرة الألوان · تحدي المعلومات · ردة الفعل · تحدي الأصابع · خمّن الرقم */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. الرياضيات السريعة ============ */
  A.register({
    id: 'mathspeed', name: 'رياضيات سريعة', em: '➗', tag: 'فردية', cats: ['brain', 'arcade'],
    desc: 'حلّ أكبر عدد مسائل في ٦٠ ثانية', keywords: 'math speed رياضيات',
    start(host) {
      let q, ans, score, timeLeft, over, timerId;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const question = el('div', 'big', '');
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(question); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function newQ() {
        const ops = ['+', '-', '×'];
        const op = ops[host.rnd(3)];
        let a, b, r;
        if (op === '+') { a = 5 + host.rnd(60); b = 5 + host.rnd(50); r = a + b; }
        else if (op === '-') { a = 20 + host.rnd(70); b = 5 + host.rnd(a - 5); r = a - b; }
        else { a = 2 + host.rnd(11); b = 2 + host.rnd(11); r = a * b; }
        q = a + ' ' + op + ' ' + b;
        ans = r;
        const opts = [r];
        while (opts.length < 4) {
          const d = r + (host.rnd(21) - 10);
          if (d !== r && d >= 0 && opts.indexOf(d) < 0) opts.push(d);
        }
        choices.innerHTML = '';
        host.shuffle(opts).forEach(v => {
          const b2 = el('button', 'btn ghost', String(v));
          b2.style.fontSize = '5vmin'; b2.style.padding = '14px';
          b2.addEventListener('click', () => pick(v, b2));
          choices.appendChild(b2);
        });
        question.textContent = q;
      }
      function pick(v, btn) {
        if (over) return;
        if (v === ans) { score++; host.sound.ok(); btn.style.background = 'rgba(34,197,94,.4)'; newQ(); }
        else { host.sound.bad(); btn.style.background = 'rgba(239,68,68,.4)'; }
        paintTop();
      }
      function paintTop() {
        top.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span><span class="pill">وقت: <b>' + timeLeft + '</b></span>';
      }
      function start() {
        score = 0; timeLeft = 60; over = false;
        paintTop(); newQ();
        clearInterval(timerId);
        timerId = setInterval(() => {
          timeLeft--; paintTop();
          if (timeLeft <= 0) {
            clearInterval(timerId); over = true;
            host.setBest(score);
            question.textContent = 'خلص الوقت!';
            choices.innerHTML = '';
            const res = el('div', 'muted', 'جبت <b>' + score + '</b> إجابة صح · أحسن نتيجة: <b>' + host.getBest() + '</b>');
            choices.appendChild(res);
            const again = el('button', 'btn', 'العب تاني');
            again.addEventListener('click', start);
            choices.appendChild(again);
            host.sound.lose();
          }
        }, 1000);
      }
      host.on(window, 'beforeunload', () => clearInterval(timerId));
      start();
      return { destroy() { clearInterval(timerId); } };
    }
  });

  /* ============ 2. أكمل التسلسل ============ */
  A.register({
    id: 'sequence', name: 'أكمل التسلسل', em: '🔗', tag: 'ذكاء', cats: ['brain'],
    desc: 'اعرف الرقم اللي جاي في السلسلة', keywords: 'sequence logic',
    start(host) {
      let seq, ans, score, round, over;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const show = el('div', 'big', '');
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(show); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function make() {
        const kind = host.rnd(5);
        let arr = [], a, d;
        if (kind === 0) { a = 1 + host.rnd(9); d = 2 + host.rnd(7); for (let i = 0; i < 5; i++) arr.push(a + d * i); }
        else if (kind === 1) { a = 1 + host.rnd(4); d = 2 + host.rnd(2); for (let i = 0; i < 5; i++) arr.push(a * Math.pow(d, i)); }
        else if (kind === 2) { a = 1 + host.rnd(5); for (let i = 0; i < 5; i++) arr.push(Math.pow(a + i, 2)); }
        else if (kind === 3) { let x = 1 + host.rnd(3), y = 1 + host.rnd(4); arr = [x, y]; for (let i = 2; i < 5; i++) arr.push(arr[i - 1] + arr[i - 2]); }
        else { a = 5 + host.rnd(20); d = 2 + host.rnd(5); for (let i = 0; i < 5; i++) arr.push(a + d * i + (i % 2 ? -3 : 3)); }
        ans = arr[4];
        seq = arr.slice(0, 4);
        const opts = [ans];
        while (opts.length < 4) {
          const v = ans + (host.rnd(2) ? 1 : -1) * (1 + host.rnd(9));
          if (v > 0 && opts.indexOf(v) < 0) opts.push(v);
        }
        choices.innerHTML = '';
        host.shuffle(opts).forEach(v => {
          const b = el('button', 'btn ghost', String(v));
          b.style.fontSize = '5vmin'; b.style.padding = '14px';
          b.addEventListener('click', () => pick(v, b));
          choices.appendChild(b);
        });
        show.textContent = seq.join('  ,  ') + '  ,  ?';
        top.innerHTML = '<span class="pill">سؤال <b>' + round + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
      }
      function pick(v, btn) {
        if (v === ans) { score++; host.sound.ok(); btn.style.background = 'rgba(34,197,94,.4)'; round++; setTimeout(make, 300); }
        else { host.sound.bad(); btn.style.background = 'rgba(239,68,68,.4)'; }
        top.innerHTML = '<span class="pill">سؤال <b>' + round + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
      }
      score = 0; round = 1; make();
      return { destroy() {} };
    }
  });

  /* ============ 3. المختلف ============ */
  A.register({
    id: 'oddone', name: 'المختلف', em: '🧐', tag: 'ذكاء', cats: ['brain'],
    desc: 'لاقي الحاجة اللي مش زي الباقي', keywords: 'odd one out',
    start(host) {
      const GROUPS = [
        ['🍎','🍌','🍇','🍉','🍓','🍒','🍍','🥝','🍑','🥭'],
        ['🐱','🐶','🦊','🐼','🐨','🦁','🐯','🐮','🐷','🐸'],
        ['🚗','🚕','🚌','🚓','🚑','🚒','🚚','🏎️','🚜','🛻'],
        ['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🥎','🏓','🏸'],
        ['✈️','🚀','🚁','🛸','🛰️','🚂','🚢','🚤','🛶','🛵'],
        ['🌹','🌻','🌷','🌸','🌼','🌺','🍀','🌵','🌴','🌲'],
        ['📱','💻','⌨️','🖥️','🖨️','📷','🎧','🕹️','📺','📻']
      ];
      let score, round;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const grid = el('div', 'board');
      grid.style.gridTemplateColumns = 'repeat(2,1fr)';
      grid.style.gap = '12px';
      wrap.appendChild(top); wrap.appendChild(grid);
      host.root.appendChild(wrap);
      function make() {
        const a = host.rnd(GROUPS.length);
        let b = host.rnd(GROUPS.length);
        while (b === a) b = host.rnd(GROUPS.length);
        const same = host.shuffle(GROUPS[a].slice()).slice(0, 3);
        const odd = GROUPS[b][host.rnd(GROUPS[b].length)];
        const items = host.shuffle(same.concat([odd]));
        grid.innerHTML = '';
        items.forEach(it => {
          const c = el('div', 'cell', it);
          c.style.fontSize = '9vmin'; c.style.padding = '18px 0'; c.style.borderRadius = '16px';
          c.addEventListener('click', () => pick(it === odd, c));
          grid.appendChild(c);
        });
        top.innerHTML = '<span class="pill">سؤال <b>' + round + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
      }
      function pick(ok, c) {
        if (ok) { score++; round++; host.sound.ok(); c.style.background = 'rgba(34,197,94,.4)'; setTimeout(make, 280); }
        else { host.sound.bad(); c.style.background = 'rgba(239,68,68,.4)'; }
      }
      score = 0; round = 1; make();
      return { destroy() {} };
    }
  });

  /* ============ 4. جدول التركيز ============ */
  A.register({
    id: 'schulte', name: 'جدول التركيز', em: '🔢', tag: 'سرعة', cats: ['brain', 'arcade'],
    desc: 'دوس على الأرقام من ١ لـ ٢٥ بالترتيب بأسرع وقت', keywords: 'schulte focus',
    start(host) {
      let next, t, timerId, done;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(5,1fr)';
      board.style.gap = '6px';
      wrap.appendChild(top); wrap.appendChild(board);
      host.root.appendChild(wrap);
      const cells = [];
      function reset() {
        next = 1; t = 0; done = false;
        const nums = host.shuffle(Array.from({ length: 25 }, (_, i) => i + 1));
        board.innerHTML = ''; cells.length = 0;
        nums.forEach(n => {
          const c = el('div', 'cell', String(n));
          c.style.fontSize = '4.4vmin'; c.style.padding = '9px 0'; c.style.borderRadius = '10px';
          c.addEventListener('click', () => tap(n, c));
          cells.push(c); board.appendChild(c);
        });
        paint();
        clearInterval(timerId);
        timerId = setInterval(() => { if (!done) { t += 0.1; paint(); } }, 100);
      }
      function paint() {
        top.innerHTML = '<span class="pill">الرقم الجاي: <b>' + next + '</b></span><span class="pill">وقت: <b>' + t.toFixed(1) + 'ث</b></span>';
      }
      function tap(n, c) {
        if (done) return;
        if (n !== next) { host.sound.bad(); c.style.background = 'rgba(239,68,68,.35)'; setTimeout(() => c.style.background = '', 220); return; }
        c.style.background = 'rgba(34,197,94,.3)';
        host.sound.tap();
        next++;
        paint();
        if (next > 25) {
          done = true; clearInterval(timerId);
          host.sound.win();
          const best = host.getBest();
          if (!best || t < best) { host.store.set('best', t); top.innerHTML = '<span class="pill">رقم قياسي جديد! <b>' + t.toFixed(1) + 'ث</b></span>'; }
          else top.innerHTML = '<span class="pill">خلصت في <b>' + t.toFixed(1) + 'ث</b> · أحسن <b>' + best.toFixed(1) + 'ث</b></span>';
        }
      }
      reset();
      return { destroy() { clearInterval(timerId); } };
    }
  });

  /* ============ 5. ذاكرة الألوان ============ */
  A.register({
    id: 'simon', name: 'ذاكرة الألوان', em: '🎨', tag: 'ذكاء', cats: ['brain'],
    desc: 'كرّر ترتيب الألوان اللي شفته', keywords: 'simon memory colors',
    start(host) {
      const COLORS = [['#ff5d8f', 392], ['#5ee7ff', 523], ['#ffd166', 659], ['#8ef0a0', 784]];
      let seq, idx, playing, level;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const grid = el('div', 'board');
      grid.style.gridTemplateColumns = 'repeat(2,1fr)';
      grid.style.gap = '12px';
      wrap.appendChild(top); wrap.appendChild(grid);
      host.root.appendChild(wrap);
      const pads = [];
      COLORS.forEach(([c], i) => {
        const p = el('div', 'cell');
        p.style.background = c; p.style.opacity = '.45';
        p.style.padding = '16vmin 0'; p.style.borderRadius = '20px';
        p.addEventListener('click', () => hit(i));
        pads.push(p); grid.appendChild(p);
      });
      function beep(i) {
        pads[i].style.opacity = '1';
        setTimeout(() => pads[i].style.opacity = '.45', 260);
        if (!host.store.get('muted', false)) {
          try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!window.__skAc) window.__skAc = new AC();
            const c = window.__skAc;
            const o = c.createOscillator(), g = c.createGain();
            o.frequency.value = COLORS[i][1]; o.type = 'sine';
            g.gain.value = .07; g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .25);
            o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .26);
          } catch (e) {}
        }
      }
      function nextRound() {
        seq.push(host.rnd(4)); idx = 0; playing = true;
        top.innerHTML = '<span class="pill">مستوى <b>' + seq.length + '</b></span>';
        let k = 0;
        const iv = setInterval(() => {
          if (k >= seq.length) { clearInterval(iv); playing = false; return; }
          beep(seq[k]); k++;
        }, 620);
      }
      function hit(i) {
        if (playing) return;
        beep(i);
        if (seq[idx] === i) {
          idx++;
          if (idx >= seq.length) { playing = true; setTimeout(() => { level = seq.length; nextRound(); }, 700); }
        } else {
          host.sound.lose(); playing = true;
          host.setBest(level || 0);
          top.innerHTML = '<span class="pill">غلط! وصلت لمستوى <b>' + (seq.length - 1) + '</b> · دوس ↻ فوق</span>';
          pads.forEach(p => p.style.opacity = '.2');
        }
      }
      seq = []; level = 0;
      setTimeout(() => { seq = []; nextRound(); }, 400);
      return { destroy() {} };
    }
  });

  /* ============ 6. تحدي المعلومات ============ */
  A.register({
    id: 'quiz', name: 'تحدي المعلومات', em: '❓', tag: 'ذكاء', cats: ['brain', 'friends'],
    desc: '١٠ أسئلة عامة — شوف هتجيب كام', keywords: 'quiz trivia',
    start(host) {
      const QS = [
        ['عاصمة مصر إيه؟', ['القاهرة', 'الإسكندرية', 'الجيزة', 'أسوان'], 0],
        ['كم عدد أيام السنة الميلادية؟', ['365', '360', '370', '354'], 0],
        ['أكبر كوكب في المجموعة الشمسية؟', ['المشتري', 'زحل', 'الأرض', 'نبتون'], 0],
        ['كم عدد قارات العالم؟', ['7', '5', '6', '8'], 0],
        ['النهر اللي يمر بمصر؟', ['النيل', 'الفرات', 'الأمازون', 'الدانوب'], 0],
        ['كم عدد حروف اللغة العربية؟', ['28', '26', '30', '29'], 0],
        ['عاصمة السعودية؟', ['الرياض', 'جدة', 'مكة', 'الدمام'], 0],
        ['أكبر محيط في العالم؟', ['الهادي', 'الأطلسي', 'الهندي', 'المتجمد'], 0],
        ['الكوكب الأحمر؟', ['المريخ', 'الزهرة', 'عطارد', 'أورانوس'], 0],
        ['أسرع حيوان بري؟', ['الفهد', 'الأسد', 'الحصان', 'الغزال'], 0],
        ['الغاز اللي بنتنفسه؟', ['الأكسجين', 'النيتروجين', 'الهيدروجين', 'ثاني أكسيد الكربون'], 0],
        ['عاصمة اليابان؟', ['طوكيو', 'بكين', 'سيول', 'بانكوك'], 0],
        ['كم عدد أضلاع المثلث؟', ['3', '4', '5', '6'], 0],
        ['أطول مبنى في العالم؟', ['برج خليفة', 'برج إيفل', 'برج شنغهاي', 'إمباير ستيت'], 0],
        ['كم عدد ساعات اليوم؟', ['24', '12', '20', '36'], 0],
        ['في أي قارة تقع مصر؟', ['أفريقيا', 'آسيا', 'أوروبا', 'أستراليا'], 0],
        ['كم يساوي ٩ × ٩؟', ['81', '72', '91', '79'], 0],
        ['الحيوان الملقب بسفينة الصحراء؟', ['الجمل', 'الحصان', 'الفيل', 'الثور'], 0],
        ['عاصمة فرنسا؟', ['باريس', 'روما', 'مدريد', 'برلين'], 0],
        ['كم عدد ألوان قوس قزح؟', ['7', '5', '6', '8'], 0]
      ];
      let list, i, score;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const qEl = el('div', 'big', '');
      qEl.style.fontSize = '20px'; qEl.style.lineHeight = '1.7'; qEl.style.padding = '0 6px';
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(1,1fr)';
      wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function reset() {
        list = host.shuffle(QS.slice()).slice(0, 10);
        i = 0; score = 0; show();
      }
      function show() {
        if (i >= list.length) return end();
        const q = list[i];
        top.innerHTML = '<span class="pill">سؤال <b>' + (i + 1) + '/' + list.length + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
        qEl.textContent = q[0];
        const opts = host.shuffle(q[1].map((t, k) => ({ t, ok: k === q[2] })));
        choices.innerHTML = '';
        opts.forEach(o => {
          const b = el('button', 'btn ghost', o.t);
          b.style.textAlign = 'right'; b.style.padding = '14px';
          b.addEventListener('click', () => {
            if (o.ok) { score++; host.sound.ok(); b.style.background = 'rgba(34,197,94,.4)'; }
            else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
            i++;
            setTimeout(show, 380);
          });
          choices.appendChild(b);
        });
      }
      function end() {
        top.innerHTML = '';
        qEl.textContent = 'خلصت! جبت ' + score + ' من ' + list.length;
        choices.innerHTML = '';
        const again = el('button', 'btn', 'العب تاني');
        again.addEventListener('click', reset);
        choices.appendChild(again);
        if (score >= 7) host.sound.win(); else host.sound.lose();
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 7. ردة الفعل ============ */
  A.register({
    id: 'reaction', name: 'ردة الفعل', em: '⚡', tag: 'سرعة', cats: ['arcade', 'brain'],
    desc: 'دوس أول ما الشاشة تخضر — قد إيه سرعتك؟', keywords: 'reaction speed',
    start(host) {
      let state, t0, best, last;
      const wrap = el('div', 'wrap');
      const box = el('div', 'center');
      box.style.borderRadius = '22px';
      box.style.cursor = 'pointer';
      box.style.minHeight = '55vmin';
      box.style.width = '100%';
      box.style.padding = '24px';
      const msg = el('div', 'big', 'دوس عشان تبدأ');
      const sub = el('div', 'muted', 'لما اللون يبقى أخضر دوس بسرعة');
      box.appendChild(msg); box.appendChild(sub);
      wrap.appendChild(box);
      host.root.appendChild(wrap);
      best = host.getBest();
      state = 'idle';
      function setState(s) {
        state = s;
        if (s === 'wait') { box.style.background = 'linear-gradient(160deg,#7f1d1d,#3f0d0d)'; msg.textContent = 'استنى…'; sub.textContent = 'متسدسش بدري'; }
        if (s === 'go') { box.style.background = 'linear-gradient(160deg,#15803d,#052e16)'; msg.textContent = 'دوس!'; sub.textContent = ''; }
        if (s === 'idle') { box.style.background = 'linear-gradient(160deg,#1c2649,#131a33)'; }
      }
      setState('idle');
      box.addEventListener('click', () => {
        if (state === 'idle' || state === 'done') {
          setState('wait');
          const delay = 900 + host.rnd(2200);
          setTimeout(() => { if (state === 'wait') { setState('go'); t0 = performance.now(); } }, delay);
        } else if (state === 'wait') {
          setState('idle'); host.sound.bad();
          msg.textContent = 'بدري أوي!'; sub.textContent = 'دوس عشان تحاول تاني';
        } else if (state === 'go') {
          const ms = Math.round(performance.now() - t0);
          last = ms; host.sound.ok();
          if (!best || ms < best) { best = ms; host.store.set('best', ms); }
          setState('idle');
          msg.textContent = ms + ' مللي ثانية';
          sub.textContent = 'أحسن نتيجة: ' + best + ' مللي ثانية · دوس تاني';
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 8. تحدي الأصابع ============ */
  A.register({
    id: 'taprace', name: 'تحدي الأصابع', em: '👆', tag: 'لاعبين', cats: ['friends', 'arcade'],
    desc: 'اتنين على نفس التليفون — مين يدوس أكتر في ١٠ ثواني', keywords: 'tap race اتنين',
    start(host) {
      let s1, s2, timeLeft, running, timerId;
      const wrap = el('div', 'wrap');
      wrap.style.gap = '6px';
      const p2 = el('div', 'center');
      const p1 = el('div', 'center');
      const mid = el('div', 'row');
      [p1, p2].forEach(p => {
        p.style.flex = '1'; p.style.width = '100%'; p.style.borderRadius = '18px';
        p.style.transition = 'background .1s';
      });
      p2.style.background = 'linear-gradient(160deg,#3b2f7d,#1c1638)';
      p1.style.background = 'linear-gradient(160deg,#155e75,#0b2b33)';
      const l2 = el('div', 'big', '0'); l2.style.fontSize = '40px';
      const l1 = el('div', 'big', '0'); l1.style.fontSize = '40px';
      p2.appendChild(el('div', 'muted', 'اللاعب التاني (فوق)'));
      p2.appendChild(l2);
      p1.appendChild(el('div', 'muted', 'اللاعب الأول (تحت)'));
      p1.appendChild(l1);
      const startBtn = el('button', 'btn', 'ابدأ ١٠ ثواني');
      mid.appendChild(startBtn);
      wrap.appendChild(p2); wrap.appendChild(mid); wrap.appendChild(p1);
      host.root.appendChild(wrap);
      function reset() { s1 = 0; s2 = 0; timeLeft = 10; running = false; l1.textContent = '0'; l2.textContent = '0'; mid.innerHTML = ''; mid.appendChild(startBtn); startBtn.textContent = 'ابدأ ١٠ ثواني'; }
      function start() {
        s1 = 0; s2 = 0; timeLeft = 10; running = true;
        l1.textContent = '0'; l2.textContent = '0';
        startBtn.textContent = timeLeft + 'ث';
        clearInterval(timerId);
        timerId = setInterval(() => {
          timeLeft--; startBtn.textContent = timeLeft + 'ث';
          if (timeLeft <= 0) {
            clearInterval(timerId); running = false;
            startBtn.textContent = 'النتيجة: ' + s1 + ' - ' + s2 + ' · العب تاني';
            if (s1 > s2) { p1.style.background = 'linear-gradient(160deg,#15803d,#052e16)'; host.sound.win(); }
            else if (s2 > s1) { p2.style.background = 'linear-gradient(160deg,#15803d,#052e16)'; host.sound.win(); }
            else host.sound.move();
          }
        }, 1000);
      }
      p1.addEventListener('click', () => { if (!running) return; s1++; l1.textContent = s1; host.sound.tap(); });
      p2.addEventListener('click', () => { if (!running) return; s2++; l2.textContent = s2; host.sound.tap(); });
      startBtn.addEventListener('click', () => { if (!running) { p1.style.background = 'linear-gradient(160deg,#155e75,#0b2b33)'; p2.style.background = 'linear-gradient(160deg,#3b2f7d,#1c1638)'; start(); } });
      reset();
      return { destroy() { clearInterval(timerId); } };
    }
  });

  /* ============ 9. خمّن الرقم ============ */
  A.register({
    id: 'guessnum', name: 'خمّن الرقم', em: '🎯', tag: 'فردية', cats: ['brain'],
    desc: 'فكّر في رقم والتطبيق هيجيبه', keywords: 'guess number',
    start(host) {
      let lo, hi, tries, cur, done;
      const wrap = el('div', 'wrap');
      const msg = el('div', 'big', '');
      const sub = el('div', 'muted', 'فكّر في رقم من ١ لـ ١٠٠ ومتقولهوش 😉');
      const btns = el('div', 'pad');
      btns.style.gridTemplateColumns = 'repeat(1,1fr)';
      wrap.appendChild(msg); wrap.appendChild(sub); wrap.appendChild(btns);
      host.root.appendChild(wrap);
      function reset() {
        lo = 1; hi = 100; tries = 0; done = false;
        msg.textContent = 'فكّرت في رقم؟';
        btns.innerHTML = '';
        const b = el('button', 'btn', 'يلا خمّن');
        b.addEventListener('click', nextGuess);
        btns.appendChild(b);
        sub.textContent = 'فكّر في رقم من ١ لـ ١٠٠ ومتقولهوش 😉';
      }
      function nextGuess() {
        if (lo > hi) {
          msg.textContent = 'في حاجة غلط 🤔';
          sub.textContent = 'الرقم مش موجود في النطاق ده — نبدأ من الأول';
          btns.innerHTML = '';
          const b = el('button', 'btn', 'من الأول'); b.addEventListener('click', reset); btns.appendChild(b);
          return;
        }
        cur = Math.floor((lo + hi) / 2);
        tries++;
        msg.textContent = 'الرقم هو ' + cur + '؟';
        sub.textContent = 'محاولة رقم ' + tries;
        btns.innerHTML = '';
        const bigger = el('button', 'btn ghost', 'الرقم أكبر من كده');
        const smaller = el('button', 'btn ghost', 'الرقم أصغر من كده');
        const yes = el('button', 'btn', 'أيوة هو ده! 🎉');
        bigger.style.padding = '16px'; smaller.style.padding = '16px'; yes.style.padding = '16px';
        bigger.addEventListener('click', () => { lo = cur + 1; host.sound.tap(); nextGuess(); });
        smaller.addEventListener('click', () => { hi = cur - 1; host.sound.tap(); nextGuess(); });
        yes.addEventListener('click', () => {
          done = true; host.sound.win();
          msg.textContent = 'جيبته في ' + tries + ' محاولة 🎯';
          sub.textContent = 'أقل عدد محاولات ممكن كان ' + Math.ceil(Math.log2(100)) + ' — العب تاني؟';
          btns.innerHTML = '';
          const b = el('button', 'btn', 'من الأول'); b.addEventListener('click', reset); btns.appendChild(b);
        });
        btns.appendChild(bigger); btns.appendChild(smaller); btns.appendChild(yes);
      }
      reset();
      return { destroy() {} };
    }
  });
})();
