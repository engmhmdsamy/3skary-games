/* أسئلة سريعة: خمّن العلم · عواصم البلدان · خمّن الحيوان */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  function runner(host, gen, opts) {
    let score, i, total, cur;
    const wrap = el('div', 'wrap');
    const top = el('div', 'row');
    const qEl = el('div', 'big', '');
    qEl.style.fontSize = (opts && opts.big ? '14vmin' : '20px');
    qEl.style.lineHeight = '1.7';
    qEl.style.textAlign = 'center';
    const choices = el('div', 'pad');
    choices.style.gridTemplateColumns = 'repeat(1,1fr)';
    wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
    host.root.appendChild(wrap);
    function start() { score = 0; i = 0; total = (opts && opts.count) || 10; next(); }
    function next() {
      if (i >= total) return end();
      cur = gen();
      top.innerHTML = '<span class="pill">سؤال <b>' + (i + 1) + '/' + total + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
      qEl.innerHTML = cur.q;
      choices.innerHTML = '';
      host.shuffle(cur.options.slice()).forEach(o => {
        const b = el('button', 'btn ghost', o);
        b.style.padding = '13px'; b.style.fontSize = '16px';
        b.addEventListener('click', () => {
          if (o === cur.ans) { score++; host.sound.ok(); b.style.background = 'rgba(34,197,94,.4)'; }
          else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
          i++; setTimeout(next, 330);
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
  }
  function pick(arr, n) { return host_shuffle(arr.slice()).slice(0, n); }
  let host_shuffle = a => a;

  const FLAGS = [
    ['🇪🇬', 'مصر'], ['🇸🇦', 'السعودية'], ['🇦🇪', 'الإمارات'], ['🇰🇼', 'الكويت'], ['🇶🇦', 'قطر'],
    ['🇯🇴', 'الأردن'], ['🇱🇧', 'لبنان'], ['🇲🇦', 'المغرب'], ['🇩🇿', 'الجزائر'], ['🇹🇳', 'تونس'],
    ['🇱🇾', 'ليبيا'], ['🇸🇩', 'السودان'], ['🇮🇶', 'العراق'], ['🇸🇾', 'سوريا'], ['🇾🇪', 'اليمن'],
    ['🇹🇷', 'تركيا'], ['🇫🇷', 'فرنسا'], ['🇩🇪', 'ألمانيا'], ['🇮🇹', 'إيطاليا'], ['🇬🇧', 'بريطانيا'],
    ['🇺🇸', 'أمريكا'], ['🇧🇷', 'البرازيل'], ['🇯🇵', 'اليابان'], ['🇨🇳', 'الصين'], ['🇮🇳', 'الهند'],
    ['🇪🇸', 'إسبانيا'], ['🇷🇺', 'روسيا'], ['🇨🇦', 'كندا'], ['🇦🇺', 'أستراليا'], ['🇳🇱', 'هولندا']
  ];
  const CAPS = [
    ['مصر', 'القاهرة'], ['السعودية', 'الرياض'], ['الإمارات', 'أبوظبي'], ['الكويت', 'الكويت'],
    ['قطر', 'الدوحة'], ['الأردن', 'عمّان'], ['لبنان', 'بيروت'], ['المغرب', 'الرباط'],
    ['الجزائر', 'الجزائر'], ['تونس', 'تونس'], ['ليبيا', 'طرابلس'], ['السودان', 'الخرطوم'],
    ['العراق', 'بغداد'], ['سوريا', 'دمشق'], ['اليمن', 'صنعاء'], ['تركيا', 'أنقرة'],
    ['فرنسا', 'باريس'], ['ألمانيا', 'برلين'], ['إيطاليا', 'روما'], ['بريطانيا', 'لندن'],
    ['أمريكا', 'واشنطن'], ['اليابان', 'طوكيو'], ['الصين', 'بكين'], ['الهند', 'نيودلهي'],
    ['إسبانيا', 'مدريد'], ['روسيا', 'موسكو'], ['كندا', 'أوتاوا'], ['البرازيل', 'برازيليا']
  ];
  const ANIMALS = [
    ['حيوان أليف بيقول مياو وبيحب السمك', 'القطة'],
    ['أكبر حيوان على الأرض وبيرشح مية من خرطومه', 'الفيل'],
    ['ملك الغابة وبيزأر', 'الأسد'],
    ['بيسافر الصحرا وشايل حدبتين', 'الجمل'],
    ['أسرع حيوان بري وبيلحقه نمش', 'الفهد'],
    ['بينام معلق على الشجرة وشغله بيطلع', 'القرد'],
    ['حيوان بحري كبير وبيرشح مية من فتحة فوق راسه', 'الحوت'],
    ['بينط في الحشيش وودانه طويلة وبيبني بيت تحت الأرض', 'الأرنب'],
    ['بيطير في الليل وبينام في النهار', 'البومة'],
    ['بيتحرك ببطء وشايل بيته على ظهره', 'السلحفاة'],
    ['حشرة بتعمل العسل', 'النحلة'],
    ['حيوان بيقول موو وبيإدّي لبن', 'البقرة'],
    ['بيحب الموز وبينط بين الأغصان', 'القرد'],
    ['أكبر حيوان في البحر وأشرسها', 'القرش'],
    ['بيمشي على أربعة وبعدين يبقى ضفدع', 'الضفدع']
  ];

  A.register({
    id: 'flags', name: 'خمّن العلم', em: '🏳️', tag: 'ذكاء', cats: ['brain'],
    desc: 'شوف العلم وقول البلد', keywords: 'flags أعلام',
    start(host) {
      host_shuffle = host.shuffle;
      runner(host, () => {
        const f = FLAGS[host.rnd(FLAGS.length)];
        const others = [];
        while (others.length < 3) {
          const o = FLAGS[host.rnd(FLAGS.length)][1];
          if (o !== f[1] && others.indexOf(o) < 0) others.push(o);
        }
        return { q: '<div style="font-size:16vmin;line-height:1">' + f[0] + '</div>', options: others.concat([f[1]]), ans: f[1] };
      }, { count: 10 });
      return { destroy() {} };
    }
  });

  A.register({
    id: 'capitals', name: 'عواصم البلدان', em: '🌍', tag: 'ذكاء', cats: ['brain'],
    desc: 'عاصمة البلد دي إيه؟', keywords: 'capitals عواصم',
    start(host) {
      host_shuffle = host.shuffle;
      runner(host, () => {
        const c = CAPS[host.rnd(CAPS.length)];
        const others = [];
        while (others.length < 3) {
          const o = CAPS[host.rnd(CAPS.length)][1];
          if (o !== c[1] && others.indexOf(o) < 0) others.push(o);
        }
        return { q: 'عاصمة <b>' + c[0] + '</b> إيه؟', options: others.concat([c[1]]), ans: c[1] };
      }, { count: 10 });
      return { destroy() {} };
    }
  });

  A.register({
    id: 'animalquiz', name: 'خمّن الحيوان', em: '🐾', tag: 'ذكاء', cats: ['brain'],
    desc: 'من الوصف اعرف الحيوان', keywords: 'animals حيوانات',
    start(host) {
      host_shuffle = host.shuffle;
      runner(host, () => {
        const a = ANIMALS[host.rnd(ANIMALS.length)];
        const others = [];
        while (others.length < 3) {
          const o = ANIMALS[host.rnd(ANIMALS.length)][1];
          if (o !== a[1] && others.indexOf(o) < 0) others.push(o);
        }
        return { q: a[0], options: others.concat([a[1]]), ans: a[1] };
      }, { count: 10 });
      return { destroy() {} };
    }
  });
})();
