(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // theme
  const root = document.documentElement;
  $('#theme-toggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  $('#year').textContent = new Date().getFullYear();

  // mobile menu
  const burger = $('#burger'), menu = $('#menu');
  const closeMenu = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#menu a').forEach(a => a.addEventListener('click', closeMenu));

  // intro: type full name -> collapse to "KS." -> fly into nav logo
  const introDone = new Promise(resolve => {
    const wrap = $('#intro');
    if (!root.classList.contains('intro') || !wrap) { return resolve(); }
    const box = $('#introName'), bg = $('.intro-bg', wrap);
    const parts = ['KAUSTUBH', 'SIDHARTH'];
    const letters = [];
    parts.forEach((word, wi) => {
      const w = document.createElement('span'); w.className = 'w';
      [...word].forEach((ch, ci) => {
        const l = document.createElement('span');
        l.className = 'l' + (ci === 0 ? ' keep' : ''); l.textContent = ch;
        w.appendChild(l); letters.push(l);
      });
      box.appendChild(w);
      if (wi < parts.length - 1) { const g = document.createElement('span'); g.className = 'gap'; box.appendChild(g); }
    });
    const dot = document.createElement('span'); dot.className = 'dot-l'; dot.textContent = '.'; box.appendChild(dot);

    const finish = () => { root.classList.remove('intro'); wrap.style.display = 'none'; resolve(); };
    const safety = setTimeout(finish, 6000);
    let i = 0;
    const typeNext = () => {
      if (i < letters.length) { letters[i++].classList.add('in'); return setTimeout(typeNext, 70); }
      setTimeout(() => {
        box.classList.add('collapse');
        setTimeout(() => {
          const a = box.getBoundingClientRect(), b = $('.logo').getBoundingClientRect();
          const sc = b.width / a.width;
          box.classList.add('fly'); bg.classList.add('out');
          box.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top + (b.height - a.height * sc) / 2}px) scale(${sc})`;
          setTimeout(() => { clearTimeout(safety); finish(); }, 820);
        }, 850);
      }, 450);
    };
    setTimeout(typeNext, 250);
  });

  // typing effect
  const roles = ['Data Scientist', 'AI Engineer', 'Computer Vision Builder', 'Full-Stack ML Developer'];
  const typed = $('#typed');
  if (reduce) { typed.textContent = roles[0]; }
  else {
    let r = 0, i = 0, del = false;
    const tick = () => {
      const word = roles[r];
      typed.textContent = word.slice(0, i);
      if (!del && i === word.length) { del = true; return setTimeout(tick, 1400); }
      if (del && i === 0) { del = false; r = (r + 1) % roles.length; return setTimeout(tick, 250); }
      i += del ? -1 : 1;
      setTimeout(tick, del ? 28 : 65);
    };
    introDone.then(tick);
  }

  // scroll reveal with stagger
  const groups = new Map();
  $$('.reveal').forEach(el => {
    const p = el.parentElement;
    const n = groups.get(p) || 0;
    el.style.setProperty('--d', Math.min(n, 6) * 70 + 'ms');
    groups.set(p, n + 1);
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); if (e.target.matches('.stat')) count(e.target.querySelector('b')); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  introDone.then(() => $$('.reveal').forEach(el => io.observe(el)));

  // count-up
  function count(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // scroll progress, nav state, active link (one rAF-throttled listener)
  const bar = $('#progress'), nav = $('#nav');
  const links = $$('#menu a'), secs = links.map(a => $(a.getAttribute('href')));
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle('scrolled', y > 20);
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // spotlight cards
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.spot');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });

  if (fine && !reduce) {
    // cursor glow (lerped)
    const glow = $('#cursorGlow');
    let tx = innerWidth / 2, ty = innerHeight / 3, x = tx, y = ty;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; glow.style.opacity = 1; }, { passive: true });
    (function loop() {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      requestAnimationFrame(loop);
    })();

    // 3D tilt on hero card
    const tilt = $('#tilt');
    tilt.addEventListener('pointermove', e => {
      const r = tilt.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateZ(0)`;
    });
    tilt.addEventListener('pointerleave', () => { tilt.style.transform = ''; });

    // magnetic buttons
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }
})();
