/* إضافات: سلسلة الكلمات · كرة السلة */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. سلسلة الكلمات ============ */
  A.register({
    id: 'wordchain', name: 'سلسلة الكلمات', em: '⛓️', tag: 'ذكاء', cats: ['words', 'brain'],
    desc: 'كل كلمة تبدأ بآخر حرف اللي قبلها', keywords: 'word chain كلمات',
    start(host) {
      const WORDS = ('كتاب باب بيت تفاح حليب بحر رمل ليمون نور ربيع عسل ليل لعب بقرة ورقة سمك كوب بطة تمر رمان نجم مفتاح حصان نهر رأس سفينة نخلة هلال لسان نحلة هاتف فراشة شمس سماء أرض ضوء وجه هدهد دجاجة ثلج جبل لوز زيت تاج جسر رغيف فنجان نار ريش شاي ياسمين نعناع غزال لؤلؤ وردة دب بوم مدرسة ماء أذن نافذة هرم ميزان').split(' ').filter(Boolean);
        const byFirst = {};
      WORDS.forEach(w => { const k = w[0]; (byFirst[k] = byFirst[k] || []).push(w); });
      let chain, round, score, over;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const show = el('div', 'big', '');
      show.style.fontSize = '9vmin';
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(show); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function lastLetter(w) { return w[w.length - 1]; }
      function next() {
        const prev = chain[chain.length - 1];
        const key = lastLetter(prev);
        const pool = (byFirst[key] || []).filter(w => chain.indexOf(w) < 0);
        if (!pool.length) {
          // لو مفيش كلمة تبدأ بالحرف ده، ابدأ سلسلة جديدة
          const w = WORDS[host.rnd(WORDS.length)];
          chain.push(w);
          return next();
        }
        const ans = pool[host.rnd(pool.length)];
        const others = [];
        while (others.length < 3) {
          const w = WORDS[host.rnd(WORDS.length)];
          if (w[0] !== key && others.indexOf(w) < 0 && w !== ans) others.push(w);
        }
        top.innerHTML = '<span class="pill">جولة <b>' + round + '</b></span><span class="pill">نقاط: <b>' + score + '</b></span>';
        show.innerHTML = 'آخر كلمة: <b>' + prev + '</b><div style="font-size:4vmin;color:#8e9cc0;margin-top:6px">الكلمة الجاية تبدأ بـ «' + key + '»</div>';
        choices.innerHTML = '';
        host.shuffle(others.concat([ans])).forEach(o => {
          const b = el('button', 'btn ghost', o);
          b.style.padding = '14px'; b.style.fontSize = '17px';
          b.addEventListener('click', () => {
            if (o === ans) {
              score++; round++; chain.push(ans); host.sound.ok();
              b.style.background = 'rgba(34,197,94,.4)';
              if (round > 10) return end();
              setTimeout(next, 320);
            } else { host.sound.bad(); b.style.background = 'rgba(239,68,68,.4)'; }
          });
          choices.appendChild(b);
        });
      }
      function end() {
        top.innerHTML = '';
        show.textContent = 'خلصت السلسلة — ' + score + ' من 10 🎉';
        choices.innerHTML = '';
        const b = el('button', 'btn', 'العب تاني'); b.addEventListener('click', reset); choices.appendChild(b);
        host.sound.win();
      }
      function reset() {
        chain = [WORDS[host.rnd(WORDS.length)]];
        round = 1; score = 0; over = false;
        next();
      }
      reset();
      return { destroy() {} };
    }
  });

  /* ============ 2. كرة السلة ============ */
  A.register({
    id: 'basketball', name: 'كرة السلة', em: '🏀', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'اسحب وارمى الكورة في السلة — ١٠ رميات', keywords: 'basketball كرة سلة',
    start(host) {
      const W = 320, H = 470;
      const g = host.canvas(W, H);
      let ball, hoop, dragging, dragStart, shots, score, over, flying, scored;
      const wrap = el('div', 'wrap');
      const info = el('div', 'row');
      wrap.appendChild(info);
      host.root.appendChild(wrap);
      function reset() {
        hoop = { x: W - 90, y: 120, w: 62, h: 8 };
        newBall();
        shots = 10; score = 0; over = false; flying = false; dragging = false; scored = false;
      }
      function newBall() {
        ball = { x: 60, y: H - 60, vx: 0, vy: 0, r: 13 };
        flying = false; scored = false;
      }
      function shoot(vx, vy) {
        if (shots <= 0 || flying) return;
        ball.vx = vx; ball.vy = vy;
        flying = true; shots--;
        host.sound.tap();
      }
      g.cv.addEventListener('touchstart', e => {
        if (over) { reset(); return; }
        if (flying) return;
        const p = g.pos(e);
        dragging = true; dragStart = p;
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('touchend', e => {
        if (!dragging) return;
        dragging = false;
        const t = e.changedTouches[0];
        const r = g.cv.getBoundingClientRect();
        const x = (t.clientX - r.left) * (W / r.width), y = (t.clientY - r.top) * (H / r.height);
        const dx = (x - dragStart.x) * 3.2, dy = (y - dragStart.y) * 3.2;
        if (dy > -60) { host.toast('اسحب لفوق عشان ترمي'); return; }
        shoot(dx, dy);
      }, { passive: true });
      g.cv.addEventListener('click', () => { if (over) reset(); });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (flying) {
          ball.vy += 620 * dt;
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.x < ball.r) { ball.x = ball.r; ball.vx = -ball.vx * 0.7; }
          if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -ball.vx * 0.7; }
          // دخول السلة
          if (!scored && ball.vy > 0 && Math.abs(ball.x - (hoop.x + hoop.w / 2)) < hoop.w / 2 && ball.y > hoop.y - 4 && ball.y < hoop.y + 14) {
            scored = true; score++; host.sound.win();
          }
          if (ball.y > H + 40) {
            newBall();
            if (shots <= 0) { over = true; host.sound.lose(); }
          }
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        // أرضية
        c.fillStyle = '#16203a'; c.fillRect(0, H - 30, W, 30);
        // لوحة + سلة
        c.fillStyle = '#e9eeff'; c.fillRect(hoop.x + hoop.w - 6, hoop.y - 46, 6, 52);
        c.strokeStyle = '#ff9f68'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(hoop.x, hoop.y); c.lineTo(hoop.x + hoop.w, hoop.y); c.stroke();
        c.lineWidth = 1;
        c.strokeStyle = 'rgba(255,255,255,.35)';
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.moveTo(hoop.x + i * (hoop.w / 4), hoop.y);
          c.lineTo(hoop.x + hoop.w / 2 + (i - 2) * 6, hoop.y + 24);
          c.stroke();
        }
        // كرة
        c.fillStyle = '#f97316';
        c.beginPath(); c.arc(ball.x, ball.y, ball.r, 0, 7); c.fill();
        c.strokeStyle = 'rgba(0,0,0,.35)';
        c.beginPath(); c.arc(ball.x, ball.y, ball.r, 0, 7); c.stroke();
        if (dragging && dragStart) {
          c.strokeStyle = 'rgba(0,210,255,.7)';
          c.beginPath(); c.moveTo(ball.x, ball.y); c.lineTo(dragStart.x, dragStart.y); c.stroke();
        }
        c.fillStyle = '#fff'; c.font = 'bold 20px system-ui'; c.textAlign = 'left';
        c.fillText('🏀 ' + score, 12, 30);
        c.textAlign = 'right'; c.fillStyle = '#9ecbff'; c.font = '15px system-ui';
        c.fillText('رميات: ' + shots, W - 12, 30);
        if (over) {
          c.fillStyle = 'rgba(6,10,22,.82)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خلصت الرميات', W / 2, H / 2 - 16);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('جبت ' + score + ' من 10 · دوس عشان تلعب تاني', W / 2, H / 2 + 18);
        }
        info.innerHTML = '<span class="pill">اسحب من الكورة لفوق وارمى</span>';
      });
      return { destroy() {} };
    }
  });
})();
