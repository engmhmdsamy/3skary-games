/* سرعة وأركيد: جدول الضرب · اضرب الخلد · البالونات · الجري · النطة */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. جدول الضرب ============ */
  A.register({
    id: 'times', name: 'جدول الضرب', em: '✖️', tag: 'سرعة', cats: ['brain', 'arcade'],
    desc: 'حلّ أكبر عدد ضرب في ٦٠ ثانية', keywords: 'multiplication ضرب',
    start(host) {
      let a, b, ans, score, left, over, timer;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const qEl = el('div', 'big', '');
      qEl.style.fontSize = '11vmin';
      const choices = el('div', 'pad');
      choices.style.gridTemplateColumns = 'repeat(2,1fr)';
      wrap.appendChild(top); wrap.appendChild(qEl); wrap.appendChild(choices);
      host.root.appendChild(wrap);
      function newQ() {
        a = 2 + host.rnd(11); b = 2 + host.rnd(11); ans = a * b;
        qEl.textContent = a + ' × ' + b;
        const opts = [ans];
        while (opts.length < 4) {
          const v = a * (2 + host.rnd(11)) + (host.rnd(3) - 1);
          if (v > 0 && opts.indexOf(v) < 0) opts.push(v);
        }
        choices.innerHTML = '';
        host.shuffle(opts).forEach(v => {
          const btn = el('button', 'btn ghost', String(v));
          btn.style.fontSize = '5vmin'; btn.style.padding = '14px';
          btn.addEventListener('click', () => {
            if (over) return;
            if (v === ans) { score++; host.sound.ok(); btn.style.background = 'rgba(34,197,94,.4)'; newQ(); }
            else { host.sound.bad(); btn.style.background = 'rgba(239,68,68,.4)'; }
            paint();
          });
          choices.appendChild(btn);
        });
      }
      function paint() {
        top.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span><span class="pill">وقت: <b>' + left + '</b></span>';
      }
      function start() {
        score = 0; left = 60; over = false;
        paint(); newQ();
        clearInterval(timer);
        timer = setInterval(() => {
          left--; paint();
          if (left <= 0) {
            clearInterval(timer); over = true;
            host.setBest(score);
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

  /* ============ 2. اضرب الخلد ============ */
  A.register({
    id: 'whack', name: 'اضرب الخلد', em: '🐹', tag: 'سرعة', cats: ['arcade', 'solo'],
    desc: '٣٠ ثانية — اضرب الخلد بأسرع ما تقدر', keywords: 'whack mole خلد',
    start(host) {
      let score, left, over, active, timer, tick;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const board = el('div', 'board');
      board.style.gridTemplateColumns = 'repeat(3,1fr)';
      board.style.gap = '8px';
      wrap.appendChild(top); wrap.appendChild(board);
      host.root.appendChild(wrap);
      const holes = [];
      const r0 = host.root.getBoundingClientRect();
      const size = Math.max(150, Math.min(r0.width - 16, r0.height - 120));
      board.style.width = size + 'px'; board.style.height = size + 'px';
      for (let i = 0; i < 9; i++) {
        const h = el('div', 'cell');
        h.style.borderRadius = '16px';
        h.style.fontSize = '7vmin';
        h.addEventListener('click', () => hit(i));
        holes.push(h); board.appendChild(h);
      }
      function paint() {
        top.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span><span class="pill">وقت: <b>' + left + '</b></span>';
        holes.forEach((h, i) => {
          h.textContent = i === active ? '🐹' : '';
          h.style.background = i === active ? 'rgba(255,209,102,.25)' : '#18213f';
        });
      }
      function hit(i) {
        if (over) return;
        if (i === active) { score++; host.sound.ok(); active = -1; paint(); }
        else host.sound.bad();
      }
      function start() {
        score = 0; left = 30; over = false; active = -1;
        clearInterval(timer); clearInterval(tick);
        paint();
        timer = setInterval(() => {
          left--; paint();
          if (left <= 0) {
            over = true; clearInterval(timer); clearInterval(tick);
            host.setBest(score); host.sound.lose();
            top.innerHTML = '<span class="pill">خلص الوقت — نقاطك <b>' + score + '</b></span>';
            const b = el('button', 'btn', 'العب تاني'); b.addEventListener('click', start); wrap.appendChild(b);
          }
        }, 1000);
        tick = setInterval(() => { if (!over) { active = host.rnd(9); paint(); } }, 750);
      }
      start();
      return { destroy() { clearInterval(timer); clearInterval(tick); } };
    }
  });

  /* ============ 3. البالونات ============ */
  A.register({
    id: 'balloons', name: 'البالونات', em: '🎈', tag: 'فردية', cats: ['arcade', 'solo'],
    desc: 'فرقع البالونات قبل ما تهرب', keywords: 'balloons بالون',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      const COL = ['#e5484d', '#f5c518', '#30a46c', '#3d7bff', '#a855f7'];
      let items, score, lives, over, spawnT, t;
      function reset() { items = []; score = 0; lives = 3; over = false; spawnT = 0; t = 0; }
      g.cv.addEventListener('touchstart', e => {
        if (over) { reset(); return; }
        const p = g.pos(e);
        for (let i = items.length - 1; i >= 0; i--) {
          const b = items[i];
          if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 8) {
            items.splice(i, 1); score++; host.sound.ok(); return;
          }
        }
        host.sound.bad();
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('mousedown', e => {
        if (over) { reset(); return; }
        const p = g.pos(e);
        for (let i = items.length - 1; i >= 0; i--) {
          const b = items[i];
          if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 8) { items.splice(i, 1); score++; host.sound.ok(); return; }
        }
      });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          t += dt; spawnT += dt;
          if (spawnT > Math.max(0.3, 0.8 - t * 0.03)) {
            spawnT = 0;
            items.push({ x: 30 + host.rnd(W - 60), y: H + 20, r: 16 + host.rnd(8), v: 55 + t * 6 + host.rnd(30), col: COL[host.rnd(COL.length)] });
          }
          items.forEach(b => b.y -= b.v * dt);
          items = items.filter(b => {
            if (b.y < -30) { lives--; host.sound.bad(); return false; }
            return true;
          });
          if (lives <= 0) { over = true; host.sound.lose(); host.setBest(score); }
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        items.forEach(b => {
          c.fillStyle = b.col;
          c.beginPath(); c.ellipse(b.x, b.y, b.r * 0.85, b.r, 0, 0, 7); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(b.x, b.y + b.r); c.lineTo(b.x, b.y + b.r + 14); c.stroke();
        });
        c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left';
        c.fillText('🎈 ' + score, 10, 26);
        c.textAlign = 'right'; c.fillStyle = '#ff8080'; c.font = '14px system-ui';
        c.fillText('❤️'.repeat(Math.max(0, lives)), W - 10, 24);
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خلصت!', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('فرقعت ' + score + ' · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 4. الجري ============ */
  A.register({
    id: 'runner', name: 'الجري', em: '🏃', tag: 'فردية', cats: ['arcade', 'solo'],
    desc: 'انط على العوائق واجري أطول مسافة', keywords: 'runner endless',
    start(host) {
      const W = 320, H = 420, GROUND = H - 60;
      const g = host.canvas(W, H);
      let py, vy, obs, score, over, t, spawnT, jumping;
      function reset() { py = 0; vy = 0; obs = []; score = 0; over = false; t = 0; spawnT = 0; jumping = false; }
      function jump() {
        if (over) { reset(); return; }
        if (py <= 0.5) { vy = -430; jumping = true; host.sound.tap(); }
      }
      g.cv.addEventListener('touchstart', e => { jump(); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousedown', jump);
      host.keys({ ' ': jump, ArrowUp: jump });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          t += dt;
          vy += 1300 * dt;
          py += vy * dt;
          if (py > 0) { py = 0; vy = 0; jumping = false; }
          score = Math.floor(t * 10);
          spawnT += dt;
          if (spawnT > Math.max(0.55, 1.1 - t * 0.03)) {
            spawnT = 0;
            const h = 22 + host.rnd(18);
            obs.push({ x: W + 20, w: 18 + host.rnd(16), h });
          }
          obs.forEach(o => o.x -= (160 + t * 10) * dt);
          obs = obs.filter(o => {
            const hit = o.x < 70 && o.x + o.w > 40 && (-py) < o.h;
            if (hit) { over = true; host.sound.lose(); host.setBest(score); }
            return o.x > -40;
          });
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#1b2444'; c.fillRect(0, GROUND, W, H - GROUND);
        obs.forEach(o => { c.fillStyle = '#ff5d8f'; c.fillRect(o.x, GROUND - o.h, o.w, o.h); });
        c.fillStyle = '#5ee7ff';
        c.beginPath(); c.arc(55, GROUND - 16 + py, 15, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 20px system-ui'; c.textAlign = 'left';
        c.fillText(String(score), 10, 30);
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خبطت!', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('نقاطك ' + score + ' · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 5. النطة ============ */
  A.register({
    id: 'jumper', name: 'النطة', em: '🦘', tag: 'فردية', cats: ['arcade', 'solo'],
    desc: 'انط على المنصات واطلع لفوق', keywords: 'jump platforms',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      let px, py, vy, plats, over, camY, score;
      function reset() {
        px = W / 2; py = H - 80; vy = -420; camY = 0; score = 0; over = false;
        plats = [];
        for (let i = 0; i < 7; i++) plats.push({ x: host.rnd(W - 70), y: H - 40 - i * 60, w: 62 });
      }
      g.cv.addEventListener('touchmove', e => { const p = g.pos(e); px = Math.max(18, Math.min(W - 18, p.x)); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousemove', e => { const p = g.pos(e); px = Math.max(18, Math.min(W - 18, p.x)); });
      g.cv.addEventListener('click', () => { if (over) reset(); });
      host.keys({ ArrowLeft: () => px = Math.max(18, px - 24), ArrowRight: () => px = Math.min(W - 18, px + 24) });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          vy += 1400 * dt;
          py += vy * dt;
          // تصادم مع المنصات وانت نازل
          if (vy > 0) {
            plats.forEach(p => {
              if (Math.abs(px - (p.x + p.w / 2)) < p.w / 2 + 8 && Math.abs(py - p.y) < 14 && vy > 0) {
                vy = -520; score += 5; host.sound.tap();
              }
            });
          }
          // الكاميرا تطلع مع اللاعب
          if (py < H / 2.4) { const d = H / 2.4 - py; camY += d; py += d; plats.forEach(p => p.y += d); }
          // منصات جديدة فوق
          while (plats.length < 9) {
            const topY = Math.min.apply(null, plats.map(p => p.y));
            plats.push({ x: host.rnd(W - 70), y: topY - 62, w: 62 });
          }
          plats = plats.filter(p => p.y < H + 60);
          if (py > H + 40) { over = true; host.sound.lose(); host.setBest(score); }
          score += dt * 2;
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        plats.forEach(p => {
          c.fillStyle = '#8ef0a0';
          c.beginPath(); c.roundRect(p.x, p.y, p.w, 10, 5); c.fill();
        });
        c.fillStyle = '#ffd166';
        c.beginPath(); c.arc(px, py, 13, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left';
        c.fillText(String(Math.floor(score)), 10, 28);
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('وقعت!', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('طلعت ' + Math.floor(score) + ' · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });
})();
