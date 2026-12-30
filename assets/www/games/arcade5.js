/* أركيد ٥: ضربات الجزاء · الجامع · السهام */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. ضربات الجزاء ============ */
  A.register({
    id: 'penalty', name: 'ضربات الجزاء', em: '⚽', tag: 'ضد الكمبيوتر', cats: ['arcade', 'friends'],
    desc: '٥ ضربات — سجّل أكتر من الحارس', keywords: 'penalty football جزاء',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      const GOAL = { x: 40, y: 90, w: W - 80, h: 110 };
      let shots, goals, keeper, ball, phase, keeperPos, shotPos, over, msg;
      function reset() {
        shots = 5; goals = 0; over = false; phase = 'aim'; keeperPos = null; shotPos = null; msg = '';
        ball = { x: W / 2, y: H - 60 };
      }
      function shootAt(p) {
        if (phase !== 'aim' || over) return;
        if (p.x < GOAL.x || p.x > GOAL.x + GOAL.w || p.y < GOAL.y || p.y > GOAL.y + GOAL.h) {
          host.toast('دوس جوه المرمى'); return;
        }
        phase = 'fly';
        shotPos = p;
        keeperPos = { x: GOAL.x + 20 + host.rnd(GOAL.w - 40), y: GOAL.y + 20 + host.rnd(GOAL.h - 40) };
        shots--;
        host.sound.tap();
        setTimeout(() => {
          const scored = Math.hypot(shotPos.x - keeperPos.x, shotPos.y - keeperPos.y) > 48;
          if (scored) { goals++; host.sound.win(); msg = 'جووول! ⚽'; }
          else { host.sound.lose(); msg = 'الحارس صدها 🧤'; }
          phase = 'aim'; shotPos = null;
          if (shots <= 0) { over = true; msg = 'خلصت — سجلت ' + goals + ' من 5'; }
        }, 700);
      }
      g.cv.addEventListener('touchstart', e => { const p = g.pos(e); if (over) { reset(); return; } shootAt(p); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousedown', e => { if (over) { reset(); return; } shootAt(g.pos(e)); });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        c.fillStyle = '#0d2a17'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#14532d'; c.fillRect(0, H - 120, W, 120);
        // مرمى
        c.strokeStyle = '#fff'; c.lineWidth = 4;
        c.strokeRect(GOAL.x, GOAL.y, GOAL.w, GOAL.h);
        c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1;
        for (let i = 1; i < 6; i++) {
          c.beginPath(); c.moveTo(GOAL.x + (GOAL.w / 6) * i, GOAL.y); c.lineTo(GOAL.x + (GOAL.w / 6) * i, GOAL.y + GOAL.h); c.stroke();
          c.beginPath(); c.moveTo(GOAL.x, GOAL.y + (GOAL.h / 3) * i); c.lineTo(GOAL.x + GOAL.w, GOAL.y + (GOAL.h / 3) * i); c.stroke();
        }
        if (keeperPos) {
          c.fillStyle = '#ffd166';
          c.beginPath(); c.arc(keeperPos.x, keeperPos.y, 16, 0, 7); c.fill();
          c.fillStyle = '#1b2444'; c.font = '16px system-ui'; c.textAlign = 'center';
          c.fillText('🧤', keeperPos.x, keeperPos.y + 6);
        }
        const bx = shotPos ? shotPos.x : ball.x, by = shotPos ? shotPos.y : ball.y;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 9, 0, 7); c.fill();
        c.fillStyle = '#111'; c.font = '10px system-ui'; c.fillText('⚽', bx, by + 4);
        c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left';
        c.fillText('⚽ ' + goals + '/' + (5 - shots), 12, 30);
        c.textAlign = 'right'; c.fillStyle = '#9ecbff'; c.font = '14px system-ui';
        c.fillText('فاضل ' + shots + ' ضربة', W - 12, 30);
        if (msg) { c.textAlign = 'center'; c.fillStyle = '#ffd166'; c.font = 'bold 20px system-ui'; c.fillText(msg, W / 2, H - 150); }
        if (over) {
          c.fillStyle = 'rgba(3,14,7,.8)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('سجلت ' + goals + ' من 5', W / 2, H / 2 - 14);
          c.font = '15px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('دوس عشان تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 2. الجامع ============ */
  A.register({
    id: 'collector', name: 'الجامع', em: '🧺', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'اجمع الفواكه وابعد عن القنابل', keywords: 'collector catch',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      let basket, items, score, lives, over, t, spawnT;
      function reset() {
        basket = { x: W / 2, w: 62 };
        items = []; score = 0; lives = 3; over = false; t = 0; spawnT = 0;
      }
      g.cv.addEventListener('touchmove', e => { const p = g.pos(e); basket.x = Math.max(34, Math.min(W - 34, p.x)); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousemove', e => { const p = g.pos(e); basket.x = Math.max(34, Math.min(W - 34, p.x)); });
      g.cv.addEventListener('click', () => { if (over) reset(); });
      host.keys({ ArrowLeft: () => basket.x = Math.max(34, basket.x - 26), ArrowRight: () => basket.x = Math.min(W - 34, basket.x + 26) });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          t += dt; spawnT += dt;
          if (spawnT > Math.max(0.32, 0.7 - t * 0.02)) {
            spawnT = 0;
            const bomb = Math.random() < 0.28;
            items.push({ x: 20 + host.rnd(W - 40), y: -16, vy: 110 + t * 8, bomb });
          }
          items.forEach(it => it.y += it.vy * dt);
          items = items.filter(it => {
            if (it.y > H - 60 && it.y < H - 30 && Math.abs(it.x - basket.x) < 36) {
              if (it.bomb) { lives--; host.sound.bad(); }
              else { score++; host.sound.ok(); }
              return false;
            }
            return it.y < H + 20;
          });
          if (lives <= 0) { over = true; host.sound.lose(); host.setBest(score); }
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        items.forEach(it => {
          c.font = '22px system-ui'; c.textAlign = 'center';
          c.fillText(it.bomb ? '💣' : '🍎', it.x, it.y);
        });
        c.fillStyle = '#ffd166';
        c.beginPath(); c.roundRect(basket.x - basket.w / 2, H - 56, basket.w, 20, 8); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left';
        c.fillText('🧺 ' + score, 12, 30);
        c.textAlign = 'right'; c.fillStyle = '#ff8080'; c.font = '14px system-ui';
        c.fillText('❤️'.repeat(Math.max(0, lives)), W - 12, 28);
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.85)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خلصت!', W / 2, H / 2 - 14);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('جمعت ' + score + ' · دوس تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 3. السهام ============ */
  A.register({
    id: 'darts', name: 'السهام', em: '🎯', tag: 'لاعب أو اتنين', cats: ['friends', 'arcade'],
    desc: '٥ رميات لكل واحد — مين يجيب أكتر؟', keywords: 'darts سهام',
    start(host) {
      const W = 320, H = 420;
      const g = host.canvas(W, H);
      const CX = W / 2, CY = 210, R = 150;
      let score1, score2, darts1, darts2, turn, over, marks, mode = 'ai', msg;
      const wrap = el('div', 'wrap');
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      function reset() {
        score1 = 0; score2 = 0; darts1 = 0; darts2 = 0; turn = 1; over = false; marks = []; msg = '';
      }
      function ring(p) {
        const d = Math.hypot(p.x - CX, p.y - CY);
        if (d < 14) return 50;
        if (d < 34) return 25;
        if (d < 62) return 20;
        if (d < 92) return 10;
        if (d < 120) return 5;
        if (d < R) return 2;
        return 0;
      }
      function throwAt(p) {
        if (over) return;
        const pts = ring(p);
        marks.push({ x: p.x, y: p.y, pts });
        if (turn === 1) { score1 += pts; darts1++; }
        else { score2 += pts; darts2++; }
        host.sound.tap();
        msg = pts ? '+' + pts : 'بره اللوحة';
        if (mode === 'ai' && turn === 1) {
          turn = 2;
          setTimeout(() => {
            const ang = Math.random() * Math.PI * 2, rad = Math.random() * R * 1.05;
            throwAt({ x: CX + Math.cos(ang) * rad, y: CY + Math.sin(ang) * rad });
          }, 600);
        } else if (mode === 'pvp' && turn === 1) turn = 2;
        else turn = 1;
        if (darts1 >= 5 && darts2 >= 5) {
          over = true;
          if (score1 > score2) host.sound.win(); else host.sound.lose();
        }
      }
      g.cv.addEventListener('touchstart', e => { if (over) { reset(); return; } throwAt(g.pos(e)); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousedown', e => { if (over) { reset(); return; } throwAt(g.pos(e)); });
      reset();
      host.loop(() => {
        const c = g.ctx;
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        [[R, '#1b2444'], [120, '#e9eeff'], [92, '#1b2444'], [62, '#e9eeff'], [34, '#1b2444'], [14, '#e5484d']].forEach(([r, col]) => {
          c.fillStyle = col;
          c.beginPath(); c.arc(CX, CY, r, 0, 7); c.fill();
        });
        marks.forEach(m => {
          c.fillStyle = m.pts ? '#ffd166' : '#666';
          c.beginPath(); c.arc(m.x, m.y, 4, 0, 7); c.fill();
        });
        c.fillStyle = '#fff'; c.font = 'bold 16px system-ui'; c.textAlign = 'left';
        c.fillText('أنت: ' + score1 + ' (' + darts1 + '/5)', 10, 24);
        c.textAlign = 'right'; c.fillStyle = '#9ecbff';
        c.fillText((mode === 'ai' ? 'الكمبيوتر' : 'التاني') + ': ' + score2 + ' (' + darts2 + '/5)', W - 10, 24);
        if (msg) { c.textAlign = 'center'; c.fillStyle = '#ffd166'; c.font = 'bold 18px system-ui'; c.fillText(msg, W / 2, H - 16); }
        if (over) {
          c.fillStyle = 'rgba(3,6,14,.8)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 22px system-ui';
          c.fillText(score1 > score2 ? 'كسبت! 🎉' : score1 === score2 ? 'تعادل' : 'خسرت', W / 2, H / 2 - 10);
          c.font = '15px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText(score1 + ' - ' + score2 + ' · دوس تلعب تاني', W / 2, H / 2 + 24);
        }
      });
      return { destroy() {} };
    }
  });
})();
