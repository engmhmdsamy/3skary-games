/* أسئلة ٥: رياضة · معالم · خلط الألوان · معنى الكلمة · الحرف الناقص */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  function quizGame(id, name, em, desc, keywords, gen, count, big) {
    A.register({
      id, name, em, tag: 'ذكاء', cats: ['brain'], desc, keywords,
      start(host) {
        let score, i, cur;
        const total = count || 10;
        const wrap = el('div', 'wrap');
        const top = el('div', 'row');
        const qEl = el('div', 'big', '');
        qEl.style.fontSize = big ? '13vmin' : '21px';
        qEl.style.lineHeight = '1.8'; qEl.style.textAlign = 'center';
        const choices = el('div', 'pad');
        choices.style.gridTemplateColumns = 'repeat(1,1fr)';
        wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
        host.root.appendChild(wrap);
        function start() { score = 0; i = 0; next(); }
        function next() {
          if (i >= total) return end();
          cur = gen(host);
          top.innerHTML = '<span class="pill">سؤال <b>' + (i + 1) + '/' + total + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
          qEl.innerHTML = cur.q;
          choices.innerHTML = '';
          host.shuffle(cur.options.slice()).forEach(o => {
            const b = el('button', 'btn ghost', o);
            b.style.padding = '13px'; b.style.fontSize = '16px';
            b.addEventListener('click', () => {
              if (o === cur.ans) { score++; host.sound.ok(); b.style.background = 'rgba(34,197,94,.4)'; }
              else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
              i++; setTimeout(next, 320);
            });
            choices.appendChild(b);
          });
        }
        function end() {
          top.innerHTML = '';
          qEl.textContent = 'خلصت! جبت ' + score + ' من ' + total;
          choices.innerHTML = '';
          const b = el('button', 'btn', 'العب تاني'); b.addEventListener('click', start); choices.appendChild(b);
          if (score >= total * 0.7) host.sound.win(); else host.sound.lose();
        }
        start();
        return { destroy() {} };
      }
    });
  }

  const SPORTS = [
    ['كم لاعب في فريق كرة القدم داخل الملعب؟', '11', ['10', '9', '12']],
    ['كل كام سنة بتتعمل الألعاب الأولمبية؟', '4', ['2', '3', '5']],
    ['كورة السلة بتتلعب بأد إيه؟', 'بالإيد', ['بالرجل', 'بمضرب', 'بعصاية']],
    ['كم شوط في مباراة كرة القدم؟', 'شوطين', ['شوط واحد', '٣ أشواط', '٤ أشواط']],
    ['إيه اسم الملعب اللي بياخد فيه اللاعب كارت أحمر؟', 'طرد', ['إنذار', 'تبديل', 'إصابة']],
    ['كم لاعب في فريق الكرة الطائرة داخل الملعب؟', '6', ['5', '7', '11']],
    ['السباحة بتتلعب في إيه؟', 'حمام سباحة', ['ملعب', 'صالة', 'ملعب رمل']],
    ['كم دقيقة في شوط كرة اليد؟', '30', ['45', '20', '15']],
    ['الماراثون مسافته كام كيلو تقريبًا؟', '42', ['10', '21', '50']],
    ['في التنس، إيه اسم النقطة اللي بعد ٤٠؟', 'نقطة المباراة', ['نقطة التعادل', 'نقطة الحسم', 'نقطة البداية']]
  ];
  quizGame('sportsquiz', 'أسئلة رياضة', '⚽', 'رياضة وقواعد اللعب', 'sports رياضة', host => {
    const s = SPORTS[host.rnd(SPORTS.length)];
    return { q: s[0], options: s[2].concat([s[1]]), ans: s[1] };
  }, 10);

  const LANDMARKS = [
    ['🇪🇬', 'الأهرامات', 'مصر'], ['🗼', 'برج إيفل', 'فرنسا'], ['🗽', 'تمثال الحرية', 'أمريكا'],
    ['🏛️', 'الكولوسيوم', 'إيطاليا'], ['🕌', 'تاج محل', 'الهند'], ['🏯', 'سور الصين العظيم', 'الصين'],
    ['🕋', 'الكعبة', 'السعودية'], ['🌉', 'برج لندن', 'بريطانيا'], ['🏰', 'قصر الحمراء', 'إسبانيا'],
    ['🎡', 'عين لندن', 'بريطانيا'], ['🏟️', 'القلعة', 'سوريا'], ['🛕', 'أنغكور وات', 'كمبوديا']
  ];
  quizGame('landmarks', 'معالم العالم', '🏛️', 'المعلم ده في أي بلد؟', 'landmarks معالم', host => {
    const l = LANDMARKS[host.rnd(LANDMARKS.length)];
    const others = [];
    while (others.length < 3) {
      const o = LANDMARKS[host.rnd(LANDMARKS.length)][2];
      if (o !== l[2] && others.indexOf(o) < 0) others.push(o);
    }
    return { q: '<div style="font-size:13vmin;line-height:1">' + l[0] + '</div>' + l[1], options: others.concat([l[2]]), ans: l[2] };
  }, 10);

  const MIX = [
    ['أحمر + أصفر = ؟', 'برتقالي', ['أخضر', 'بنفسجي', 'بني']],
    ['أزرق + أصفر = ؟', 'أخضر', ['برتقالي', 'وردي', 'رمادي']],
    ['أحمر + أزرق = ؟', 'بنفسجي', ['أخضر', 'بني', 'أصفر']],
    ['أبيض + أسود = ؟', 'رمادي', ['بني', 'وردي', 'أزرق']],
    ['أحمر + أبيض = ؟', 'وردي', ['بني', 'أخضر', 'أزرق']],
    ['أخضر + أحمر = ؟', 'بني', ['وردي', 'سماوي', 'أصفر']]
  ];
  quizGame('colorsmix', 'خلط الألوان', '🎨', 'لو خلطت اللونين هيطلع إيه؟', 'colors ألوان', host => {
    const m = MIX[host.rnd(MIX.length)];
    return { q: m[0], options: m[2].concat([m[1]]), ans: m[1] };
  }, 8);

  const MEANING = [
    ['«مُجتهد» معناها إيه؟', 'بيشتغل بجد', ['بينام كتير', 'غني', 'كسول']],
    ['«سريع» معناها إيه؟', 'بيخلص بسرعة', ['بطيء', 'غبي', 'طويل']],
    ['«شجاع» معناها إيه؟', 'مبيخافش', ['جبان', 'غني', 'كسول']],
    ['«كريم» معناها إيه؟', 'بيحب يدّي', ['بخيل', 'قوي', 'طويل']],
    ['«صبور» معناها إيه؟', 'بيستحمل', ['سريع الغضب', 'خائف', 'ضعيف']],
    ['«ذكي» معناها إيه؟', 'بيفهم بسرعة', ['بطيء', 'غني', 'طويل']],
    ['«أمين» معناها إيه؟', 'محافظ على الأمانة', ['كذاب', 'غني', 'سريع']],
    ['«متفائل» معناها إيه؟', 'بيتوقع الخير', ['بيتوقع الشر', 'زعلان', 'غني']]
  ];
  quizGame('wordmeaning', 'معنى الكلمة', '📚', 'الكلمة دي معناها إيه؟', 'meaning معنى', host => {
    const m = MEANING[host.rnd(MEANING.length)];
    return { q: m[0], options: m[2].concat([m[1]]), ans: m[1] };
  }, 8);

  const MISSING = [
    ['ك__اب', 'ت', ['ب', 'م', 'س'], 'كتاب'],
    ['مدرس__', 'ة', ['ه', 'ا', 'ى'], 'مدرسة'],
    ['شمس', '', ['', 'ة', 'ات'], 'شمس'],
    ['ق__م', 'ل', ['س', 'ب', 'ت'], 'قلم'],
    ['ب__ت', 'ي', ['ا', 'و', 'ن'], 'بيت'],
    ['سيا__ة', 'ر', ['ب', 'ت', 'م'], 'سيارة'],
    ['طا__رة', 'ئ', ['ي', 'ب', 'و'], 'طائرة'],
    ['مفتا__', 'ح', ['ج', 'خ', 'س'], 'مفتاح'],
    ['حا__وب', 'س', ['ش', 'ص', 'ت'], 'حاسوب'],
    ['نج__ة', 'م', ['س', 'ب', 'ت'], 'نجمة']
  ];
  quizGame('missingletter', 'الحرف الناقص', '🔤', 'إيه الحرف اللي يكمل الكلمة؟', 'missing letter', host => {
    const m = MISSING[host.rnd(MISSING.length)];
    if (!m[2][0]) return { q: 'الكلمة كاملة: <b>' + m[3] + '</b>', options: ['ت', 'ة', 'س'], ans: 'ة' };
    return { q: m[0] + ' — الحرف الناقص؟', options: m[2].slice(0, 3).concat([m[1]]), ans: m[1] };
  }, 10);
})();
