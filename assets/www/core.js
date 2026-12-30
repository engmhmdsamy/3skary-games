/* 3SKARY GAMES — core framework
   كل لعبة بتتسجل بـ App.register({id,name,em,cat,cats,desc,start(host)})
   وبتاخد host فيه كل الأدوات المشتركة. */
window.App = (function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- storage (SharedPreferences bridge → localStorage) ---------- */
  const Store = {
    get(k, d) {
      try {
        if (window.AndroidStore) {
          const v = window.AndroidStore.get('skg.' + k);
          if (v !== null && v !== undefined && v !== '') return JSON.parse(v);
        }
      } catch (e) {}
      try { const v = localStorage.getItem('skg.' + k); if (v !== null) return JSON.parse(v); } catch (e) {}
      return d;
    },
    set(k, v) {
      const s = JSON.stringify(v);
      try { if (window.AndroidStore) window.AndroidStore.set('skg.' + k, s); } catch (e) {}
      try { localStorage.setItem('skg.' + k, s); } catch (e) {}
    }
  };

  /* ---------- sound ---------- */
  let actx = null;
  function ac() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (Store.get('muted', false)) return;
    const c = ac(); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      g.gain.value = vol == null ? 0.06 : vol;
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + dur + 0.02);
    } catch (e) {}
  }
  const Sound = {
    tap() { tone(560, 0.05, 'sine', 0.05); },
    move() { tone(340, 0.06, 'triangle', 0.05); },
    ok() { tone(660, 0.09, 'sine', 0.07); setTimeout(() => tone(880, 0.1, 'sine', 0.06), 70); },
    bad() { tone(220, 0.16, 'sawtooth', 0.05, 120); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'sine', 0.07), i * 90)); },
    lose() { [440, 350, 260].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.06), i * 110)); }
  };

  /* ---------- registry ---------- */
  const games = [];
  const cats = [
    { id: 'all', name: 'الكل' },
    { id: 'solo', name: 'فردية' },
    { id: 'brain', name: 'ذكاء وتفكير' },
    { id: 'words', name: 'كلمات' },
    { id: 'friends', name: 'مع الصحاب' },
    { id: 'arcade', name: 'أركيد وسرعة' }
  ];
  let activeCat = 'all', query = '';
  let current = null, currentGame = null, host = null;

  function register(g) { games.push(g); }

  function gameCard(g) {
    const c = el('div', 'gcard');
    c.dataset.id = g.id;
    c.appendChild(el('div', 'em', g.em));
    c.appendChild(el('div', 'nm', g.name));
    c.appendChild(el('div', 'tag', g.tag || ''));
    c.addEventListener('click', () => { Sound.tap(); open(g.id); });
    return c;
  }

  function renderHome() {
    const grid = $('#grid'); grid.innerHTML = '';
    const q = query.trim();
    let list = games.filter(g => (activeCat === 'all' || (g.cats || [g.cat]).indexOf(activeCat) >= 0));
    if (q) list = list.filter(g => (g.name + ' ' + (g.desc || '') + ' ' + (g.keywords || '')).indexOf(q) >= 0);
    if (!list.length) grid.appendChild(el('div', 'empty', 'مفيش لعبة بالاسم ده'));
    list.forEach(g => grid.appendChild(gameCard(g)));
    $('#heroSub').textContent = games.length + ' لعبة أوفلاين · تشتغل من غير نت';
  }

  function renderChips() {
    const box = $('#chips'); box.innerHTML = '';
    cats.forEach(c => {
      const b = el('button', 'chip' + (c.id === activeCat ? ' on' : ''), c.name);
      b.addEventListener('click', () => { activeCat = c.id; Sound.tap(); renderChips(); renderHome(); });
      box.appendChild(b);
    });
  }

  /* ---------- play screen ---------- */
  function cleanup() {
    if (current && typeof current.destroy === 'function') { try { current.destroy(); } catch (e) {} }
    current = null;
    if (host) { host._clean(); }
    host = null;
  }

  function close() {
    cleanup();
    $('#play').classList.add('hidden');
    $('#home').classList.remove('hidden');
    currentGame = null;
    try { if (window.AndroidStore) window.AndroidStore.setScreen('home'); } catch (e) {}
  }

  function open(id) {
    const g = games.filter(x => x.id === id)[0];
    if (!g) return;
    cleanup();
    currentGame = g;
    $('#home').classList.add('hidden');
    $('#play').classList.remove('hidden');
    $('#barTitle').textContent = g.name;
    try { if (window.AndroidStore) window.AndroidStore.setScreen('play'); } catch (e) {}
    startGame(g);
  }

  function startGame(g) {
    if (current && typeof current.destroy === 'function') { try { current.destroy(); } catch (e) {} }
    current = null;
    if (host) host._clean();
    const stage = $('#stage'); stage.innerHTML = '';
    const status = $('#status'); status.innerHTML = '';
    const cleanups = [];
    let raf = null, loopFn = null, running = true;

    const api = {
      root: stage,
      setStatus(html) { status.innerHTML = html; },
      toast(msg, ms) {
        const t = el('div', 'toast', msg); stage.appendChild(t);
        setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, ms || 1200);
      },
      on(target, ev, fn, opts) {
        target.addEventListener(ev, fn, opts);
        cleanups.push(() => target.removeEventListener(ev, fn, opts));
        return fn;
      },
      canvas(w, h) {
        const cv = el('canvas', 'cv'); stage.appendChild(cv);
        const ctx = cv.getContext('2d');
        const obj = { cv, ctx, w, h };
        function fit() {
          const r = stage.getBoundingClientRect();
          const availW = Math.max(60, r.width - 8), availH = Math.max(60, r.height - 8);
          const s = Math.min(availW / w, availH / h);
          const cw = Math.floor(w * s), ch = Math.floor(h * s);
          cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          if (typeof obj.onFit === 'function') obj.onFit();
        }
        obj.fit = fit;
        obj.rect = () => cv.getBoundingClientRect();
        obj.pos = (ev) => {
          const r = cv.getBoundingClientRect();
          const t = ev.touches && ev.touches[0] ? ev.touches[0] : ev;
          return { x: (t.clientX - r.left) * (w / r.width), y: (t.clientY - r.top) * (h / r.height) };
        };
        fit();
        api.on(window, 'resize', fit);
        setTimeout(fit, 60);
        return obj;
      },
      loop(fn) {
        loopFn = fn;
        let last = performance.now();
        function frame(t) {
          if (!running) return;
          const dt = Math.min(0.05, (t - last) / 1000); last = t;
          try { fn(dt, t); } catch (e) { console.error(e); }
          raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
      },
      stopLoop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; },
      keys(map) {
        api.on(window, 'keydown', (e) => {
          const k = e.key;
          if (map[k]) { e.preventDefault(); map[k](); }
        });
      },
      swipe(node, cb) {
        let sx = 0, sy = 0, st = 0, active = false;
        api.on(node, 'touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); active = true; }, { passive: true });
        api.on(node, 'touchmove', (e) => { if (active) e.preventDefault(); }, { passive: false });
        api.on(node, 'touchend', (e) => {
          if (!active) return; active = false;
          const t = e.changedTouches[0];
          const dx = t.clientX - sx, dy = t.clientY - sy;
          if (Date.now() - st > 800) return;
          if (Math.abs(dx) < 18 && Math.abs(dy) < 18) { cb('tap'); return; }
          if (Math.abs(dx) > Math.abs(dy)) cb(dx > 0 ? 'right' : 'left');
          else cb(dy > 0 ? 'down' : 'up');
        }, { passive: true });
      },
      sound: Sound,
      rnd, shuffle,
      store: {
        get: (k, d) => Store.get(g.id + '.' + k, d),
        set: (k, v) => Store.set(g.id + '.' + k, v)
      },
      getBest() { return Store.get(g.id + '.best', 0) || 0; },
      setBest(n) {
        const b = api.getBest();
        if (n > b) { Store.set(g.id + '.best', n); return true; }
        return false;
      },
      bestLabel(fmt) { const b = api.getBest(); return b ? ('أحسن نتيجة: <b>' + (fmt ? fmt(b) : b) + '</b>') : ''; },
      restart() { startGame(g); },
      exit() { close(); },
      _clean() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        cleanups.forEach(fn => { try { fn(); } catch (e) {} });
        cleanups.length = 0;
      }
    };
    host = api;
    try {
      current = g.start(api) || null;
    } catch (err) {
      console.error(err);
      api.setStatus('حصلت مشكلة في اللعبة');
    }
  }

  function boot() {
    renderChips(); renderHome();
    $('#q').addEventListener('input', (e) => { query = e.target.value; renderHome(); });
    $('#backBtn').addEventListener('click', () => { Sound.tap(); close(); });
    $('#restartBtn').addEventListener('click', () => { Sound.tap(); if (currentGame) startGame(currentGame); });
    document.addEventListener('gesturestart', e => e.preventDefault());
    // إعادة فتح اللعبة لو التطبيق اتقفل وهو جوه لعبة
    try {
      const last = window.AndroidStore && window.AndroidStore.lastScreen && window.AndroidStore.lastScreen();
      if (last && last.indexOf('play:') === 0) open(last.slice(5));
    } catch (e) {}
  }

  // بيتنادى من جافا لما المستخدم يدوس زرار الرجوع
  function handleBack() {
    if (currentGame) { close(); return false; }
    return true;
  }

  return { register, boot, open, close, handleBack, games, Store, Sound, rnd, shuffle };
})();
