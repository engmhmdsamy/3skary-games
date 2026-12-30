/* ألعاب الكلمات ٢: كلمات من حروف · الكلمة الناقصة · عكس الكلمة · مرادف */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  const LIST = ('كتاب قلم باب مفتاح ساعة مرآة كرسي طاولة نافذة حاسوب هاتف حقيبة مقص مدرسة ملعب حديقة مستشفى مكتبة مطعم شارع جسر بحر نهر جبل شمس قمر نجمة سحاب مطر شجرة وردة صحراء ثلج أسد نمر فيل قرد أرنب حصان سمكة عصفور نحلة فراشة دجاجة قطة تفاحة خبز حليب قهوة شاي عسل ليمون موز كرة سباحة جري بيت غرفة مطبخ حمام سقف أرض طريق قطار طائرة سفينة دراجة سيارة قلم ورق دفتر مسطرة ممحاة سبورة معلم طالب درس امتحان عطلة سفر فندق مفتاح صندوق شنطة نظارة قميص حذاء جورب ساعة خاتم ذهب فضة حديد خشب زجاج ماء هواء نار تراب سماء أرض بحيرة جزيرة غابة وادي كهف رمل حجر جبل نجوم كواكب قمر شمس صباح مساء ليل نهار أسبوع شهر سنة يوم ساعة دقيقة ثانية').split(' ').filter(Boolean);
  const WORDSET = {};
  LIST.forEach(w => WORDSET[w] = 1);

  /* ============ 1. كلمات من حروف ============ */
  A.register({
    id: 'wordbuild', name: 'كلمات من حروف', em: '🔡', tag: 'فردية', cats: ['words', 'brain'],
    desc: 'كوّن أكبر عدد كلمات من الحروف دي في ٩٠ ثانية', keywords: 'word builder حروف',
    start(host) {
      const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
      let letters, typed, found, score, timeLeft, timerId, over;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const build = el('div', 'big', '');
      build.style.fontSize = '26px'; build.style.letterSpacing = '3px';
      const pool = el('div', 'row');
      const foundEl = el('div', 'row');
      const btns = el('div', 'btnRow');
      wrap.appendChild(top); wrap.appendChild(build); wrap.appendChild(pool); wrap.appendChild(btns); wrap.appendChild(foundEl);
      host.root.appendChild(wrap);
      function reset() {
        const base = LIST[host.rnd(LIST.length)];
        const chars = base.split('');
        while (chars.length < 6) chars.push(LETTERS[host.rnd(LETTERS.length)]);
        letters = host.shuffle(chars);
        typed = []; found = []; score = 0; timeLeft = 90; over = false;
        clearInterval(timerId);
        timerId = setInterval(() => {
          timeLeft--; paintTop();
          if (timeLeft <= 0) end();
        }, 1000);
        paint();
      }
      function paintTop() {
        top.innerHTML = '<span class="pill">وقت: <b>' + timeLeft + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span><span class="pill">كلمات: <b>' + found.length + '</b></span>';
      }
      function paint() {
        paintTop();
        build.textContent = typed.map(x => x.ch).join('') || '—';
        pool.innerHTML = '';
        letters.forEach((ch, i) => {
          const b = el('button', 'btn ghost', ch);
          b.style.fontSize = '5vmin'; b.style.minWidth = '44px';
          if (typed.some(t => t.i === i)) { b.style.opacity = '.2'; b.style.pointerEvents = 'none'; }
          b.addEventListener('click', () => { typed.push({ ch, i }); host.sound.tap(); paint(); });
          pool.appendChild(b);
        });
        btns.innerHTML = '';
        const ok = el('button', 'btn', 'تحقق');
        ok.addEventListener('click', check);
        const del = el('button', 'btn ghost', 'امسح');
        del.addEventListener('click', () => { typed.pop(); paint(); });
        btns.appendChild(ok); btns.appendChild(del);
        foundEl.innerHTML = '';
        found.forEach(w => foundEl.appendChild(el('span', 'pill', '✅ ' + w)));
      }
      function check() {
        if (over) return;
        const w = typed.map(x => x.ch).join('');
        if (w.length < 3) { host.toast('٣ حروف على الأقل'); return; }
        if (found.indexOf(w) >= 0) { host.toast('جبتها خلاص'); typed = []; paint(); return; }
        if (!WORDSET[w]) { host.sound.bad(); host.toast('مش في القاموس'); typed = []; paint(); return; }
        found.push(w); score += w.length * 2; host.sound.ok();
        typed = []; paint();
      }
      function end() {
        over = true; clearInterval(timerId);
        host.setBest(score); host.sound.win();
        top.innerHTML = '<span class="pill">خلص الوقت — نقاطك <b>' + score + '</b></span>';
        btns.innerHTML = '';
        const b = el('button', 'btn', 'العب تاني'); b.addEventListener('click', reset); btns.appendChild(b);
      }
      reset();
      return { destroy() { clearInterval(timerId); } };
    }
  });

  /* ============ 2. الكلمة الناقصة ============ */
  A.register({
    id: 'fillblank', name: 'الكلمة الناقصة', em: '📝', tag: 'ذكاء', cats: ['words', 'brain'],
    desc: 'اختار الكلمة الصح اللي تكمل الجملة', keywords: 'fill blank جمل',
    start(host) {
      const QS = [
        ['السماء لونها ___', ['أزرق', 'أحمر', 'أصفر', 'أسود']],
        ['بنشرب الماء لما نحس بـ ___', ['العطش', 'النوم', 'الضحك', 'الجري']],
        ['الشمس تطلع في ___', ['الصباح', 'الليل', 'المساء', 'الظهر']],
        ['بنستخدم ___ عشان نكتب', ['القلم', 'الملعقة', 'المفتاح', 'الكرسي']],
        ['الجمل يعيش في ___', ['الصحراء', 'البحر', 'الغابة', 'الثلج']],
        ['بننام في ___', ['السرير', 'المطبخ', 'الحمام', 'الشارع']],
        ['السمك يعيش في ___', ['الماء', 'الهواء', 'الرمل', 'النار']],
        ['بنفتح الباب بـ ___', ['المفتاح', 'القلم', 'الكتاب', 'الكوب']],
        ['الأسبوع فيه ___ أيام', ['سبعة', 'خمسة', 'عشرة', 'ثلاثة']],
        ['بنشرب الشاي في ___', ['الكوب', 'الطبق', 'الشمعة', 'المرآة']],
        ['الطيارة تطير في ___', ['السماء', 'الأرض', 'الماء', 'البيت']],
        ['بنقطّع الأكل بـ ___', ['السكينة', 'المفتاح', 'القلم', 'الهاتف']],
        ['الجبل أطول من ___', ['التل', 'السماء', 'الشمس', 'القمر']],
        ['بنستعمل ___ عشان نشوف الوقت', ['الساعة', 'المرآة', 'الكرسي', 'الباب']],
        ['المدرسة مكان ___', ['التعليم', 'الطبخ', 'النوم', 'السباحة']],
        ['بنلبس ___ في رجولنا', ['الحذاء', 'القبعة', 'القفاز', 'النظارة']],
        ['المطر ينزل من ___', ['السحاب', 'الأرض', 'الجبل', 'البحر']],
        ['العسل بيعمله ___', ['النحل', 'النمل', 'الفراشة', 'العصفور']]
      ];
      let list, i, score;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const qEl = el('div', 'big', '');
      qEl.style.fontSize = '21px'; qEl.style.lineHeight = '1.8';
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function reset() { list = host.shuffle(QS.slice()).slice(0, 10); i = 0; score = 0; show(); }
      function show() {
        if (i >= list.length) {
          top.innerHTML = '';
          qEl.textContent = 'خلصت! جبت ' + score + ' من ' + list.length;
          choices.innerHTML = '';
          const b = el('button', 'btn', 'العب تاني'); b.addEventListener('click', reset); choices.appendChild(b);
          return;
        }
        const q = list[i];
        top.innerHTML = '<span class="pill">سؤال <b>' + (i + 1) + '/' + list.length + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
        qEl.textContent = q[0];
        choices.innerHTML = '';
        host.shuffle(q[1].slice()).forEach(opt => {
          const b = el('button', 'btn ghost', opt);
          b.style.padding = '14px';
          b.addEventListener('click', () => {
            if (opt === q[1][0]) { score++; host.sound.ok(); b.style.background = 'rgba(34,197,94,.4)'; }
            else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
            i++; setTimeout(show, 320);
          });
          choices.appendChild(b);
        });
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 3. عكس الكلمة ============ */
  A.register({
    id: 'antonyms', name: 'عكس الكلمة', em: '🔄', tag: 'ذكاء', cats: ['words', 'brain'],
    desc: 'اختار الكلمة اللي عكس المعنى', keywords: 'antonyms متضادات',
    start(host) {
      const PAIRS = [
        ['كبير', 'صغير'], ['سريع', 'بطيء'], ['حار', 'بارد'], ['طويل', 'قصير'], ['ثقيل', 'خفيف'],
        ['نظيف', 'وسخ'], ['غني', 'فقير'], ['قوي', 'ضعيف'], ['قديم', 'جديد'], ['سهل', 'صعب'],
        ['قريب', 'بعيد'], ['فتح', 'قفل'], ['ضحك', 'بكى'], ['فوق', 'تحت'], ['ليل', 'نهار'],
        ['حلو', 'وحش'], ['كثير', 'قليل'], ['واسع', 'ضيق'], ['سعيد', 'زعلان'], ['أول', 'آخر']
      ];
      let score, round;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const qEl = el('div', 'big', '');
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function make() {
        const p = PAIRS[host.rnd(PAIRS.length)];
        const flip = Math.random() < 0.5;
        const word = flip ? p[1] : p[0], ans = flip ? p[0] : p[1];
        const others = [];
        while (others.length < 3) {
          const q = PAIRS[host.rnd(PAIRS.length)];
          const cand = q[host.rnd(2)];
          if (cand !== ans && cand !== word && others.indexOf(cand) < 0) others.push(cand);
        }
        top.innerHTML = '<span class="pill">سؤال <b>' + round + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
        qEl.textContent = 'عكس «' + word + '»';
        choices.innerHTML = '';
        host.shuffle(others.concat([ans])).forEach(o => {
          const b = el('button', 'btn ghost', o);
          b.style.padding = '14px'; b.style.fontSize = '18px';
          b.addEventListener('click', () => {
            if (o === ans) { score++; round++; host.sound.ok(); b.style.background = 'rgba(34,197,94,.4)'; setTimeout(make, 300); }
            else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
          });
          choices.appendChild(b);
        });
      }
      score = 0; round = 1; make();
      return { destroy() {} };
    }
  });

  /* ============ 4. مرادف ============ */
  A.register({
    id: 'synonyms', name: 'مرادف', em: '🟰', tag: 'ذكاء', cats: ['words', 'brain'],
    desc: 'اختار الكلمة اللي ليها نفس المعنى', keywords: 'synonyms مرادفات',
    start(host) {
      const PAIRS = [
        ['سعيد', 'فرحان'], ['جميل', 'حلو'], ['كبير', 'ضخم'], ['سريع', 'سريع الحركة'],
        ['ذكي', 'فطين'], ['شجاع', 'جسور'], ['صعب', 'عسير'], ['كثير', 'كتير'],
        ['بيت', 'منزل'], ['طريق', 'شارع'], ['سيارة', 'عربية'], ['طعام', 'أكل'],
        ['ماء', 'مياه'], ['ولد', 'صبي'], ['بنت', 'فتاة'], ['عمل', 'شغل']
      ];
      const ALL = PAIRS.reduce((a, p) => a.concat(p), []);
      let score, round;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const qEl = el('div', 'big', '');
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function make() {
        const p = PAIRS[host.rnd(PAIRS.length)];
        const flip = Math.random() < 0.5;
        const word = flip ? p[1] : p[0], ans = flip ? p[0] : p[1];
        const others = [];
        while (others.length < 3) {
          const cand = ALL[host.rnd(ALL.length)];
          if (cand !== ans && cand !== word && others.indexOf(cand) < 0) others.push(cand);
        }
        top.innerHTML = '<span class="pill">سؤال <b>' + round + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
        qEl.textContent = 'مرادف «' + word + '»';
        choices.innerHTML = '';
        host.shuffle(others.concat([ans])).forEach(o => {
          const b = el('button', 'btn ghost', o);
          b.style.padding = '14px'; b.style.fontSize = '18px';
          b.addEventListener('click', () => {
            if (o === ans) { score++; round++; host.sound.ok(); b.style.background = 'rgba(34,197,94,.4)'; setTimeout(make, 300); }
            else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
          });
          choices.appendChild(b);
        });
      }
      score = 0; round = 1; make();
      return { destroy() {} };
    }
  });
})();
