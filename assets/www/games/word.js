/* ألعاب الكلمات: الكلمة المخفية · ابحث عن الكلمة · رتّب الحروف */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const WORDS = [
    { w: 'كتاب', c: 'أغراض' }, { w: 'قلم', c: 'أغراض' }, { w: 'مفتاح', c: 'أغراض' }, { w: 'ساعة', c: 'أغراض' },
    { w: 'مرآة', c: 'أغراض' }, { w: 'كرسي', c: 'أغراض' }, { w: 'طاولة', c: 'أغراض' }, { w: 'نافذة', c: 'أغراض' },
    { w: 'حاسوب', c: 'أغراض' }, { w: 'هاتف', c: 'أغراض' }, { w: 'حقيبة', c: 'أغراض' }, { w: 'مقص', c: 'أغراض' },
    { w: 'مدرسة', c: 'أماكن' }, { w: 'ملعب', c: 'أماكن' }, { w: 'حديقة', c: 'أماكن' }, { w: 'مستشفى', c: 'أماكن' },
    { w: 'مكتبة', c: 'أماكن' }, { w: 'مطعم', c: 'أماكن' }, { w: 'شارع', c: 'أماكن' }, { w: 'جسر', c: 'أماكن' },
    { w: 'بحر', c: 'طبيعة' }, { w: 'نهر', c: 'طبيعة' }, { w: 'جبل', c: 'طبيعة' }, { w: 'شمس', c: 'طبيعة' },
    { w: 'قمر', c: 'طبيعة' }, { w: 'نجمة', c: 'طبيعة' }, { w: 'سحاب', c: 'طبيعة' }, { w: 'مطر', c: 'طبيعة' },
    { w: 'شجرة', c: 'طبيعة' }, { w: 'وردة', c: 'طبيعة' }, { w: 'صحراء', c: 'طبيعة' }, { w: 'ثلج', c: 'طبيعة' },
    { w: 'أسد', c: 'حيوانات' }, { w: 'نمر', c: 'حيوانات' }, { w: 'فيل', c: 'حيوانات' }, { w: 'قرد', c: 'حيوانات' },
    { w: 'أرنب', c: 'حيوانات' }, { w: 'حصان', c: 'حيوانات' }, { w: 'سمكة', c: 'حيوانات' }, { w: 'عصفور', c: 'حيوانات' },
    { w: 'نحلة', c: 'حيوانات' }, { w: 'فراشة', c: 'حيوانات' }, { w: 'دجاجة', c: 'حيوانات' }, { w: 'قطة', c: 'حيوانات' },
    { w: 'تفاحة', c: 'أكل' }, { w: 'خبز', c: 'أكل' }, { w: 'حليب', c: 'أكل' }, { w: 'قهوة', c: 'أكل' },
    { w: 'شاي', c: 'أكل' }, { w: 'عسل', c: 'أكل' }, { w: 'ليمون', c: 'أكل' }, { w: 'موز', c: 'أكل' },
    { w: 'كرة', c: 'رياضة' }, { w: 'ملعب', c: 'رياضة' }, { w: 'سباحة', c: 'رياضة' }, { w: 'جري', c: 'رياضة' }
  ];
  const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');

  /* ============ 1. الكلمة المخفية ============ */
  A.register({
    id: 'hangman', name: 'الكلمة المخفية', em: '🔤', tag: 'فردية', cats: ['words', 'brain'],
    desc: 'خمّن الكلمة حرف حرف قبل ما تخلص المحاولات', keywords: 'hangman كلمات',
    start(host) {
      let item, found, wrong, over;
      const wrap = el('div', 'wrap');
      const hint = el('div', 'pill', '');
      const slots = el('div', 'row');
      slots.style.fontSize = '8vmin'; slots.style.letterSpacing = '2px';
      const hearts = el('div', 'row');
      const kb = el('div', 'pad');
      wrap.appendChild(hint); wrap.appendChild(slots); wrap.appendChild(hearts); wrap.appendChild(kb);
      host.root.appendChild(wrap);
      kb.style.gridTemplateColumns = 'repeat(7,1fr)';
      function reset() {
        item = WORDS[host.rnd(WORDS.length)];
        found = {}; wrong = 0; over = false;
        hint.innerHTML = 'التصنيف: <b>' + item.c + '</b>';
        kb.innerHTML = '';
        host.shuffle(LETTERS.slice()).forEach(ch => {
          const b = el('button', 'kbtn', ch);
          b.dataset.ch = ch;
          b.addEventListener('click', () => guess(ch, b));
          kb.appendChild(b);
        });
        paint();
      }
      function paint() {
        slots.innerHTML = '';
        for (const ch of item.w) {
          const s = el('span', '', found[ch] ? ch : '_');
          s.style.padding = '0 4px';
          s.style.color = found[ch] ? '#7fd0ff' : '#5b6890';
          slots.appendChild(s);
        }
        hearts.innerHTML = '';
        for (let i = 0; i < 6; i++) hearts.appendChild(el('span', '', i < 6 - wrong ? '❤️' : '🖤'));
        if (over) return;
      }
      function guess(ch, btn) {
        if (over || btn.dataset.used) return;
        btn.dataset.used = '1';
        if (item.w.indexOf(ch) >= 0) {
          found[ch] = true; btn.style.background = 'rgba(34,197,94,.35)'; host.sound.ok();
          paint();
          if (item.w.split('').every(c => found[c])) {
            over = true; host.sound.win();
            hint.innerHTML = 'كسبت! الكلمة كانت <b>' + item.w + '</b> 🎉';
          }
        } else {
          wrong++; btn.style.background = 'rgba(239,68,68,.3)'; btn.classList.add('dim'); host.sound.bad();
          paint();
          if (wrong >= 6) {
            over = true; host.sound.lose();
            hint.innerHTML = 'خسرت — الكلمة كانت <b>' + item.w + '</b>';
          }
        }
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. ابحث عن الكلمة ============ */
  A.register({
    id: 'wordsearch', name: 'ابحث عن الكلمة', em: '🔎', tag: 'فردية', cats: ['words', 'brain'],
    desc: 'لاقي الكلمات المستخبية في الشبكة', keywords: 'word search كلمات',
    start(host) {
      const N = 9;
      let grid, words, found, sel, cells;
      const wrap = el('div', 'wrap');
      const board = el('div', 'board');
      const list = el('div', 'row');
      const status = el('div', 'pill', '');
      wrap.appendChild(list); wrap.appendChild(board); wrap.appendChild(status);
      host.root.appendChild(wrap);
      function reset() {
        grid = Array.from({ length: N }, () => Array(N).fill(''));
        words = []; found = []; sel = null;
        const pool = host.shuffle(WORDS.slice()).map(x => x.w).filter(w => w.length <= N);
        const used = [];
        for (const w of pool) {
          if (words.length >= 5) break;
          if (used.indexOf(w) >= 0) continue;
          if (placeWord(w)) { words.push(w); used.push(w); }
        }
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = LETTERS[host.rnd(LETTERS.length)];
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
        board.style.gap = '2px';
        cells = [];
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const d = el('div', 'cell', grid[r][c]);
          d.style.fontSize = '3.4vmin'; d.style.borderRadius = '5px'; d.style.background = '#18213f';
          d.addEventListener('click', () => tap(r, c));
          cells.push(d); board.appendChild(d);
        }
        paintList();
        fitBoard();
      }
      function fitBoard() {
        const r = host.root.getBoundingClientRect();
        const s = Math.max(160, Math.min(r.width - 16, r.height - 150));
        board.style.width = s + 'px'; board.style.height = s + 'px';
      }
      function placeWord(w) {
        const chars = w.split(''); // الشبكة RTL: العمود الأول على اليمين فبنمشي بترتيب الكلمة
        for (let k = 0; k < 200; k++) {
          const dir = host.rnd(3);
          const dr = dir === 0 ? 0 : 1, dc = dir === 0 ? 1 : dir === 1 ? 0 : 1;
          const r0 = host.rnd(N), c0 = host.rnd(N);
          const rEnd = r0 + dr * (chars.length - 1), cEnd = c0 + dc * (chars.length - 1);
          if (rEnd < 0 || rEnd >= N || cEnd < 0 || cEnd >= N) continue;
          let ok = true;
          for (let i = 0; i < chars.length; i++) {
            const v = grid[r0 + dr * i][c0 + dc * i];
            if (v && v !== chars[i]) { ok = false; break; }
          }
          if (!ok) continue;
          for (let i = 0; i < chars.length; i++) grid[r0 + dr * i][c0 + dc * i] = chars[i];
          return true;
        }
        return false;
      }
      function paintList() {
        list.innerHTML = '';
        words.forEach(w => {
          const p = el('span', 'pill', found.indexOf(w) >= 0 ? '✅ ' + w : w);
          if (found.indexOf(w) >= 0) p.style.color = '#8ef0a0';
          list.appendChild(p);
        });
        status.innerHTML = 'لاقيت <b>' + found.length + '</b> من <b>' + words.length + '</b>';
      }
      function tap(r, c) {
        const idx = r * N + c;
        if (!sel) { sel = { r, c }; cells[idx].style.background = 'rgba(0,210,255,.35)'; host.sound.tap(); return; }
        const a = sel, b = { r, c };
        const dr = Math.sign(b.r - a.r), dc = Math.sign(b.c - a.c);
        const len = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c)) + 1;
        let str = '';
        const idxs = [];
        for (let i = 0; i < len; i++) {
          const rr = a.r + dr * i, cc = a.c + dc * i;
          if (rr < 0 || rr >= N || cc < 0 || cc >= N) { str = ''; break; }
          str += grid[rr][cc];
          idxs.push(rr * N + cc);
        }
        cells[a.r * N + a.c].style.background = '#18213f';
        sel = null;
        if (!str) return;
        const target = words.filter(w => found.indexOf(w) < 0).filter(w => w === str || w.split('').reverse().join('') === str)[0];
        if (target) {
          found.push(target);
          idxs.forEach(k => { cells[k].style.background = 'rgba(34,197,94,.35)'; });
          host.sound.ok(); paintList();
          if (found.length === words.length) { host.sound.win(); status.innerHTML = 'لاقيت كل الكلمات! 🎉'; }
        } else host.sound.bad();
      }
      reset();
      host.on(window, 'resize', fitBoard);
      return { destroy() {} };
    }
  });

  /* ============ 3. رتّب الحروف ============ */
  A.register({
    id: 'anagram', name: 'رتّب الحروف', em: '🔠', tag: 'فردية', cats: ['words', 'brain'],
    desc: 'رتّب الحروف المبعثرة وطلّع الكلمة', keywords: 'anagram حروف',
    start(host) {
      let item, answer, slotsArr, poolArr, usedArr, score;
      const wrap = el('div', 'wrap');
      const hint = el('div', 'pill', '');
      const slots = el('div', 'row');
      slots.style.minHeight = '10vmin';
      const letters = el('div', 'row');
      const info = el('div', 'row');
      wrap.appendChild(hint); wrap.appendChild(slots); wrap.appendChild(letters); wrap.appendChild(info);
      host.root.appendChild(wrap);
      function next() {
        item = WORDS[host.rnd(WORDS.length)];
        answer = item.w.split('');
        slotsArr = Array(answer.length).fill(null);
        poolArr = host.shuffle(answer.slice());
        usedArr = Array(answer.length).fill(false);
        hint.innerHTML = 'التصنيف: <b>' + item.c + '</b> · طول الكلمة <b>' + answer.length + '</b> حرف';
        paint();
      }
      function paint() {
        slots.innerHTML = '';
        slotsArr.forEach((ch, i) => {
          const d = el('div', 'cell', ch || '');
          d.style.width = '9vmin'; d.style.height = '9vmin';
          d.style.fontSize = '5vmin'; d.style.borderRadius = '12px';
          d.style.background = ch ? '#22305c' : '#141c36';
          if (ch) d.addEventListener('click', () => pullBack(i));
          slots.appendChild(d);
        });
        letters.innerHTML = '';
        poolArr.forEach((ch, k) => {
          const b = el('button', 'btn ghost', ch);
          b.style.minWidth = '44px'; b.style.minHeight = '44px';
          if (usedArr[k]) { b.style.opacity = '.18'; b.style.pointerEvents = 'none'; }
          b.addEventListener('click', () => place(k));
          letters.appendChild(b);
        });
        info.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span>';
      }
      function place(k) {
        if (usedArr[k]) return;
        const slot = slotsArr.indexOf(null);
        if (slot < 0) return;
        slotsArr[slot] = poolArr[k]; usedArr[k] = true;
        host.sound.tap(); paint(); check();
      }
      function pullBack(i) {
        if (!slotsArr[i]) return;
        const k = poolArr.findIndex((c, j) => c === slotsArr[i] && usedArr[j]);
        if (k >= 0) usedArr[k] = false;
        slotsArr[i] = null;
        host.sound.tap(); paint();
      }
      function check() {
        if (slotsArr.join('') === answer.join('')) {
          score += 10; host.sound.ok();
          info.innerHTML = '<span class="pill">صح! نقاط: <b>' + score + '</b></span>';
          setTimeout(next, 520);
        }
      }
      score = 0;
      next();
      return { destroy() {} };
    }
  });
})();
