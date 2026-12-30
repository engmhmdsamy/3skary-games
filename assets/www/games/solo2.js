/* فردية إضافية: المتاهة · تفادي العوائق · لعبة ٢٤ */
(function () {
  const A = window.App, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ============ 1. المتاهة ============ */
  A.register({
    id: 'maze', name: 'المتاهة', em: '🌀', tag: 'فردية', cats: ['solo', 'brain'],
    desc: 'اوصل لآخر المتاهة — كل مستوى أصعب', keywords: 'maze متاهة',
    start(host) {
      const W = 152; // مقاس اللوحة المنطقي
      let n, cell, grid, px, py, level, moves, t, timerId, won;
      const g = host.canvas(W, W);
      const wrap = el('div', 'wrap');
      const info = el('div', 'row');
      wrap.appendChild(info);
      host.root.appendChild(wrap);
      function build(level) {
        n = 9 + level * 2; // خلايا فردية
        if (n > 19) n = 19;
        grid = [];
        for (let y = 0; y < n; y++) { grid.push([]); for (let x = 0; x < n; x++) grid[y].push(1); }
        // حفر المتاهة (recursive backtracker)
        const stack = [[1, 1]];
        grid[1][1] = 0;
        while (stack.length) {
          const [cx, cy] = stack[stack.length - 1];
          const dirs = host.shuffle([[2,0],[-2,0],[0,2],[0,-2]]);
          let moved = false;
          for (const [dx, dy] of dirs) {
            const nx = cx + dx, ny = cy + dy;
            if (nx > 0 && ny > 0 && nx < n - 1 && ny < n - 1 && grid[ny][nx] === 1) {
              grid[cy + dy / 2][cx + dx / 2] = 0;
              grid[ny][nx] = 0;
              stack.push([nx, ny]);
              moved = true;
              break;
            }
          }
          if (!moved) stack.pop();
        }
        grid[n - 2][n - 2] = 0;
        px = 1; py = 1; moves = 0; won = false;
        cell = W / n;
        g.onFit = () => paint();
        paint();
      }
      function paint() {
        const c = g.ctx;
        c.fillStyle = '#101a33'; c.fillRect(0, 0, W, W);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (grid[y][x] === 1) { c.fillStyle = '#2c3a6b'; c.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5); }
        }
        c.fillStyle = '#22c55e';
        c.fillRect((n - 2) * cell + 1, (n - 2) * cell + 1, cell - 2, cell - 2);
        c.fillStyle = '#5ee7ff';
        c.beginPath(); c.arc(px * cell + cell / 2, py * cell + cell / 2, cell * 0.36, 0, 7); c.fill();
        info.innerHTML = '<span class="pill">مستوى <b>' + level + '</b></span><span class="pill">حركات: <b>' + moves + '</b></span>' + (won ? '<span class="pill">وصلت! 🎉 دوس عشان المستوى اللي بعده</span>' : '');
      }
      function move(dx, dy) {
        if (won) { level++; build(level); return; }
        const nx = px + dx, ny = py + dy;
        if (nx < 0 || ny < 0 || nx >= n || ny >= n || grid[ny][nx] === 1) return;
        px = nx; py = ny; moves++;
        host.sound.tap();
        if (px === n - 2 && py === n - 2) { won = true; host.sound.win(); }
        paint();
      }
      host.swipe(g.cv, d => {
        if (d === 'left') move(-1, 0);
        else if (d === 'right') move(1, 0);
        else if (d === 'up') move(0, -1);
        else if (d === 'down') move(0, 1);
        else if (d === 'tap' && won) { level++; build(level); }
      });
      host.keys({
        ArrowLeft: () => move(-1, 0), ArrowRight: () => move(1, 0),
        ArrowUp: () => move(0, -1), ArrowDown: () => move(0, 1)
      });
      level = 1;
      build(level);
      return { destroy() {} };
    }
  });

  /* ============ 2. تفادي العوائق ============ */
  A.register({
    id: 'dodger', name: 'تفادي العوائق', em: '🚧', tag: 'فردية', cats: ['solo', 'arcade'],
    desc: 'هرب من العوائق اللي بتقع — كل ثانية بنقطة', keywords: 'dodger runner',
    start(host) {
      const W = 320, H = 460;
      const g = host.canvas(W, H);
      let player, obs, t, score, lives, over, spawnT, speed;
      function reset() {
        player = { x: W / 2, w: 44, h: 18 };
        obs = []; t = 0; score = 0; lives = 3; over = false; spawnT = 0; speed = 150;
      }
      g.cv.addEventListener('touchmove', e => {
        const p = g.pos(e);
        player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, p.x));
        e.preventDefault();
      }, { passive: false });
      g.cv.addEventListener('mousemove', e => {
        const p = g.pos(e);
        player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, p.x));
      });
      g.cv.addEventListener('click', () => { if (over) reset(); });
      host.keys({
        ArrowLeft: () => player.x = Math.max(player.w / 2, player.x - 24),
        ArrowRight: () => player.x = Math.min(W - player.w / 2, player.x + 24)
      });
      reset();
      host.loop(dt => {
        const c = g.ctx;
        if (!over) {
          t += dt; score = Math.floor(t * 10);
          spawnT += dt;
          speed = 150 + t * 9;
          if (spawnT > Math.max(0.28, 0.75 - t * 0.02)) {
            spawnT = 0;
            const w = 26 + host.rnd(40);
            obs.push({ x: host.rnd(W - w), y: -20, w, h: 16 });
          }
          obs.forEach(o => o.y += speed * dt);
          obs = obs.filter(o => {
            const hit = o.y + o.h > H - 40 && o.y < H - 22 && o.x < player.x + player.w / 2 && o.x + o.w > player.x - player.w / 2;
            if (hit) { lives--; host.sound.bad(); return false; }
            return o.y < H + 30;
          });
          if (lives <= 0) { over = true; host.sound.lose(); host.setBest(score); }
        }
        c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#18213f'; c.fillRect(0, H - 20, W, 20);
        obs.forEach(o => { c.fillStyle = '#ff5d8f'; c.beginPath(); c.roundRect(o.x, o.y, o.w, o.h, 4); c.fill(); });
        c.fillStyle = '#5ee7ff';
        c.beginPath(); c.roundRect(player.x - player.w / 2, H - 40, player.w, player.h, 6); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 22px system-ui'; c.textAlign = 'right';
        c.fillText(String(score), W - 10, 30);
        c.font = '14px system-ui'; c.textAlign = 'left'; c.fillStyle = '#ff8080';
        c.fillText('❤️'.repeat(Math.max(0, lives)), 10, 28);
        if (over) {
          c.fillStyle = 'rgba(6,10,22,.82)'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px system-ui';
          c.fillText('خبطت!', W / 2, H / 2 - 20);
          c.font = '16px system-ui'; c.fillStyle = '#9ecbff';
          c.fillText('نقاطك ' + score + ' · أحسن ' + Math.max(host.getBest(), score), W / 2, H / 2 + 14);
          c.font = '14px system-ui'; c.fillStyle = '#8e9cc0';
          c.fillText('دوس عشان تلعب تاني', W / 2, H / 2 + 46);
        }
      });
      return { destroy() {} };
    }
  });

  /* ============ 3. لعبة ٢٤ ============ */
  A.register({
    id: 'twentyfour', name: 'لعبة ٢٤', em: '🧮', tag: 'ذكاء', cats: ['brain', 'solo'],
    desc: 'استخدم الأربع أرقام واعمل ٢٤', keywords: '24 game numbers',
    start(host) {
      let nums, ops, sel, score, over;
      const wrap = el('div', 'wrap');
      const top = el('div', 'row');
      const numRow = el('div', 'row');
      const opRow = el('div', 'row');
      const status = el('div', 'pill', '');
      const btns = el('div', 'btnRow');
      wrap.appendChild(top); wrap.appendChild(numRow); wrap.appendChild(opRow); wrap.appendChild(status); wrap.appendChild(btns);
      host.root.appendChild(wrap);
      function canMake24(list) {
        const target = 24;
        function go(arr) {
          if (arr.length === 1) return Math.abs(arr[0].v - target) < 1e-6;
          for (let i = 0; i < arr.length; i++) for (let j = 0; j < arr.length; j++) {
            if (i === j) continue;
            const a = arr[i], b = arr[j];
            const rest = arr.filter((_, k) => k !== i && k !== j);
            const cands = [{ v: a.v + b.v }, { v: a.v * b.v }, { v: a.v - b.v }];
            if (Math.abs(b.v) > 1e-9) cands.push({ v: a.v / b.v });
            for (const c of cands) if (go(rest.concat([c]))) return true;
          }
          return false;
        }
        return go(list.map(v => ({ v })));
      }
      function newRound() {
        let tries = 0;
        do {
          nums = [0,0,0,0].map(() => 1 + host.rnd(9));
          tries++;
        } while (!canMake24(nums.slice()) && tries < 400);
        sel = { a: null, op: null, b: null };
        over = false;
        paint();
      }
      function reset() { score = 0; newRound(); }
      function paint() {
        top.innerHTML = '<span class="pill">نقاط: <b>' + score + '</b></span>';
        numRow.innerHTML = '';
        nums.forEach((v, i) => {
          const b = el('button', 'btn ghost', String(v));
          b.style.fontSize = '7vmin'; b.style.minWidth = '60px'; b.style.padding = '10px 6px';
          if (sel.a === i) b.style.background = 'rgba(0,210,255,.35)';
          if (sel.b === i) b.style.background = 'rgba(255,159,104,.35)';
          b.addEventListener('click', () => pickNum(i));
          numRow.appendChild(b);
        });
        opRow.innerHTML = '';
        ['+', '−', '×', '÷'].forEach(o => {
          const b = el('button', 'btn ghost', o);
          b.style.fontSize = '22px'; b.style.minWidth = '54px';
          if (sel.op === o) b.style.background = 'rgba(34,197,94,.35)';
          b.addEventListener('click', () => { sel.op = o; host.sound.tap(); paint(); });
          opRow.appendChild(b);
        });
        if (!over) status.innerHTML = 'دوس على رقم، بعدين العملية، بعدين الرقم التاني';
      }
      function pickNum(i) {
        if (over) return;
        if (sel.a === null) { sel.a = i; host.sound.tap(); paint(); return; }
        if (sel.a === i) { sel.a = null; paint(); return; }
        if (sel.b === null) {
          if (!sel.op) { sel.a = i; paint(); return; }
          sel.b = i;
          compute();
          return;
        }
        sel = { a: i, op: null, b: null };
        paint();
      }
      function compute() {
        const a = nums[sel.a], b = nums[sel.b];
        let r;
        if (sel.op === '+') r = a + b;
        else if (sel.op === '−') r = a - b;
        else if (sel.op === '×') r = a * b;
        else r = b === 0 ? null : a / b;
        if (r === null || !isFinite(r)) { host.sound.bad(); sel = { a: null, op: null, b: null }; paint(); return; }
        r = Math.round(r * 1000) / 1000;
        nums = nums.filter((_, k) => k !== sel.a && k !== sel.b).concat([r]);
        sel = { a: null, op: null, b: null };
        host.sound.move();
        paint();
        if (nums.length === 1) {
          if (Math.abs(nums[0] - 24) < 1e-6) {
            score++; host.sound.win(); over = true;
            status.innerHTML = '٢٤ صح! 🎉';
            btns.innerHTML = '';
            const nb = el('button', 'btn', 'الرقم اللي بعده'); nb.addEventListener('click', newRound); btns.appendChild(nb);
          } else {
            host.sound.lose(); over = true;
            status.innerHTML = 'وصلت لـ <b>' + nums[0] + '</b> مش ٢٤ — جرّب تاني';
            btns.innerHTML = '';
            const nb = el('button', 'btn', 'من الأول'); nb.addEventListener('click', newRound); btns.appendChild(nb);
          }
        }
      }
      reset();
      return { destroy() {} };
    }
  });
})();
