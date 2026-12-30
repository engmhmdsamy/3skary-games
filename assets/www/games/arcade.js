/* ألعاب الأركيد: الثعبان · تتريس · كسّر الطوب · الطائر · بينج بونج · برج التوازن */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  function overlay(host, cvs, title, sub, onStart) {
    const box = el('div', 'center');
    box.style.position = 'absolute'; box.style.inset = '0';
    box.style.background = 'rgba(6,10,22,.82)';
    box.style.zIndex = '20';
    box.style.borderRadius = '14px';
    box.appendChild(el('div', 'big', title));
    if (sub) box.appendChild(el('div', 'muted', sub));
    const b = el('button', 'btn', 'ابدأ');
    b.addEventListener('click', () => { box.remove(); onStart(); });
    box.appendChild(b);
    host.root.appendChild(box);
    return box;
  }

  /* ============ 1. الثعبان ============ */
  A.register({
    id: 'snake', name: 'الثعبان', em: '🐍', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'كّل واكبر من غير ما تخبط في نفسك', keywords: 'snake',
    start(host) {
      const CELL = 20, COLS = 16, ROWS = 20;
      const g = host.canvas(COLS * CELL, ROWS * CELL);
      let snake, dir, nextDir, food, score, dead, timer, speed;
      const wrap = el('div', 'wrap');
      const info = el('div', 'row');
      wrap.appendChild(info);
      host.root.appendChild(wrap);
      function reset() {
        snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
        dir = { x: 1, y: 0 }; nextDir = dir;
        food = spawn(); score = 0; dead = false; speed = 0.16; timer = 0;
        paint();
      }
      function spawn() {
        for (let k = 0; k < 500; k++) {
          const p = { x: host.rnd(COLS), y: host.rnd(ROWS) };
          if (!snake.some(s => s.x === p.x && s.y === p.y)) return p;
        }
        return { x: 0, y: 0 };
      }
      function step() {
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS || snake.some(s => s.x === head.x && s.y === head.y)) {
          dead = true; host.sound.lose();
          const b = host.getBest();
          if (score > b) { host.setBest(score); host.toast('رقم قياسي جديد! 🎉'); }
          return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += 10; host.sound.ok(); food = spawn();
          if (speed > 0.07) speed -= 0.004;
        } else snake.pop();
      }
      function paint() {
        const c = g.ctx;
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, g.w, g.h);
        c.fillStyle = '#141c36';
        for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if ((x + y) % 2) c.fillRect(x * CELL, y * CELL, CELL, CELL);
        c.fillStyle = '#ff4d6d';
        c.beginPath(); c.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.36, 0, 7); c.fill();
        snake.forEach((s, i) => {
          c.fillStyle = i === 0 ? '#5ee7ff' : 'rgba(94,231,255,' + (0.85 - i * 0.02) + ')';
          const pad = i === 0 ? 1 : 2;
          c.beginPath();
          const r = 5;
          const x = s.x * CELL + pad, y = s.y * CELL + pad, w = CELL - pad * 2, h = CELL - pad * 2;
          c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
          c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill();
        });
        if (dead) {
          c.fillStyle = 'rgba(6,10,22,.78)'; c.fillRect(0, 0, g.w, g.h);
          c.fillStyle = '#fff'; c.textAlign = 'center';
          c.font = 'bold 26px system-ui'; c.fillText('خلصت اللعبة', g.w / 2, g.h / 2 - 20);
          c.font = '18px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('نقاطك: ' + score + ' — دوس عشان تبدأ من جديد', g.w / 2, g.h / 2 + 18);
        }
        info.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span><span class="pill">أحسن: <b>' + Math.max(host.getBest(), score) + '</b></span>';
      }
      host.swipe(g.cv, d => {
        if (dead) { reset(); return; }
        if (d === 'left' && dir.x === 0) nextDir = { x: -1, y: 0 };
        if (d === 'right' && dir.x === 0) nextDir = { x: 1, y: 0 };
        if (d === 'up' && dir.y === 0) nextDir = { x: 0, y: -1 };
        if (d === 'down' && dir.y === 0) nextDir = { x: 0, y: 1 };
      });
      g.cv.addEventListener('click', () => { if (dead) reset(); });
      host.keys({
        ArrowLeft: () => { if (dir.x === 0) nextDir = { x: -1, y: 0 }; },
        ArrowRight: () => { if (dir.x === 0) nextDir = { x: 1, y: 0 }; },
        ArrowUp: () => { if (dir.y === 0) nextDir = { x: 0, y: -1 }; },
        ArrowDown: () => { if (dir.y === 0) nextDir = { x: 0, y: 1 }; }
      });
      reset();
      host.loop(dt => {
        if (dead) { paint(); return; }
        timer += dt;
        if (timer > speed) { timer = 0; step(); }
        paint();
      });
      return { destroy() {} };
    }
  });

  /* ============ 2. تتريس ============ */
  A.register({
    id: 'tetris', name: 'تتريس', em: '🧱', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'رتّب القطع وامسح الصفوف', keywords: 'tetris blocks',
    start(host) {
      const CELL = 22, COLS = 10, ROWS = 20;
      const g = host.canvas(COLS * CELL, ROWS * CELL);
      const SHAPES = [
        [[1,1,1,1]],
        [[1,1],[1,1]],
        [[0,1,0],[1,1,1]],
        [[1,0,0],[1,1,1]],
        [[0,0,1],[1,1,1]],
        [[1,1,0],[0,1,1]],
        [[0,1,1],[1,1,0]]
      ];
      const COLORS = ['#5ee7ff', '#ffd166', '#c77dff', '#4d96ff', '#ff9f68', '#2ec4b6', '#ff5d8f'];
      let bd, piece, px, py, score, lines, dead, dropT, dropSpeed;
      const wrap = el('div', 'wrap');
      const info = el('div', 'row');
      const ctrl = el('div', 'row');
      wrap.appendChild(info); wrap.appendChild(ctrl);
      host.root.appendChild(wrap);
      function btn(label, fn) { const b = el('button', 'btn ghost', label); b.style.padding = '10px 16px'; b.addEventListener('click', fn); return b; }
      ctrl.appendChild(btn('⟲ لف', rotate));
      ctrl.appendChild(btn('◀', () => move(-1)));
      ctrl.appendChild(btn('▶', () => move(1)));
      ctrl.appendChild(btn('⤓', () => { while (!collide(piece, px, py + 1)) py++; settle(); }));
      function reset() {
        bd = [];
        for (let r = 0; r < ROWS; r++) bd.push(Array(COLS).fill(0));
        score = 0; lines = 0; dead = false; dropT = 0; dropSpeed = 0.75;
        newPiece(); paint();
      }
      function newPiece() {
        const k = host.rnd(SHAPES.length);
        piece = SHAPES[k].map(row => row.slice());
        px = Math.floor((COLS - piece[0].length) / 2); py = 0;
        if (collide(piece, px, py)) { dead = true; host.sound.lose(); host.setBest(score); }
      }
      function collide(p, ox, oy) {
        for (let r = 0; r < p.length; r++) for (let c = 0; c < p[r].length; c++) {
          if (!p[r][c]) continue;
          const x = ox + c, y = oy + r;
          if (x < 0 || x >= COLS || y >= ROWS) return true;
          if (y >= 0 && bd[y][x]) return true;
        }
        return false;
      }
      function move(d) { if (!collide(piece, px + d, py)) { px += d; host.sound.tap(); paint(); } }
      function rotate() {
        const p = piece[0].map((_, i) => piece.map(row => row[i]).reverse());
        if (!collide(p, px, py)) { piece = p; host.sound.tap(); paint(); }
        else if (!collide(p, px - 1, py)) { piece = p; px -= 1; paint(); }
        else if (!collide(p, px + 1, py)) { piece = p; px += 1; paint(); }
      }
      function settle() {
        piece.forEach((row, r) => row.forEach((v, c) => { if (v && py + r >= 0) bd[py + r][px + c] = 1; }));
        let cleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
          if (bd[r].every(v => v)) { bd.splice(r, 1); bd.unshift(Array(COLS).fill(0)); cleared++; r++; }
        }
        if (cleared) {
          lines += cleared;
          score += [0, 100, 300, 600, 1000][cleared] || 0;
          host.sound.ok();
          dropSpeed = Math.max(0.12, 0.75 - lines * 0.04);
        } else score += 10;
        newPiece(); paint();
      }
      function paint() {
        const c = g.ctx;
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, g.w, g.h);
        c.strokeStyle = 'rgba(255,255,255,.045)';
        for (let x = 0; x <= COLS; x++) { c.beginPath(); c.moveTo(x * CELL, 0); c.lineTo(x * CELL, g.h); c.stroke(); }
        for (let y = 0; y <= ROWS; y++) { c.beginPath(); c.moveTo(0, y * CELL); c.lineTo(g.w, y * CELL); c.stroke(); }
        for (let r = 0; r < ROWS; r++) for (let cc = 0; cc < COLS; cc++) if (bd[r][cc]) {
          c.fillStyle = '#3d7bff';
          c.fillRect(cc * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
        }
        if (piece) {
          c.fillStyle = '#5ee7ff';
          piece.forEach((row, r) => row.forEach((v, cc) => {
            if (v) c.fillRect((px + cc) * CELL + 1, (py + r) * CELL + 1, CELL - 2, CELL - 2);
          }));
        }
        if (dead) {
          c.fillStyle = 'rgba(6,10,22,.8)'; c.fillRect(0, 0, g.w, g.h);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 22px system-ui';
          c.fillText('خلصت', g.w / 2, g.h / 2 - 10);
          c.font = '15px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('نقاطك ' + score + ' — دوس ↻ فوق', g.w / 2, g.h / 2 + 22);
        }
        info.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span><span class="pill">صفوف: <b>' + lines + '</b></span>';
      }
      host.swipe(g.cv, d => {
        if (dead) return;
        if (d === 'left') move(-1);
        else if (d === 'right') move(1);
        else if (d === 'down') { if (!collide(piece, px, py + 1)) py++; paint(); }
        else if (d === 'tap') rotate();
      });
      host.keys({
        ArrowLeft: () => move(-1), ArrowRight: () => move(1),
        ArrowUp: rotate, ArrowDown: () => { if (!collide(piece, px, py + 1)) py++; paint(); },
        ' ': () => { while (!collide(piece, px, py + 1)) py++; settle(); }
      });
      reset();
      host.loop(dt => {
        if (dead) return;
        dropT += dt;
        if (dropT > dropSpeed) {
          dropT = 0;
          if (!collide(piece, px, py + 1)) { py++; paint(); } else settle();
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 3. كسّر الطوب ============ */
  A.register({
    id: 'breakout', name: 'كسّر الطوب', em: '🧨', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'حرّك المضرب واكسر كل الطوب', keywords: 'breakout arkanoid',
    start(host) {
      const W = 320, H = 440;
      const g = host.canvas(W, H);
      const COLS = 7, ROWS = 6, BW = W / COLS, BH = 18;
      let bricks, paddle, ball, score, lives, dead, started;
      function reset() {
        bricks = [];
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) bricks.push({ x: c * BW, y: 40 + r * BH, w: BW - 4, h: BH - 4, alive: true, row: r });
        paddle = { x: W / 2 - 34, w: 68, h: 10 };
        ball = { x: W / 2, y: H - 60, vx: 0, vy: 0, r: 6 };
        score = 0; lives = 3; dead = false; started = false;
      }
      function launch() {
        started = true;
        ball.vx = (Math.random() < 0.5 ? -1 : 1) * 130;
        ball.vy = -190;
      }
      host.swipe(g.cv, d => {
        if (dead) { reset(); return; }
        if (d === 'tap' && !started) launch();
      });
      g.cv.addEventListener('touchmove', e => {
        const p = g.pos(e);
        paddle.x = Math.max(0, Math.min(W - paddle.w, p.x - paddle.w / 2));
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('mousemove', e => {
        const p = g.pos(e);
        paddle.x = Math.max(0, Math.min(W - paddle.w, p.x - paddle.w / 2));
      });
      host.keys({ ArrowLeft: () => paddle.x = Math.max(0, paddle.x - 30), ArrowRight: () => paddle.x = Math.min(W - paddle.w, paddle.x + 30) });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!dead && started) {
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.x < ball.r) { ball.x = ball.r; ball.vx *= -1; }
          if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx *= -1; }
          if (ball.y < ball.r) { ball.y = ball.r; ball.vy *= -1; }
          if (ball.y > H - 40 && ball.y < H - 28 && ball.x > paddle.x && ball.x < paddle.x + paddle.w && ball.vy > 0) {
            ball.vy = -Math.abs(ball.vy);
            ball.vx += ((ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2)) * 90;
            host.sound.tap();
          }
          if (ball.y > H) {
            lives--; started = false; host.sound.bad();
            ball.x = W / 2; ball.y = H - 60; ball.vx = 0; ball.vy = 0;
            if (lives <= 0) { dead = true; host.sound.lose(); host.setBest(score); }
          }
          for (const b of bricks) {
            if (!b.alive) continue;
            if (ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
              b.alive = false; ball.vy *= -1;
              score += 10; host.sound.ok();
              break;
            }
          }
          if (bricks.every(b => !b.alive)) { dead = true; host.sound.win(); host.setBest(score); }
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        const cols = ['#ff5d8f', '#ffd166', '#5ee7ff', '#c77dff', '#4d96ff', '#2ec4b6'];
        bricks.forEach(b => { if (b.alive) { c.fillStyle = cols[b.row % cols.length]; c.beginPath(); c.roundRect(b.x + 2, b.y + 2, b.w, b.h, 5); c.fill(); } });
        c.fillStyle = '#9ecbff';
        c.beginPath(); c.roundRect(paddle.x, H - 34, paddle.w, paddle.h, 6); c.fill();
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(ball.x, ball.y, ball.r, 0, 7); c.fill();
        c.fillStyle = '#8e9cc0'; c.font = '13px system-ui'; c.textAlign = 'right';
        c.fillText('نقاط ' + score + ' · قلوب ' + lives, W - 8, 24);
        if (!started && !dead) { c.fillStyle = 'rgba(255,255,255,.75)'; c.textAlign = 'center'; c.font = '14px system-ui'; c.fillText('دوس في أي مكان ترمي الكورة', W / 2, H - 70); }
        if (dead) {
          c.fillStyle = 'rgba(6,10,22,.82)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          const won = bricks.every(b => !b.alive);
          c.fillText(won ? 'كسّرت كل الطوب! 🎉' : 'خلصت القلوب', W / 2, H / 2 - 14);
          c.font = '15px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('نقاطك ' + score + ' — دوس عشان تلعب تاني', W / 2, H / 2 + 20);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 4. الطائر ============ */
  A.register({
    id: 'flappy', name: 'الطائر', em: '🐤', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'طير بين المواسير — كل دوسة ترفعك', keywords: 'flappy bird',
    start(host) {
      const W = 300, H = 480;
      const g = host.canvas(W, H);
      let bird, pipes, score, dead, started, t;
      function reset() {
        bird = { y: H / 2, v: 0 }; pipes = []; score = 0; dead = false; started = false; t = 0;
      }
      function flap() {
        if (dead) { reset(); return; }
        started = true; bird.v = -230; host.sound.tap();
      }
      host.swipe(g.cv, d => { if (d === 'tap') flap(); });
      g.cv.addEventListener('touchstart', e => { flap(); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousedown', flap);
      host.keys({ ' ': flap, ArrowUp: flap });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        t += dt;
        if (!dead && started) {
          bird.v += 720 * dt; bird.y += bird.v * dt;
          if (bird.y < 0) { bird.y = 0; bird.v = 0; }
          if (bird.y > H - 24) { dead = true; host.sound.lose(); host.setBest(score); }
          if (!pipes.length || pipes[pipes.length - 1].x < W - 140) {
            const gap = 118, top = 60 + host.rnd(H - 60 - gap - 90);
            pipes.push({ x: W, top, gap, passed: false });
          }
          pipes.forEach(p => p.x -= 105 * dt);
          pipes = pipes.filter(p => p.x > -60);
          for (const p of pipes) {
            if (!p.passed && p.x + 46 < 40) { p.passed = true; score++; host.sound.ok(); }
            if (40 + 12 > p.x && 40 - 12 < p.x + 46 && (bird.y - 12 < p.top || bird.y + 12 > p.top + p.gap)) {
              dead = true; host.sound.lose(); host.setBest(score);
            }
          }
        }
        c.fillStyle = '#0d1a33'; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(255,255,255,.05)';
        for (let i = 0; i < 4; i++) c.fillRect(0, ((i * 120) + (t * 20) % 120) % H, W, 2);
        pipes.forEach(p => {
          c.fillStyle = '#2ec4b6';
          c.beginPath(); c.roundRect(p.x, 0, 46, p.top, 8); c.fill();
          c.beginPath(); c.roundRect(p.x, p.top + p.gap, 46, H - p.top - p.gap, 8); c.fill();
          c.fillStyle = '#25a99c';
          c.fillRect(p.x - 3, p.top - 14, 52, 14);
          c.fillRect(p.x - 3, p.top + p.gap, 52, 14);
        });
        c.save();
        c.translate(40, bird.y);
        c.rotate(Math.max(-0.5, Math.min(1, bird.v / 500)));
        c.fillStyle = '#ffd166';
        c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill();
        c.fillStyle = '#1b2444'; c.beginPath(); c.arc(4, -4, 2.6, 0, 7); c.fill();
        c.fillStyle = '#ff8f3f'; c.beginPath(); c.moveTo(11, 0); c.lineTo(20, 3); c.lineTo(11, 6); c.fill();
        c.restore();
        c.fillStyle = '#fff'; c.font = 'bold 30px system-ui'; c.textAlign = 'center';
        c.fillText(String(score), W / 2, 54);
        if (!started && !dead) { c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '14px system-ui'; c.fillText('دوس عشان تطير', W / 2, H - 60); }
        if (dead) {
          c.fillStyle = 'rgba(6,10,22,.8)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.font = 'bold 24px system-ui';
          c.fillText('خبطت!', W / 2, H / 2 - 26);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('عديت ' + score + ' ماسورة', W / 2, H / 2 + 8);
          c.font = '14px system-ui'; c.fillStyle = '#8e9cc0';
          c.fillText('دوس تاني عشان تبدأ', W / 2, H / 2 + 40);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 5. بينج بونج ============ */
  A.register({
    id: 'pong', name: 'بينج بونج', em: '🏓', tag: 'لاعب أو اتنين', cats: ['friends', 'arcade'],
    desc: 'لعبة التنس الكلاسيكية — مع صاحبك أو الكمبيوتر', keywords: 'pong tennis',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      let ball, p1, p2, s1, s2, mode = 'ai', pw = 90, ph = 10;
      function reset() {
        ball = { x: W / 2, y: H / 2, vx: 150, vy: 190, r: 7 };
        p1 = { x: W / 2 - pw / 2 }; p2 = { x: W / 2 - pw / 2 };
        s1 = 0; s2 = 0;
      }
      const wrap = el('div', 'wrap');
      const modes = el('div', 'btnRow');
      const b1 = el('button', 'btn ghost', 'ضد الكمبيوتر'), b2 = el('button', 'btn ghost', 'لاعبين');
      b1.addEventListener('click', () => { mode = 'ai'; reset(); });
      b2.addEventListener('click', () => { mode = 'pvp'; reset(); });
      modes.appendChild(b1); modes.appendChild(b2); wrap.appendChild(modes);
      host.root.appendChild(wrap);
      g.cv.addEventListener('touchmove', e => {
        const p = g.pos(e);
        const half = H / 2;
        if (mode === 'ai' || p.y > half) p1.x = Math.max(0, Math.min(W - pw, p.x - pw / 2));
        else p2.x = Math.max(0, Math.min(W - pw, p.x - pw / 2));
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('mousemove', e => {
        const p = g.pos(e);
        if (mode === 'ai' || p.y > H / 2) p1.x = Math.max(0, Math.min(W - pw, p.x - pw / 2));
        else p2.x = Math.max(0, Math.min(W - pw, p.x - pw / 2));
      });
      host.keys({ ArrowLeft: () => p1.x = Math.max(0, p1.x - 26), ArrowRight: () => p1.x = Math.min(W - pw, p1.x + 26) });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        if (ball.x < ball.r) { ball.x = ball.r; ball.vx *= -1; }
        if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx *= -1; }
        if (mode === 'ai') {
          const target = ball.x - pw / 2;
          p2.x += Math.max(-260 * dt, Math.min(260 * dt, (target - p2.x) * 4 * dt * 10));
        }
        if (ball.y > H - 26 && ball.y < H - 16 && ball.x > p1.x && ball.x < p1.x + pw && ball.vy > 0) {
          ball.vy = -Math.abs(ball.vy) * 1.03;
          ball.vx += ((ball.x - (p1.x + pw / 2)) / (pw / 2)) * 60;
          host.sound.tap();
        }
        if (ball.y < 26 && ball.y > 16 && ball.x > p2.x && ball.x < p2.x + pw && ball.vy < 0) {
          ball.vy = Math.abs(ball.vy) * 1.03;
          ball.vx += ((ball.x - (p2.x + pw / 2)) / (pw / 2)) * 60;
          host.sound.tap();
        }
        if (ball.y > H) { s2++; host.sound.bad(); ball = { x: W / 2, y: H / 2, vx: 150, vy: 190, r: 7 }; }
        if (ball.y < 0) { s1++; host.sound.ok(); ball = { x: W / 2, y: H / 2, vx: 150, vy: -190, r: 7 }; }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(255,255,255,.16)'; c.setLineDash([8, 10]);
        c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#5ee7ff'; c.beginPath(); c.roundRect(p1.x, H - 22, pw, ph, 5); c.fill();
        c.fillStyle = '#ff9f68'; c.beginPath(); c.roundRect(p2.x, 12, pw, ph, 5); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ball.x, ball.y, ball.r, 0, 7); c.fill();
        c.font = 'bold 34px system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.25)';
        c.fillText(String(s1), W / 2, H - 70);
        c.fillText(String(s2), W / 2, 100);
        if (s1 >= 7 || s2 >= 7) {
          c.fillStyle = 'rgba(6,10,22,.82)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.font = 'bold 24px system-ui';
          c.fillText(s1 >= 7 ? 'كسبت! 🎉' : (mode === 'ai' ? 'الكمبيوتر كسب' : 'كسب اللاعب التاني'), W / 2, H / 2 - 8);
          c.font = '15px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText(s1 + ' - ' + s2 + ' · دوس ↻ فوق للعب تاني', W / 2, H / 2 + 26);
          host.stopLoop();
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 6. برج التوازن ============ */
  A.register({
    id: 'stack', name: 'برج التوازن', em: '🏗️', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'دوس في الوقت الصح وحط البلوك فوق التاني', keywords: 'stack tower',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      let blocks, cur, dir, dead, score, camY;
      function reset() {
        blocks = [{ x: W / 2 - 60, w: 120, y: H - 40 }];
        score = 0; dead = false; camY = 0;
        newBlock();
      }
      function newBlock() {
        const base = blocks[blocks.length - 1];
        cur = { x: 0, w: base.w, y: base.y - 26 };
        dir = 1;
      }
      function drop() {
        if (dead) { reset(); return; }
        const base = blocks[blocks.length - 1];
        const left = Math.max(cur.x, base.x), right = Math.min(cur.x + cur.w, base.x + base.w);
        const w = right - left;
        if (w <= 2) {
          dead = true; host.sound.lose(); host.setBest(score);
          return;
        }
        cur.x = left; cur.w = w;
        blocks.push(cur);
        score++;
        host.sound.move();
        if (score > 3) camY += 26;
        newBlock();
      }
      host.swipe(g.cv, d => { if (d === 'tap') drop(); });
      g.cv.addEventListener('touchstart', e => { drop(); e.preventDefault(); }, { passive: false });
      g.cv.addEventListener('mousedown', drop);
      host.keys({ ' ': drop });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!dead) {
          cur.x += dir * (110 + score * 4) * dt;
          if (cur.x < 0) { cur.x = 0; dir = 1; }
          if (cur.x + cur.w > W) { cur.x = W - cur.w; dir = -1; }
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        blocks.forEach((b, i) => {
          const y = b.y + camY;
          if (y < -30 || y > H + 30) return;
          const hue = 190 + i * 8;
          c.fillStyle = 'hsl(' + (hue % 360) + ',70%,' + (52 + (i % 3) * 5) + '%)';
          c.beginPath(); c.roundRect(b.x, y, b.w, 22, 5); c.fill();
        });
        if (!dead && cur) {
          c.fillStyle = '#ffd166';
          c.beginPath(); c.roundRect(cur.x, cur.y + camY, cur.w, 22, 5); c.fill();
        }
        c.fillStyle = '#fff'; c.font = 'bold 30px system-ui'; c.textAlign = 'center';
        c.fillText(String(score), W / 2, 60);
        if (dead) {
          c.fillStyle = 'rgba(6,10,22,.82)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.font = 'bold 24px system-ui';
          c.fillText('وقع البرج!', W / 2, H / 2 - 20);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('وصلت ' + score + ' دور', W / 2, H / 2 + 12);
          c.font = '14px system-ui'; c.fillStyle = '#8e9cc0';
          c.fillText('دوس تاني عشان تبدأ', W / 2, H / 2 + 44);
        }
      });
      return { destroy() {} };
    }
  });
})();
