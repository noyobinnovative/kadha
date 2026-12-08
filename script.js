/* =========================================================
   Kadha — interactions & micro-animations (all pages)
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Studio WhatsApp number: country code + number, digits only
  const WHATSAPP = '919400022883';

  /* ---------- Loader (first visit) / curtain (later pages) ---------- */
  let started = false;
  const finishLoading = () => {
    if (started) return;
    started = true;
    body.classList.remove('is-loading', 'is-entering');
    body.classList.add('is-loaded');
    try { sessionStorage.setItem('kadha-seen', '1'); } catch (e) {}
    startHero();
  };
  if (body.classList.contains('no-loader')) {
    requestAnimationFrame(() => setTimeout(finishLoading, 120));
  } else {
    addEventListener('load', () => setTimeout(finishLoading, reduce ? 0 : 1500));
    setTimeout(finishLoading, 4500); // safety net if an image hangs
  }

  /* Page transition: curtain drops, then navigate */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!/\.html(\?[^#]*)?(#.*)?$/.test(href)) return;
    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) { // same page
      if (!url.hash) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); setMenu(false); }
      return;
    }
    e.preventDefault();
    body.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, reduce ? 0 : 650);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) body.classList.remove('is-leaving'); });

  /* ---------- Toast + haptics ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  };
  const buzz = (ms = 8) => { if (navigator.vibrate) navigator.vibrate(ms); };

  /* ---------- Header + progress + back-to-top ---------- */
  const nav = $('#nav');
  const progress = $('.progress');
  const toTop = $('#toTop');
  const ring = $('.to-top__ring circle');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(y / max, 1) : 0;
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * 0.6 && !body.classList.contains('menu-open'));
    lastY = y;
    progress.style.transform = `scaleX(${p})`;
    toTop.classList.toggle('is-on', y > innerHeight * 0.8);
    ring.style.setProperty('--off', 100.5 * (1 - p));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => { buzz(); scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger');
  const menu = $('#menu');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
  }
  burger.addEventListener('click', () => { buzz(); setMenu(!body.classList.contains('menu-open')); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Hero slideshow (home) ---------- */
  const slides = $$('.hero__slide');
  const dots = $$('.hero__dots button');
  let current = 0, heroTimer;
  const goSlide = (i) => {
    if (!slides.length) return;
    slides[current].classList.remove('is-active');
    dots[current].classList.remove('is-active');
    current = (i + slides.length) % slides.length;
    const img = slides[current].querySelector('img');
    img.style.animation = 'none'; void img.offsetHeight; img.style.animation = '';
    slides[current].classList.add('is-active');
    dots[current].classList.add('is-active');
  };
  function startHero() {
    clearInterval(heroTimer);
    if (slides.length > 1 && !reduce) heroTimer = setInterval(() => goSlide(current + 1), 6000);
  }
  dots.forEach((d, i) => d.addEventListener('click', () => { goSlide(i); startHero(); }));
  const hero = $('.hero');
  if (hero) {
    let hx = null;
    hero.addEventListener('touchstart', (e) => { hx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (hx === null) return;
      const dx = e.changedTouches[0].clientX - hx;
      if (Math.abs(dx) > 50) { goSlide(current + (dx < 0 ? 1 : -1)); startHero(); }
      hx = null;
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  $$('.reveal').forEach((el) => revealObs.observe(el));

  /* ---------- Counters ---------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, dur = 1800, t0 = performance.now();
      const tick = (t) => {
        const k = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countObs.observe(el));

  /* ---------- Parallax + process line ---------- */
  const parallax = $$('[data-speed]');
  const steps = $('.steps');
  let ticking = false;
  const frame = () => {
    const vh = innerHeight;
    parallax.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const offset = (r.top + r.height / 2 - vh / 2) * +el.dataset.speed;
      el.style.translate = `0 ${offset.toFixed(1)}px`;
    });
    if (steps) {
      const r = steps.getBoundingClientRect();
      const fill = Math.min(Math.max((vh * 0.65 - r.top) / r.height, 0), 1);
      steps.style.setProperty('--fill', (fill * 100).toFixed(1) + '%');
    }
    ticking = false;
  };
  if (!reduce) {
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(frame); ticking = true; } }, { passive: true });
    frame();
  }

  /* ---------- Ripple on tap ---------- */
  $$('.ripple').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const w = document.createElement('span');
      w.className = 'ripple-wave';
      w.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(w);
      setTimeout(() => w.remove(), 700);
    });
  });

  /* ---------- Desktop: magnetic buttons, cursor, tilt ---------- */
  if (finePointer && !reduce) {
    $$('.magnetic').forEach((el) => {
      const inner = el.querySelector('span');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${x}px, ${y}px)`;
        if (inner) inner.style.transform = `translate(${x * 0.4}px, ${y * 0.4}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; if (inner) inner.style.transform = ''; });
    });

    const cursor = $('.cursor');
    const label = $('.cursor__label');
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; cursor.classList.remove('is-hidden'); });
    document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
    const loop = () => {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$('a, button, .pick, input, textarea, summary').forEach((el) => {
      el.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-hover'));
    });
    $$('.g-item, .film').forEach((el) => {
      el.addEventListener('pointerenter', () => { cursor.classList.add('is-view'); label.textContent = el.classList.contains('film') ? 'Play' : 'View'; });
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-view'));
    });

    $$('.tilt').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
        card.style.setProperty('--ry', (px - 0.5) * 8 + 'deg');
        card.style.setProperty('--rx', (0.5 - py) * 8 + 'deg');
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); });
    });
  }

  /* ---------- Gallery filters (portfolio) ---------- */
  const items = $$('.g-item');
  const pill = $('.filters__pill');
  if (pill) {
    const chips = $$('.chip');
    const movePill = (chip) => { pill.style.width = chip.offsetWidth + 'px'; pill.style.transform = `translateX(${chip.offsetLeft}px)`; };
    const sync = () => movePill($('.chip.is-active'));
    sync();
    addEventListener('resize', sync);
    if (document.fonts) document.fonts.ready.then(sync);

    chips.forEach((chip) => chip.addEventListener('click', () => {
      if (chip.classList.contains('is-active')) return;
      buzz();
      chips.forEach((c) => c.classList.toggle('is-active', c === chip));
      movePill(chip);
      const f = chip.dataset.filter;
      items.forEach((it) => it.classList.add('is-out'));
      setTimeout(() => {
        let n = 0;
        items.forEach((it) => {
          const show = f === 'all' || it.dataset.cat === f;
          it.classList.remove('is-out', 'is-pop');
          it.classList.toggle('is-gone', !show);
          if (show) { it.style.animationDelay = (n++ * 0.06) + 's'; void it.offsetWidth; it.classList.add('is-pop'); }
        });
      }, 320);
    }));
  }

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  if (lb && items.length) {
    const lbImg = $('.lightbox__fig img');
    const lbTitle = $('.lightbox figcaption span');
    const lbPlace = $('.lightbox figcaption small');
    const lbCount = $('.lightbox__count');
    let lbList = [], lbIndex = 0;

    const fillLb = (dir = 0) => {
      const it = lbList[lbIndex];
      const src = it.querySelector('img').src.replace(/w=\d+/, 'w=1600');
      const swap = () => {
        lbImg.src = src;
        lbImg.alt = it.querySelector('img').alt;
        lbTitle.textContent = it.dataset.title;
        lbPlace.textContent = it.dataset.place;
        lbCount.textContent = `${lbIndex + 1} / ${lbList.length}`;
      };
      if (!dir) return swap();
      lbImg.style.setProperty('--dir', dir * -24 + 'px');
      lbImg.classList.add('is-swapping');
      setTimeout(() => {
        swap();
        lbImg.style.setProperty('--dir', dir * 24 + 'px');
        requestAnimationFrame(() => lbImg.classList.remove('is-swapping'));
      }, 220);
    };
    const openLb = (item) => {
      lbList = items.filter((i) => !i.classList.contains('is-gone'));
      lbIndex = lbList.indexOf(item);
      fillLb();
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      body.classList.add('lb-open');
    };
    const closeLb = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); body.classList.remove('lb-open'); };
    const stepLb = (d) => { lbIndex = (lbIndex + d + lbList.length) % lbList.length; fillLb(d); buzz(); };

    items.forEach((it) => it.addEventListener('click', () => openLb(it)));
    $('.lightbox__close').addEventListener('click', closeLb);
    $('.lightbox__prev').addEventListener('click', () => stepLb(-1));
    $('.lightbox__next').addEventListener('click', () => stepLb(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') stepLb(1);
      if (e.key === 'ArrowLeft') stepLb(-1);
    });
    let lx = null, ly = null;
    lb.addEventListener('touchstart', (e) => { lx = e.touches[0].clientX; ly = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (lx === null) return;
      const dx = e.changedTouches[0].clientX - lx, dy = e.changedTouches[0].clientY - ly;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) stepLb(dx < 0 ? 1 : -1);
      else if (dy > 90) closeLb(); // swipe down to close
      lx = ly = null;
    });
  }

  /* ---------- Films ---------- */
  $$('.film').forEach((f) => f.addEventListener('click', () => {
    buzz(12);
    const url = f.dataset.video;
    if (url) window.open(url, '_blank', 'noopener');
    else toast('This film is coming soon ✦');
  }));

  /* ---------- Testimonials ---------- */
  const track = $('#quotes');
  if (track) {
    const quotes = $$('.quote', track);
    const qDots = $('#quoteDots');
    const gap = 16;
    let qTimer;
    const restartQ = () => {
      clearInterval(qTimer);
      if (reduce) return;
      qTimer = setInterval(() => {
        const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
        track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + quotes[0].offsetWidth + gap, behavior: 'smooth' });
      }, 5500);
    };
    quotes.forEach((q, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `Testimonial ${i + 1}`);
      b.addEventListener('click', () => { track.scrollTo({ left: q.offsetLeft - track.offsetLeft, behavior: 'smooth' }); restartQ(); });
      qDots.appendChild(b);
    });
    const qButtons = $$('button', qDots);
    const setQDot = () => {
      const i = Math.min(Math.round(track.scrollLeft / (quotes[0].offsetWidth + gap)), quotes.length - 1);
      qButtons.forEach((b, k) => b.classList.toggle('is-active', k === i));
    };
    track.addEventListener('scroll', setQDot, { passive: true });
    track.addEventListener('touchstart', () => clearInterval(qTimer), { passive: true });
    track.addEventListener('touchend', restartQ);
    setQDot();
    restartQ();
  }

  /* ---------- FAQ: one open at a time ---------- */
  const qas = $$('.qa');
  qas.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) { buzz(6); qas.forEach((o) => { if (o !== d) o.open = false; }); }
  }));

  /* ---------- Contact form ---------- */
  const form = $('#form');
  if (form) {
    const submit = $('.submit', form);
    $$('.pick input', form).forEach((i) => i.addEventListener('change', () => buzz(6)));
    $$('.field input', form).forEach((i) => i.addEventListener('input', () => i.closest('.field').classList.remove('is-error')));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      ['#f-name', '#f-phone'].forEach((sel) => {
        const input = $(sel);
        const field = input.closest('.field');
        const valid = sel === '#f-phone' ? /^[+\d][\d\s-]{7,}$/.test(input.value.trim()) : input.value.trim().length > 1;
        field.classList.remove('is-error');
        if (!valid) { void field.offsetWidth; field.classList.add('is-error'); ok = false; }
      });
      if (!ok) { buzz([10, 40, 10]); toast('Please add your name and phone number'); return; }

      const data = new FormData(form);
      const msg = `Hi Kadha! ✦\nName: ${data.get('name')}\nPhone: ${data.get('phone')}\nDate: ${data.get('date') || '—'}\nVenue: ${data.get('place') || '—'}\nLooking for: ${data.getAll('need').join(', ') || '—'}\n${data.get('message') || ''}`;

      submit.classList.add('is-sending');
      setTimeout(() => {
        submit.classList.remove('is-sending');
        submit.classList.add('is-sent');
        buzz(20);
        toast('Thank you! We will reach out within 24 hours.');
        if (!/^910+$/.test(WHATSAPP)) window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
        setTimeout(() => { submit.classList.remove('is-sent'); form.reset(); }, 3200);
      }, 700);
    });
  }

  /* ---------- Recent stories: shatter-to-mosaic on scroll ---------- */
  const mosaicSec = $('.mosaic');
  if (mosaicSec) initMosaic(mosaicSec);

  function initMosaic(sec) {
    const canvas = $('.mosaic__canvas', sec);
    const ctx = canvas.getContext('2d');
    const intro = $('.mosaic__intro', sec);
    const tag = $('.mosaic__tag', sec);
    const hint = $('.mosaic__hint', sec);
    const SERIF = '"Cormorant Garamond", Georgia, serif';
    const BG = '#f8f3ec', INK = '#16110e', GOLD = '#b98a4e';

    // Timeline, in scroll-progress units (0 → 1 across the pinned section)
    const TXT_START = 0.05, TXT_SPAN = 0.40, TXT_DUR = 0.17;  // letters break apart left → right
    const IMG_START = 0.10, IMG_SPAN = 0.50, IMG_DUR = 0.15;  // photo tiles assemble behind the wave
    const DONE_AT = 0.84;

    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const easeIn = (t) => t * t;

    let ready = false;
    const imgs = sec.dataset.images.split(',').map((src) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.decoding = 'async';
      im.onload = () => { if (ready) draw(cur); };
      im.src = src;
      return im;
    });

    let W = 0, H = 0, dpr = 1, cs = 5, cell = 60;
    let parts = [], runs = [], cells = [], textCanvas = null;
    let target = 0, cur = 0, raf = 0, builtW = 0, builtH = 0, active = true;

    function build() {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height; builtW = innerWidth; builtH = H;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      /* 1. Rasterise the words, then sample them into square particles */
      const lines = [
        { t: 'Recent', font: '600', color: INK },
        { t: 'stories.', font: 'italic 500', color: GOLD },
      ];
      const meas = document.createElement('canvas').getContext('2d');
      const widest = Math.max(...lines.map((l) => { meas.font = `${l.font} 100px ${SERIF}`; return meas.measureText(l.t).width; }));
      const fs = Math.min((W * 0.84) / widest * 100, H * 0.25, 240);
      cs = Math.max(4, Math.round(fs / 19));           // particle (pixel) size scales with type

      textCanvas = document.createElement('canvas');
      textCanvas.width = canvas.width; textCanvas.height = canvas.height;
      const t = textCanvas.getContext('2d', { willReadFrequently: true });
      t.setTransform(dpr, 0, 0, dpr, 0, 0);
      t.textAlign = 'center';
      const lh = fs * 0.9;
      const b1 = H * 0.46 - (lh - 0.62 * fs) / 2;
      lines.forEach((l, i) => { t.font = `${l.font} ${fs}px ${SERIF}`; t.fillStyle = l.color; t.fillText(l.t, W / 2, b1 + i * lh); });

      const data = t.getImageData(0, 0, textCanvas.width, textCanvas.height).data;
      const tw = textCanvas.width;
      parts = [];
      let minX = W, maxX = 0;
      for (let y = 0; y < H; y += cs) {
        for (let x = 0; x < W; x += cs) {
          const k = (Math.round((y + cs / 2) * dpr) * tw + Math.round((x + cs / 2) * dpr)) * 4;
          if (data[k + 3] > 100) {
            parts.push({ x, y, gold: data[k] > 110 });
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
      }
      const spanX = Math.max(1, maxX - minX);
      const far = W < 600 ? 0.8 : 1.25;
      const colMin = new Map();
      parts.forEach((p) => {
        p.t0 = TXT_START + ((p.x - minX) / spanX) * TXT_SPAN + Math.random() * 0.05;
        const ang = Math.PI + (Math.random() - 0.5) * Math.PI * 1.4;   // drift mostly back/left, spread up & down
        const dist = (30 + Math.random() * 170) * far;
        p.dx = Math.cos(ang) * dist;
        p.dy = Math.sin(ang) * dist;
        p.s = 0.7 + Math.random() * 1.9;                                // chunky squares: some grow, some shrink
        colMin.set(p.x, Math.min(colMin.get(p.x) ?? 9, p.t0));
      });
      // columns of still-intact type are drawn crisp from the raster (merged into runs)
      runs = [...colMin.entries()].sort((a, b) => a[0] - b[0]).map(([x, min]) => ({ x, min }));

      /* 2. Bento grid of photos, sliced into square tiles */
      const nC = W < 600 ? 6 : W < 1000 ? 9 : 14;
      cell = W / nC;
      const nR = Math.ceil(H / cell);
      const grid = Array.from({ length: nR }, () => Array(nC).fill(-1));
      const rects = [];
      for (let r0 = 0; r0 < nR; r0++) {
        for (let c0 = 0; c0 < nC; c0++) {
          if (grid[r0][c0] >= 0) continue;
          let w = Math.random() < 0.1 ? 1 : 2 + (Math.random() < 0.45 ? 1 : 0);
          let h = w === 1 ? 1 : 2 + Math.floor(Math.random() * 3);
          w = Math.min(w, nC - c0);
          for (let k = 1; k < w; k++) if (grid[r0][c0 + k] >= 0) { w = k; break; }
          h = Math.min(h, nR - r0);
          outer: for (let i = 1; i < h; i++) for (let k = 0; k < w; k++) if (grid[r0 + i][c0 + k] >= 0) { h = i; break outer; }
          const id = rects.length;
          // pick a photo that differs from the neighbours on the left and above
          const near = new Set();
          if (c0 > 0) for (let i = 0; i < h; i++) { const n = grid[r0 + i][c0 - 1]; if (n >= 0) near.add(rects[n].idx); }
          if (r0 > 0) for (let k = -1; k <= w; k++) { const n = grid[r0 - 1][c0 + k]; if (n !== undefined && n >= 0) near.add(rects[n].idx); }
          let idx = (id * 5) % imgs.length;
          for (let tries = 0; near.has(idx) && tries < imgs.length; tries++) idx = (idx + 1) % imgs.length;
          rects.push({ c: c0, r: r0, w, h, idx, img: imgs[idx], ox: Math.random(), oy: 0.2 + Math.random() * 0.6, map: null });
          for (let i = 0; i < h; i++) for (let k = 0; k < w; k++) grid[r0 + i][c0 + k] = id;
        }
      }
      cells = [];
      for (let r0 = 0; r0 < nR; r0++) {
        for (let c0 = 0; c0 < nC; c0++) {
          cells.push({
            c: c0, r: r0, rect: rects[grid[r0][c0]],
            t1: IMG_START + (c0 / Math.max(1, nC - 1)) * IMG_SPAN + Math.random() * 0.12,
            dx: (Math.random() - 0.25) * cell * 2.6,
            dy: (Math.random() - 0.5) * cell * 2.6,
          });
        }
      }
      ready = true;
    }

    // cover-fit mapping of an image onto a bento rect (computed once the image has loaded)
    function mapRect(rc) {
      const im = rc.img;
      if (!im.complete || !im.naturalWidth) return null;
      if (rc.map) return rc.map;
      const rw = rc.w * cell, rh = rc.h * cell;
      const k = Math.max(rw / im.naturalWidth, rh / im.naturalHeight);
      const sw = rw / k, sh = rh / k;
      rc.map = { k, sx: (im.naturalWidth - sw) * rc.ox, sy: (im.naturalHeight - sh) * rc.oy };
      return rc.map;
    }

    function draw(p) {
      if (!ready) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);

      // photo tiles
      const gap = 1.5;
      for (const c of cells) {
        const q = clamp((p - c.t1) / IMG_DUR);
        if (q <= 0) continue;
        const e = easeOut(q);
        const size = cell * (0.3 + 0.7 * e);
        const x = c.c * cell + (cell - size) / 2 + c.dx * (1 - e);
        const y = c.r * cell + (cell - size) / 2 + c.dy * (1 - e);
        ctx.globalAlpha = Math.min(1, q * 2.2);
        const m = mapRect(c.rect);
        if (m) {
          const ox = (c.c - c.rect.c) * cell, oy = (c.r - c.rect.r) * cell;
          ctx.drawImage(c.rect.img, m.sx + ox / m.k, m.sy + oy / m.k, cell / m.k, cell / m.k, x + gap / 2, y + gap / 2, size - gap, size - gap);
        } else {
          ctx.fillStyle = '#d8c8b4';
          ctx.fillRect(x + gap / 2, y + gap / 2, size - gap, size - gap);
        }
      }

      // intact type: crisp slices for columns the wave hasn't reached yet
      ctx.globalAlpha = 1;
      for (let i = 0; i < runs.length; i++) {
        if (p >= runs[i].min) continue;
        let j = i;
        while (j + 1 < runs.length && p < runs[j + 1].min && runs[j + 1].x === runs[j].x + cs) j++;
        const x0 = runs[i].x, w = runs[j].x + cs - x0;
        ctx.drawImage(textCanvas, x0 * dpr, 0, w * dpr, textCanvas.height, x0, 0, w, H);
        i = j;
      }

      // shattering squares: first split into a pixel grid, then scatter and fade
      for (const gold of [false, true]) {
        ctx.fillStyle = gold ? GOLD : INK;
        for (const pt of parts) {
          if (pt.gold !== gold) continue;
          const u = (p - pt.t0) / TXT_DUR;
          if (u <= 0 || u >= 1) continue;
          const split = clamp(u / 0.2);
          const m = easeIn(clamp((u - 0.14) / 0.86));
          const size = cs * (1 - 0.3 * split) * (1 + (pt.s - 1) * m);
          ctx.globalAlpha = 1 - m * m;
          ctx.fillRect(pt.x + (cs - size) / 2 + pt.dx * m, pt.y + (cs - size) / 2 + pt.dy * m, size, size);
        }
      }
      ctx.globalAlpha = 1;

      // HTML overlays
      intro.style.opacity = 1 - clamp((p - 0.03) / 0.08);
      tag.style.opacity = 1 - clamp((p - 0.06) / 0.12);
      hint.style.opacity = 1 - clamp(p / 0.04);
      sec.classList.toggle('is-done', p > DONE_AT);
    }

    const progress = () => {
      const r = sec.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - innerHeight));
    };
    const tick = () => {
      cur += (target - cur) * 0.16;                 // eased follow = buttery feel on touch scroll
      if (Math.abs(target - cur) < 0.0004) cur = target;
      draw(cur);
      raf = cur !== target ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      if (!active) return;
      target = progress();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      build();
      if (reduce) { draw(1); return; }
      target = cur = progress();
      draw(cur);
      addEventListener('scroll', onScroll, { passive: true });
      new IntersectionObserver(([e]) => { active = e.isIntersecting; if (active) onScroll(); }, { rootMargin: '200px 0px' }).observe(sec);
    };
    let rT;
    addEventListener('resize', () => {
      clearTimeout(rT);
      rT = setTimeout(() => {
        // ignore mobile URL-bar height jitter; rebuild on real size changes
        if (innerWidth !== builtW || Math.abs(canvas.getBoundingClientRect().height - builtH) > 120) { build(); draw(reduce ? 1 : cur); }
      }, 200);
    });

    const fontsReady = document.fonts
      ? Promise.all([document.fonts.load(`600 100px ${SERIF}`), document.fonts.load(`italic 500 100px ${SERIF}`)]).catch(() => {})
      : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(start);
  }

  /* ---------- Scroll-scene helper: calls render(progress 0→1) while a tall section is pinned ---------- */
  function scene(sec, render) {
    let raf = 0, near = true;
    const prog = () => {
      const r = sec.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    };
    const run = () => { raf = 0; render(prog()); };
    const kick = () => { if (!near) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(run); };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', () => { near = true; kick(); });
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) kick(); }, { rootMargin: '300px 0px' }).observe(sec);
    render(prog());
  }
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Welcome: sentence lights up word by word, then photos rise (new layout every visit) ---------- */
  const wordsSec = $('.words');
  if (wordsSec) {
    const text = $('.words__text', wordsSec);
    // split text into word spans (keeping <em>)
    const split = (node, into) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { into.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = w;
            into.appendChild(s);
          });
        } else if (n.nodeType === 1) {
          const el = document.createElement(n.nodeName.toLowerCase());
          split(n, el);
          into.appendChild(el);
        }
      });
    };
    const holder = document.createElement('span');
    split(text, holder);
    text.replaceChildren(...holder.childNodes);
    const ws = $$('.w', text);

    // photos: random order, side, size, tilt and depth on every page load
    const layer = $('.words__photos', wordsSec);
    const srcs = shuffle(wordsSec.dataset.images.split(','));
    const mobile = innerWidth < 700;
    let lastSide = Math.random() < 0.5 ? -1 : 1;
    const photos = srcs.map((src, k) => {
      const f = document.createElement('figure');
      f.className = 'words__photo';
      const side = Math.random() < 0.75 ? -lastSide : lastSide;   // mostly alternate sides
      lastSide = side;
      const centre = Math.random() < 0.15;
      const xPct = centre ? 38 + Math.random() * 14 : side < 0 ? 2 + Math.random() * 22 : 66 + Math.random() * 24;
      const w = mobile ? 30 + Math.random() * 16 : 12 + Math.random() * 9;  // vw
      const ratio = [1.25, 1.33, 1, 1.5][Math.floor(Math.random() * 4)];
      const front = !centre && Math.random() < 0.35;
      f.style.cssText = `left:${xPct}%;width:${w}vw;aspect-ratio:1/${ratio};z-index:${front ? 3 : 1}`;
      if (!front) f.classList.add('is-back');
      f.innerHTML = `<img src="${src}" alt="" loading="lazy" />`;
      layer.appendChild(f);
      return {
        f,
        start: 0.4 + k * 0.06 + Math.random() * 0.05,
        dur: 0.3 + Math.random() * 0.14,
        rot: (Math.random() - 0.5) * 14,
        spin: (Math.random() - 0.5) * 10,
      };
    });

    scene(wordsSec, (p) => {
      const n = ws.length;
      const pr = clamp01((p - 0.02) / 0.4) * (n + 4);
      ws.forEach((w, k) => { w.style.opacity = (0.12 + 0.88 * clamp01((pr - k) / 4)).toFixed(3); });
      const H = innerHeight;
      photos.forEach((ph) => {
        const u = (p - ph.start) / ph.dur;
        if (u <= 0 || u >= 1) { ph.f.style.visibility = 'hidden'; return; }
        const h = ph.f.offsetHeight || 300;
        const y = H * 1.05 + (-(h + H * 0.15) - H * 1.05) * u;
        ph.f.style.visibility = 'visible';
        ph.f.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${(ph.rot + ph.spin * u).toFixed(2)}deg) scale(${(0.92 + 0.12 * u).toFixed(3)})`;
      });
    });
  }

  /* ---------- Testimonials: cards fly up through 3D space ---------- */
  const flySec = $('.fly');
  if (flySec) {
    const cards = $$('.tcard', flySec);
    const head = $('.fly__head', flySec);
    const N = cards.length;
    const S = 0.6, L = 1.6, total = (N - 1) * S + L;
    const lanesD = shuffle([-0.3, -0.1, 0.12, 0.3]);
    let prevLane = null;
    const conf = cards.map((c, i) => {
      let lane;
      if (innerWidth < 700) lane = (i % 2 ? 0.09 : -0.09) + (Math.random() - 0.5) * 0.06;
      else { do { lane = lanesD[Math.floor(Math.random() * lanesD.length)]; } while (lane === prevLane); prevLane = lane; }
      return { c, lane, side: lane < 0 ? 1 : -1, tiltX: (Math.random() - 0.5) * 8 };
    });
    scene(flySec, (p) => {
      const W = innerWidth, H = innerHeight;
      head.style.opacity = (1 - 0.7 * clamp01((p - 0.9) / 0.1)).toFixed(3);   // heading stays, softens at the very end
      conf.forEach(({ c, lane, side, tiltX }, i) => {
        const u = (p * total * 1.02 - i * S) / L;
        if (u <= 0 || u >= 1) { c.style.visibility = 'hidden'; return; }
        const y = H * 0.62 + (-H * 0.78 - H * 0.62) * u;
        const z = u < 0.5 ? -700 * Math.pow(1 - 2 * u, 2) : -380 * Math.pow(2 * u - 1, 2);
        const ry = u < 0.5 ? side * 72 * Math.pow(1 - 2 * u, 1.4) : -side * 28 * (2 * u - 1);
        const rx = 14 * (0.5 - u) + tiltX * (1 - Math.abs(1 - 2 * u));
        c.style.visibility = 'visible';
        c.style.opacity = (clamp01(u / 0.12) * clamp01((1 - u) / 0.16)).toFixed(3);
        c.style.transform = `translate(-50%, -50%) translate3d(${(lane * W).toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
    });
  }

  /* ---------- Portfolio: row of spinning CDs ---------- */
  const cdSec = $('.cds');
  if (cdSec && window.KADHA) {
    const data = window.KADHA.clients;
    const stage = $('.cds__stage', cdSec);
    const N = data.length;
    stage.innerHTML = data.map((c, i) =>
      `<button class="cd" data-i="${i}" aria-label="${c.name}, ${c.kind}"><span class="cd__roll"><span class="cd__face" style="background-image:url('${window.KADHA.img(c.cover, 700)}')"><span class="cd__print"><b>${c.name.replace('&', '&amp;')}</b><small>Kadha · ${c.date.split(' ')[1]}</small></span></span></span></button>`
    ).join('');
    const discs = $$('.cd', stage);
    const info = $('.cds__info', cdSec);
    const quoteBox = $('.cds__quote', cdSec);
    let pos = 0, target = 0, active = -1, raf = 0, D = 300, cx = 0;

    const fillInfo = (i) => {
      const c = data[i];
      $('.cds__count b', cdSec).textContent = String(i + 1).padStart(2, '0');
      $('.cds__count i', cdSec).textContent = String(N).padStart(2, '0');
      $('.cds__title', cdSec).textContent = c.name;
      $('.cds__meta', cdSec).innerHTML = [['Ceremony', c.kind], ['Venue', c.place], ['Date', c.date], ['Team', c.team]]
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
      $('.cds__src', cdSec).textContent = c.source;
      $('.cds__text', cdSec).textContent = `“${c.quote}”`;
    };
    const setActive = (i) => {
      if (i === active) return;
      active = i;
      info.classList.add('is-swap'); quoteBox.classList.add('is-swap');
      setTimeout(() => { fillInfo(i); info.classList.remove('is-swap'); quoteBox.classList.remove('is-swap'); }, 180);
      discs.forEach((d, k) => d.classList.toggle('is-active', k === i));
      buzz(6);
    };
    const measure = () => {
      const w = stage.clientWidth;
      D = Math.min(w < 700 ? w * 0.68 : w * 0.34, 470, stage.clientHeight * 0.92);
      cx = w < 700 ? w * 0.56 : w * 0.56;
      discs.forEach((d) => { d.style.width = d.style.height = D + 'px'; d.style.setProperty('--d', D + 'px'); });
    };
    const layout = () => {
      discs.forEach((d, i) => {
        const o = i - pos;
        let x, s, ry, op;
        if (o >= 0) {
          x = cx + o * D * 0.98;
          s = 1 + Math.min(o, 1) * 0.04;
          ry = -10 - Math.min(o, 2) * 6;
          op = clamp01(2.2 - o);
        } else {
          const a = -o;
          x = cx - D * 0.6 * (1 - Math.pow(0.7, a)) / 0.3;
          s = Math.max(0.4, Math.pow(0.82, a));
          ry = -10 - Math.min(a, 1) * 16;
          op = clamp01(4.6 - a);
        }
        const y = (1 - s) * D * 0.22;
        d.style.transform = `translate3d(${(x - D / 2).toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(1200px) rotateY(${ry.toFixed(1)}deg) scale(${s.toFixed(3)})`;
        d.style.opacity = op.toFixed(3);
        d.style.zIndex = String(100 - Math.round(Math.abs(o) * 10));
        d.style.visibility = op < 0.01 ? 'hidden' : 'visible';
        d.firstChild.style.transform = `rotate(${(pos * 140).toFixed(1)}deg)`;   // discs roll as the row moves
      });
      setActive(Math.min(N - 1, Math.max(0, Math.round(pos))));
    };
    const animate = () => {
      pos += (target - pos) * 0.14;
      if (Math.abs(target - pos) < 0.001) pos = target;
      layout();
      raf = pos !== target ? requestAnimationFrame(animate) : 0;
    };
    const go = (t) => { target = Math.min(N - 1, Math.max(0, t)); cancelAnimationFrame(raf); raf = requestAnimationFrame(animate); };

    // drag / swipe
    let down = null;
    stage.addEventListener('pointerdown', (e) => {
      down = { x: e.clientX, y: e.clientY, pos, t: performance.now(), moved: false, id: e.pointerId, lastX: e.clientX, v: 0 };
      cancelAnimationFrame(raf);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!down.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - down.y)) { down.moved = true; stage.setPointerCapture(down.id); stage.classList.add('is-drag'); }
      if (!down.moved) return;
      down.v = e.clientX - down.lastX; down.lastX = e.clientX;
      let p = down.pos - dx / (D * 0.75);
      if (p < 0) p *= 0.35; if (p > N - 1) p = N - 1 + (p - N + 1) * 0.35;   // rubber band at the ends
      pos = target = p;
      layout();
    });
    const end = (e) => {
      if (!down) return;
      const d = down; down = null;
      stage.classList.remove('is-drag');
      if (d.moved) { go(Math.round(pos - d.v / 14)); return; }
      const disc = e.target.closest('.cd');
      if (!disc) return;
      const i = +disc.dataset.i;
      if (i !== Math.round(pos)) { go(i); return; }
      openStory(disc, data[i]);
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', () => { down = null; stage.classList.remove('is-drag'); go(Math.round(pos)); });
    stage.addEventListener('click', (e) => e.preventDefault());
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { go(Math.round(target) + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { go(Math.round(target) - 1); e.preventDefault(); }
      if (e.key === 'Enter') openStory(discs[Math.round(pos)], data[Math.round(pos)]);
    });
    stage.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;   // only horizontal wheel/trackpad
      e.preventDefault();
      pos = target = Math.min(N - 1, Math.max(0, pos + e.deltaX / 400));
      layout();
      clearTimeout(stage._w); stage._w = setTimeout(() => go(Math.round(pos)), 160);
    }, { passive: false });
    $('.cds__prev', cdSec).addEventListener('click', () => go(Math.round(target) - 1));
    $('.cds__next', cdSec).addEventListener('click', () => go(Math.round(target) + 1));

    function openStory(disc, c) {
      buzz(14);
      const r = disc.getBoundingClientRect();
      disc.style.translate = `${(innerWidth / 2 - (r.left + r.width / 2)).toFixed(0)}px ${(innerHeight / 2 - (r.top + r.height / 2)).toFixed(0)}px`;
      disc.classList.add('is-opening');
      cdSec.classList.add('is-opening');
      setTimeout(() => { body.classList.add('is-leaving'); }, reduce ? 0 : 380);
      setTimeout(() => { location.href = `story.html?c=${c.slug}`; }, reduce ? 0 : 950);
    }

    measure(); fillInfo(0); layout();
    addEventListener('resize', () => { measure(); layout(); });
    addEventListener('pageshow', (e) => { if (e.persisted) { cdSec.classList.remove('is-opening'); discs.forEach((d) => d.classList.remove('is-opening')); } });
  }

  /* ---------- Misc ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
  $$('[data-top]').forEach((b) => b.addEventListener('click', () => { buzz(); scrollTo({ top: 0, behavior: 'smooth' }); }));
})();
