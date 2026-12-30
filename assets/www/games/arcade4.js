/* أركيد ٤: مدفع الفضاء · الضفدع · الهدف · ضربات الجزاء · الجامع */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. مدفع الفضاء ============ */
  A.register({
    id: 'shooter', name: 'مدفع الفضاء', em: '🚀', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'فجّر الأعداء قبل ما يوصلوا لك', keywords: 'shooter space',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      let ship, bullets, foes, t, score, lives, over, spawnT, fireT;
      function reset() {
        ship = { x: W / 2, y: H - 40, w: 34 };
        bullets = []; foes = []; t = 0; score = 0; lives = 3; over = false; spawnT = 0; fireT = 0;
      }
      g.cv.addEventListener('touchmove', e => { const p = g.pos(e); ship.x = Math.max(20, Math.min(W - 20, p.x)); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousemove', e => { const p = g.pos(e); ship.x = Math.max(20, Math.min(W - 20, p.x)); });
      g.cv.addEventListener('touchstart', e => { e.preventDefault(); fire(); }, { passive: false });
      g.cv.addEventListener('mousedown', () => fire());
      g.cv.addEventListener('click', () => { if (over) reset(); });
      host.keys({ ArrowLeft: () => ship.x = Math.max(20, ship.x - 26), ArrowRight: () => ship.x = Math.min(W - 20, ship.x + 26), ' ': fire });
      function fire() { if (over) return; bullets.push({ x: ship.x, y: ship.y - 16 }); }
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          t += dt;
          spawnT += dt; fireT += dt;
          if (spawnT > Math.max(0.35, 0.9 - t * 0.02)) {
            spawnT = 0;
            foes.push({ x: 24 + host.rnd(W - 48), y: -14, r: 12, vy: 70 + t * 6 });
          }
          if (fireT > 0.32) { fireT = 0; fire(); }
          bullets.forEach(b => b.y -= 420 * dt);
          bullets = bullets.filter(b => b.y > -10);
          foes.forEach(f => f.y += f.vy * dt);
          foes = foes.filter(f => {
            for (const b of bullets) {
              if (Math.abs(b.x - f.x) < f.r + 3 && Math.abs(b.y - f.y) < f.r + 6) {
                bullets.splice(bullets.indexOf(b), 1);
                score += 10; host.sound.ok();
                return false;
              }
            }
            if (f.y > H - 52 && Math.abs(f.x - ship.x) < 22) { lives--; host.sound.bad(); return false; }
            if (f.y > H + 20) { lives--; host.sound.bad(); return false; }
            return true;
          });
          if (lives <= 0) { over = true; host.sound.lose(); host.setBest(score); }
        }
        c.fillStyle = '#050a18'; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 30; i++) {
          const sy = ((i * 37) + t * 40) % H;
          c.fillStyle = 'rgba(255,255,255,.25)';
          c.fillRect((i * 53) % W, sy, 1.5, 1.5);
        }
        foes.forEach(f => {
          c.fillStyle = '#ff5d8f';
          c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
          c.fillStyle = '#7a1230'; c.beginPath(); c.arc(f.x, f.y, f.r * 0.45, 0, 7); c.fill();
        });
        bullets.forEach(b => { c.fillStyle = '#ffd166'; c.fillRect(b.x - 1.5, b.y - 8, 3, 10); });
        c.fillStyle = '#5ee7ff';
        c.beginPath(); c.moveTo(ship.x, ship.y - 18); c.lineTo(ship.x + 17, ship.y + 12); c.lineTo(ship.x - 17, ship.y + 12); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left';
        c.fillText(String(score), 10, 26);
        c.textAlign = 'right'; c.fillStyle = '#ff8080'; c.font = '14px system-ui';
        c.fillText('❤️'.repeat(Math.max(0, lives)), W - 10, 24);
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خلصت!', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('نقاطك ' + score + ' · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 2. الضفدع ============ */
  A.register({
    id: 'frogger', name: 'الضفدع', em: '🐸', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'عدّي الطريق من غير ما تخبط', keywords: 'frogger ضفدع',
    start(host) {
      const W = 320, H = 460, ROWS = 9, CELL = H / (ROWS + 1);
      const g = host.canvas(W, H);
      let px, py, cars, score, lives, over, t;
      function reset() {
        px = 4; py = ROWS - 1;
        cars = [];
        for (let r = 0; r < ROWS - 1; r++) {
          const n = 2 + host.rnd(2);
          for (let k = 0; k < n; k++) {
            cars.push({ r, x: host.rnd(8) * (W / 8), w: 40, v: (r % 2 ? 1 : -1) * (60 + host.rnd(70)) });
          }
        }
        score = 0; lives = 3; over = false; t = 0;
      }
      function move(dx, dy) {
        if (over) return;
        const nx = Math.max(0, Math.min(7, px + dx)), ny = Math.max(0, Math.min(ROWS - 1, py + dy));
        px = nx; py = ny;
        host.sound.tap();
        if (py === 0) { score++; host.sound.ok(); py = ROWS - 1; px = 4; }
      }
      host.swipe(g.cv, d => {
        if (over) { reset(); return; }
        if (d === 'left') move(-1, 0);
        else if (d === 'right') move(1, 0);
        else if (d === 'up') move(0, -1);
        else if (d === 'down') move(0, 1);
      });
      host.keys({ ArrowLeft: () => move(-1, 0), ArrowRight: () => move(1, 0), ArrowUp: () => move(0, -1), ArrowDown: () => move(0, 1) });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        const cw = W / 8;
        if (!over) {
          t += dt;
          cars.forEach(car => {
            car.x += car.v * dt;
            if (car.x > W + 40) car.x = -40;
            if (car.x < -40) car.x = W + 40;
          });
          const fx = px * cw + cw / 2, fy = (py + 1) * CELL + CELL / 2;
          cars.forEach(car => {
            const cy = (car.r + 1) * CELL + CELL / 2;
            if (Math.abs(car.x + car.w / 2 - fx) < car.w / 2 + 8 && Math.abs(cy - fy) < CELL * 0.45) {
              lives--; host.sound.bad(); px = 4; py = ROWS - 1;
            }
          });
          if (lives <= 0) { over = true; host.sound.lose(); host.setBest(score); }
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        for (let r = 0; r < ROWS; r++) {
          c.fillStyle = r === 0 ? '#123a1e' : (r % 2 ? '#18213f' : '#0f1730');
          c.fillRect(0, (r + 1) * CELL, W, CELL);
        }
        cars.forEach(car => {
          c.fillStyle = ['#ff5d8f', '#ffd166', '#5ee7ff', '#8ef0a0'][car.r % 4];
          c.beginPath(); c.roundRect(car.x, (car.r + 1) * CELL + CELL * 0.2, car.w, CELL * 0.6, 5); c.fill();
        });
        c.fillStyle = '#8ef0a0';
        c.beginPath(); c.arc(px * cw + cw / 2, (py + 1) * CELL + CELL / 2, CELL * 0.32, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left';
        c.fillText(String(score), 10, 26);
        c.textAlign = 'right'; c.fillStyle = '#ff8080'; c.font = '14px system-ui';
        c.fillText('❤️'.repeat(Math.max(0, lives)), W - 10, 24);
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خبطت!', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('عدّيت ' + score + ' مرة · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 3. الهدف ============ */
  A.register({
    id: 'target', name: 'الهدف', em: '🎯', tag: 'سرعة', cats: ['arcade', 'solo'],
    desc: 'اضرب الأهداف في ٣٠ ثانية', keywords: 'target aim',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      let target, score, left, over, timer, misses;
      function reset() {
        score = 0; left = 30; over = false; misses = 0;
        newTarget();
        clearInterval(timer);
        timer = setInterval(() => {
          left--;
          if (left <= 0) { over = true; clearInterval(timer); host.setBest(score); host.sound.lose(); }
        }, 1000);
      }
      function newTarget() {
        const r = 22 + host.rnd(14);
        target = { x: r + host.rnd(W - 2 * r), y: 70 + host.rnd(H - 140), r, born: performance.now() };
      }
      g.cv.addEventListener('touchstart', e => {
        if (over) { reset(); return; }
        const p = g.pos(e);
        if (Math.hypot(p.x - target.x, p.y - target.y) < target.r + 10) {
          score += Math.max(1, Math.round(3 - (performance.now() - target.born) / 900));
          host.sound.ok(); newTarget();
        } else { misses++; host.sound.bad(); }
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('mousedown', e => {
        if (over) { reset(); return; }
        const p = g.pos(e);
        if (Math.hypot(p.x - target.x, p.y - target.y) < target.r + 10) { score += 1; host.sound.ok(); newTarget(); }
      });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        const age = (performance.now() - target.born) / 1000;
        const scale = Math.max(0.5, 1 - age / 6);
        [['#e5484d', 1], ['#fff', 0.65], ['#e5484d', 0.32]].forEach(([col, k]) => {
          c.fillStyle = col;
          c.beginPath(); c.arc(target.x, target.y, target.r * scale * k, 0, 7); c.fill();
        });
        c.fillStyle = '#fff'; c.font = 'bold 20px system-ui'; c.textAlign = 'left';
        c.fillText('🎯 ' + score, 12, 30);
        c.textAlign = 'right'; c.fillStyle = '#9ecbff'; c.font = '15px system-ui';
        c.fillText('وقت: ' + Math.max(0, left) + 'ث', W - 12, 30);
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خلص الوقت', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('جبت ' + score + ' هدف · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() { clearInterval(timer); } };
    }
  });
})();
