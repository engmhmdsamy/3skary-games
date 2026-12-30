/* أسئلة ٦: مصر · علوم · أكلات · عواصم أوروبا */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  function quizGame(id, name, em, desc, keywords, gen, count) {
    A.register({
      id, name, em, tag: 'ذكاء', cats: ['brain'], desc, keywords,
      start(host) {
        let score, i, cur;
        const total = count || 10;
        const wrap = el('div', 'wrap');
        const top = el('div', 'row');
        const qEl = el('div', 'big', '');
        qEl.style.fontSize = '20px'; qEl.style.lineHeight = '1.8'; qEl.style.textAlign = 'center';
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
              i++; setTimeout(next, 300);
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

  const EGYPT = [
    ['النهر اللي يمر بمصر؟', 'النيل', ['الفرات', 'الأمازون', 'الدانوب']],
    ['عدد محافظات مصر؟', '27', ['25', '30', '22']],
    ['أطول مبنى في مصر؟', 'برج القاهرة', ['برج خليفة', 'أهرامات الجيزة', 'قصر عابدين']],
    ['مين اللي بنى السد العالي؟', 'مصر بمساعدة السوفييت', ['فرنسا', 'أمريكا', 'بريطانيا']],
    ['البحر اللي في شمال مصر؟', 'البحر المتوسط', ['البحر الأحمر', 'البحر الأسود', 'بحر قزوين']],
    ['المدينة اللي فيها قناة السويس؟', 'الإسماعيلية', ['أسوان', 'المنصورة', 'طنطا']],
    ['عملة مصر؟', 'الجنيه المصري', ['الريال', 'الدينار', 'الدرهم']],
    ['أكبر مدينة في مصر؟', 'القاهرة', ['الإسكندرية', 'الجيزة', 'المنصورة']],
    ['المتحف المصري القديم في؟', 'التحرير', ['الجيزة', 'أسوان', 'الأقصر']],
    ['أشهر أكلة مصرية؟', 'الكشري', ['الكسكس', 'المنسف', 'المقلوبة']],
    ['اللي بيحرس الأهرامات؟', 'أبو الهول', ['رمسيس', 'توت عنخ آمون', 'كليوباترا']],
    ['البحر اللي في شرق مصر؟', 'البحر الأحمر', ['المتوسط', 'الإيجي', 'الأدرياتيكي']]
  ];
  quizGame('egyptquiz', 'أسئلة عن مصر', '🇪🇬', 'معلومات عن مصر — تعرفها كلها؟', 'egypt مصر', host => {
    const q = EGYPT[host.rnd(EGYPT.length)];
    return { q: q[0], options: q[2].concat([q[1]]), ans: q[1] };
  }, 10);

  const SCIENCE = [
    ['الكوكب اللي أقرب للشمس؟', 'عطارد', ['الزهرة', 'الأرض', 'المريخ']],
    ['الماء بيتجمد عند كام درجة؟', '0', ['100', '10', '-10']],
    ['أكبر عضو في جسم الإنسان؟', 'الجلد', ['الكبد', 'القلب', 'المخ']],
    ['كم عظمة في جسم الإنسان البالغ؟', '206', ['150', '300', '180']],
    ['الغاز اللي النبات بياخده؟', 'ثاني أكسيد الكربون', ['الأكسجين', 'النيتروجين', 'الهيدروجين']],
    ['سرعة الضوء تقريبًا كام؟', '300 ألف كم/ث', ['100 ألف كم/ث', '3 مليون كم/ث', '1000 كم/ث']],
    ['أكبر كوكب في المجموعة الشمسية؟', 'المشتري', ['زحل', 'الأرض', 'أورانوس']],
    ['عدد أسنان الإنسان البالغ؟', '32', ['28', '36', '30']],
    ['الكهرباء بتقاس بوحدة؟', 'فولت', ['كيلو', 'لتر', 'متر']],
    ['الحاجة اللي بتجذب الحديد؟', 'المغناطيس', ['الزجاج', 'الخشب', 'الماء']],
    ['الجهاز اللي بيضخ الدم؟', 'القلب', ['الكبد', 'الرئة', 'المعدة']],
    ['المعدن السائل في درجة حرارة الغرفة؟', 'الزئبق', ['الحديد', 'الذهب', 'النحاس']]
  ];
  quizGame('sciencequiz', 'أسئلة علوم', '🔬', 'علوم وطبيعة', 'science علوم', host => {
    const q = SCIENCE[host.rnd(SCIENCE.length)];
    return { q: q[0], options: q[2].concat([q[1]]), ans: q[1] };
  }, 10);

  const FOOD = [
    ['الكشري بيتعمل من إيه؟', 'رز وعدس ومكرونة', ['رز وسمك', 'لحمة وخضار', 'مكرونة وجبنة']],
    ['الحمص والمية الطحينة بيعملوا إيه؟', 'حمام', ['طحينة', 'بابا غنوج', 'فتة']],
    ['الفلافل بتتعمل من إيه؟', 'فول مدشوش', ['لحمة', 'دقيق بس', 'جبنة']],
    ['المكرونة الإيطالية اسمها إيه بالإنجليزي؟', 'Pasta', ['Pizza', 'Rice', 'Bread']],
    ['الحلو اللي بيتعمل في رمضان بالقشطة؟', 'كنافة', ['بسبوسة', 'كعك', 'غريبة']],
    ['الفاكهة الصفرا اللي بتقشر بسهولة؟', 'الموز', ['التفاح', 'العنب', 'البرتقال']],
    ['الشاي بيتزرع في؟', 'أوراق الشاي', ['بذور', 'جذور', 'لحاء']],
    ['الحاجة اللي بتخلي العيش ينتفخ؟', 'الخميرة', ['السكر', 'الملح', 'الزيت']],
    ['الأكلة المصرية اللي فيها ورق عنب؟', 'محشي', ['فتة', 'مسقعة', 'بامية']],
    ['الزيت اللي بيطلع من الزيتون؟', 'زيت الزيتون', ['زيت الذرة', 'زيت عباد الشمس', 'سمن']]
  ];
  quizGame('foodquiz', 'أسئلة الأكل', '🍽️', 'أكلات ومطبخ', 'food أكل', host => {
    const q = FOOD[host.rnd(FOOD.length)];
    return { q: q[0], options: q[2].concat([q[1]]), ans: q[1] };
  }, 10);

  const EUR = [
    ['إيطاليا', 'روما'], ['ألمانيا', 'برلين'], ['فرنسا', 'باريس'], ['إسبانيا', 'مدريد'],
    ['بريطانيا', 'لندن'], ['اليونان', 'أثينا'], ['البرتغال', 'لشبونة'], ['هولندا', 'أمستردام'],
    ['بلجيكا', 'بروكسل'], ['السويد', 'ستوكهولم'], ['النرويج', 'أوسلو'], ['الدنمارك', 'كوبنهاجن'],
    ['النمسا', 'فيينا'], ['سويسرا', 'برن'], ['بولندا', 'وارسو'], ['روسيا', 'موسكو']
  ];
  quizGame('capitalseurope', 'عواصم أوروبا', '🏰', 'عاصمة البلد الأوروبي إيه؟', 'europe capitals أوروبا', host => {
    const c = EUR[host.rnd(EUR.length)];
    const others = [];
    while (others.length < 3) {
      const o = EUR[host.rnd(EUR.length)][1];
      if (o !== c[1] && others.indexOf(o) < 0) others.push(o);
    }
    return { q: 'عاصمة <b>' + c[0] + '</b>؟', options: others.concat([c[1]]), ans: c[1] };
  }, 10);
})();
