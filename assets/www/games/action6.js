/* أكشن ٦: صيد السمك · تحدي ردة الفعل (اتنين) */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. صيد السمك ============ */
  A.register({
    id: 'fishing', name: 'صيد السمك', em: '🎣', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'حرّك السنارة وانزل على السمكة في الوقت الصح', keywords: 'fishing صيد',
    start(host) {
      const W = 320, H = 440;
      const g = host.canvas(W, H);
      let hookX, hookDir, fish, score, left, over, timer, misses;
      function reset() {
        hookX = W / 2; hookDir = 1; fish = []; score = 0; left = 45; over = false; misses = 0;
        for (let i = 0; i < 3; i++) spawn(true);
        clearInterval(timer);
        timer = setInterval(() => {
          left--;
          if (left <= 0) { over = true; clearInterval(timer); host.setBest(score); host.sound.lose(); }
        }, 1000);
      }
      function spawn(any) {
        const size = 18 + host.rnd(14);
        fish.push({ x: host.rnd(W - 60) + 20, y: any ? 80 + host.rnd(H - 200) : -30, vx: (Math.random() < 0.5 ? -1 : 1) * (20 + host.rnd(40)), vy: 18 + host.rnd(22), size, dir: 1 });
      }
      g.cv.addEventListener('touchstart', e => {
        if (over) { reset(); return; }
        const p = g.pos(e);
        // السنارة بتنزل مكان الدوس
        hookX = p.x;
        let hit = -1;
        fish.forEach((f, i) => { if (Math.abs(f.x - hookX) < f.size + 12 && f.y > H * 0.35) hit = i; });
        if (hit >= 0) { fish.splice(hit, 1); score++; host.sound.ok(); spawn(false); }
        else { misses++; host.sound.bad(); }
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('mousedown', e => {
        if (over) { reset(); return; }
        const p = g.pos(e);
        hookX = p.x;
        let hit = -1;
        fish.forEach((f, i) => { if (Math.abs(f.x - hookX) < f.size + 12 && f.y > H * 0.35) hit = i; });
        if (hit >= 0) { fish.splice(hit, 1); score++; host.sound.ok(); spawn(false); }
      });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          fish.forEach(f => { f.x += f.vx * dt; f.y += f.vy * dt; if (f.x < 20 || f.x > W - 20) f.vx = -f.vx; });
          fish = fish.filter(f => f.y < H + 30);
          while (fish.length < 4) spawn(false);
        }
        // مية
        c.fillStyle = '#062a3a'; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(255,255,255,.05)';
        for (let i = 0; i < 12; i++) c.fillRect(0, i * 38, W, 1);
        fish.forEach(f => {
          c.save();
          c.translate(f.x, f.y);
          c.scale(f.vx > 0 ? -1 : 1, 1);
          c.fillStyle = '#ffd166';
          c.beginPath(); c.ellipse(0, 0, f.size, f.size * 0.55, 0, 0, 7); c.fill();
          c.beginPath(); c.moveTo(f.size * 0.9, 0); c.lineTo(f.size * 1.5, -f.size * 0.4); c.lineTo(f.size * 1.5, f.size * 0.4); c.fill();
          c.fillStyle = '#0b1122'; c.beginPath(); c.arc(-f.size * 0.5, -f.size * 0.12, 2.2, 0, 7); c.fill();
          c.restore();
        });
        // السنارة
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(hookX, 0); c.lineTo(hookX, H * 0.62); c.stroke();
        c.strokeStyle = '#ff9f68'; c.lineWidth = 3;
        c.beginPath(); c.arc(hookX, H * 0.64, 8, 0.2, Math.PI - 0.2); c.stroke();
        c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left';
        c.fillText('🐟 ' + score, 10, 26);
        c.textAlign = 'right'; c.fillStyle = '#9ecbff'; c.font = '15px system-ui';
        c.fillText('وقت: ' + Math.max(0, left) + 'ث', W - 10, 26);
        if (over) {
          c.fillStyle = 'rgba(3,14,22,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خلص الوقت', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('صطدت ' + score + ' سمكة · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() { clearInterval(timer); } };
    }
  });

  /* ============ 2. تحدي ردة الفعل ============ */
  A.register({
    id: 'reactionduel', name: 'تحدي ردة الفعل', em: '⚡', tag: 'لاعبين', cats: ['friends', 'arcade'],
    desc: 'اتنين — أول واحد يدوس لما الشاشة تخضر', keywords: 'reaction duel اتنين',
    start(host) {
      let s1, s2, state, winner, timerId, round;
      const wrap = el('div', 'wrap');
      wrap.style.gap = '8px';
      const top = el('div', 'center');
      const bot = el('div', 'center');
      const msg = el('div', 'big', '');
      msg.style.fontSize = '18px'; msg.style.textAlign = 'center';
      [top, bot].forEach((p, i) => {
        p.style.flex = '1'; p.style.width = '100%'; p.style.borderRadius = '18px';
        p.style.border = '1px solid rgba(255,255,255,.1)';
        p.style.background = i === 0 ? 'linear-gradient(160deg,#3b2f7d,#1c1638)' : 'linear-gradient(160deg,#155e75,#0b2b33)';
        p.style.transition = 'background .08s';
      });
      const l1 = el('div', 'big', '0'); l1.style.fontSize = '40px';
      const l2 = el('div', 'big', '0'); l2.style.fontSize = '40px';
      top.appendChild(el('div', 'muted', 'اللاعب التاني (فوق)'));
      top.appendChild(l2);
      bot.appendChild(el('div', 'muted', 'اللاعب الأول (تحت)'));
      bot.appendChild(l1);
      const btn = el('button', 'btn', 'ابدأ الجولة');
      wrap.appendChild(top); wrap.appendChild(msg); wrap.appendChild(bot); wrap.appendChild(btn);
      host.root.appendChild(wrap);
      function reset() {
        s1 = 0; s2 = 0; round = 0; state = 'idle'; winner = '';
        l1.textContent = '0'; l2.textContent = '0';
        msg.textContent = 'دوس «ابدأ الجولة»';
        btn.textContent = 'ابدأ الجولة';
      }
      function startRound() {
        if (state === 'wait' || state === 'go') return;
        round++;
        state = 'wait'; winner = '';
        msg.textContent = 'استنوا…';
        top.style.background = 'linear-gradient(160deg,#3b2f7d,#1c1638)';
        bot.style.background = 'linear-gradient(160deg,#155e75,#0b2b33)';
        clearTimeout(timerId);
        timerId = setTimeout(() => {
          state = 'go';
          msg.textContent = 'دوسوا!';
          top.style.background = 'linear-gradient(160deg,#15803d,#052e16)';
          bot.style.background = 'linear-gradient(160deg,#15803d,#052e16)';
        }, 1200 + host.rnd(2500));
      }
      function hit(who) {
        if (state === 'wait') {
          winner = who === 1 ? 2 : 1;
          state = 'done';
          msg.textContent = (winner === 1 ? 'اللاعب الأول' : 'اللاعب التاني') + ' داس بدري!';
          host.sound.bad();
        } else if (state === 'go') {
          winner = who;
          state = 'done';
          msg.textContent = (who === 1 ? 'اللاعب الأول' : 'اللاعب التاني') + ' كسب الجولة ⚡';
          if (who === 1) s1++; else s2++;
          l1.textContent = s1; l2.textContent = s2;
          host.sound.ok();
          clearTimeout(timerId);
        } else return;
        top.style.background = 'linear-gradient(160deg,#3b2f7d,#1c1638)';
        bot.style.background = 'linear-gradient(160deg,#155e75,#0b2b33)';
        if (s1 >= 3 || s2 >= 3) {
          msg.textContent = (s1 >= 3 ? 'اللاعب الأول كسب المباراة 🎉' : 'اللاعب التاني كسب المباراة 🎉');
          state = 'over';
          btn.textContent = 'لعبة جديدة';
          host.sound.win();
        } else btn.textContent = 'الجولة اللي بعدها';
      }
      top.addEventListener('click', () => hit(2));
      bot.addEventListener('click', () => hit(1));
      btn.addEventListener('click', () => { if (state === 'over') reset(); else startRound(); });
      reset();
      return { destroy() { clearTimeout(timerId); } };
    }
  });
})();
