(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
  const HOME = document.body.dataset.page === 'index';
  const ptEl = $('.pt');
  if (HOME) document.body.classList.add('is-loading');
  const go = href => { try { sessionStorage.setItem('tesh-nav', '1'); } catch (e) {}
    if (reduce || !ptEl) { location.href = href; return; }
    gsap.set('.pt i', { yPercent: -100 }); ptEl.style.display = 'grid';
    gsap.to('.pt i', { yPercent: 0, duration: .55, ease: 'power3.inOut', stagger: .07, onComplete: () => { location.href = href; } }); };
  addEventListener('pageshow', e => { if (e.persisted) { ptEl && (ptEl.style.display = ''); gsap.set('.pt i', { yPercent: -100 }); } });
  $$('a[href]').forEach(a => { const h = a.getAttribute('href');
    if (!/^[\w-]+\.html(#.*)?$/.test(h) || a.target === '_blank') return;
    a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (h.split('#')[0] === location.pathname.split('/').pop() && h.includes('#')) return;
      e.preventDefault(); go(h); }); });

  /* ---------- smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* ---------- split headings into masked words ---------- */
  $$('[data-split]').forEach(el => {
    const html = el.innerHTML.replace(/&amp;/g, '&');
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = el.textContent.trim().split(/\s+/)
      .map(w => `<span class="w" aria-hidden="true"><span class="wi">${w}</span></span>`).join(' ');
  });
  const revealSplit = el => gsap.from($$('.wi', el), {
    yPercent: 115, rotate: 4, duration: 1, ease: 'power4.out', stagger: .055,
    scrollTrigger: { trigger: el, start: 'top 88%', once: true }
  });
  if (!reduce) $$('[data-split]').forEach(revealSplit);

  /* ---------- loader: counter + rising fill, then curtain up ---------- */
  let loader = $('.loader');
  if (loader && document.documentElement.classList.contains('pt-cover')) { loader.remove(); loader = null; document.body.classList.remove('is-loading'); }
  const count = $('#count'), fill = $('.loader__fill');
  const arrive = () => {
    document.documentElement.classList.remove('pt-cover'); lenis && lenis.start();
    if (reduce) return;
    gsap.set('.pt', { display: 'grid' }); gsap.set('.pt i', { yPercent: 0 });
    gsap.to('.pt i', { yPercent: 100, duration: .7, ease: 'power3.inOut', stagger: .07, delay: .05, onComplete: () => { ptEl.style.display = ''; gsap.set('.pt i', { yPercent: -100 }); } });
    gsap.from('.head > *', { y: -50, opacity: 0, duration: .8, ease: 'power3.out', stagger: .1, delay: .4, clearProps: 'transform,opacity' });
    gsap.from('.phero__title .mi', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: .12, delay: .55 });
    gsap.from('.phero__copy > :not(h1)', { y: 50, opacity: 0, duration: .9, ease: 'power3.out', stagger: .1, delay: .5, clearProps: 'transform,opacity' });
    gsap.from('.stage, .float-gear, .gearwrap, .coins', { scale: .7, opacity: 0, rotate: -8, duration: 1.1, ease: 'back.out(1.6)', delay: .55, clearProps: 'transform,opacity' }); };
  const state = { n: 0 };
  const intro = () => {
    document.body.classList.remove('is-loading');
    lenis && lenis.start();
    loader.remove();
  };
  if (!loader) { arrive(); }
  else if (reduce) { intro(); }
  else {
    const tl = gsap.timeline({ delay: .2 });
    tl.to(state, { n: 100, duration: 2.4, ease: 'power2.inOut',
        onUpdate: () => { count.textContent = Math.round(state.n); fill.style.height = state.n + '%'; } })
      .to('.loader__inner', { opacity: 0, duration: .3 })
      .to(loader, { yPercent: -100, duration: 1.1, ease: 'power4.inOut', onComplete: intro }, '>-.05')
      .from('.kh__title .mi', { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: .14 }, '-=.6')
      .from('.kh__badge', { scale: .2, rotate: -40, opacity: 0, duration: 1.3, ease: 'back.out(1.5)' }, '<.2')
      .fromTo('.kh__foot > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity' }, '<.3')
      .fromTo('.head > *', { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity' }, '<');
  }

  /* ---------- hero scroll scene: device tips over, chips fall, espresso rises ---------- */
  if (!reduce && HOME && $('.hero')) {
    const hero = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: .8 } });
    hero.to('.dev3d', { rotation: -72, scale: .85, yPercent: 8, duration: 1, ease: 'power2.in' }, 0)
        .to('.hero__title', { yPercent: -14, scale: 1.04, duration: 1 }, 0)
        .to('.hero__foot', { opacity: 0, y: 30, duration: .4 }, 0)
        .to('.chip', { y: () => innerHeight * gsap.utils.random(.5, .9), rotate: () => gsap.utils.random(-120, 120),
            opacity: 0, duration: .9, ease: 'power2.in', stagger: .03 }, .1)
        .to('.surface', { yPercent: 0, duration: 1, ease: 'power2.inOut' }, .35)
        .to('.orb', { y: () => -innerHeight * gsap.utils.random(.1, .4), scale: 1.3, duration: 1, ease: 'none', stagger: .05 }, 0)
        .to('.dev3d', { opacity: 0, duration: .2 }, .95);
    // chips drift with the pointer
    const chips = $$('.chip');
    addEventListener('pointermove', e => {
      const cx = e.clientX / innerWidth - .5, cy = e.clientY / innerHeight - .5;
      chips.concat($$('.orb')).forEach(c => gsap.to(c, { x: cx * -50 * c.dataset.d * 2, duration: 1.2, ease: 'power3.out', overwrite: 'auto' }));
      gsap.to('.dev3d', { rotationY: cx * 26, rotationX: -cy * 18, transformPerspective: 1100, duration: 1, ease: 'power3.out' });
    });
  }

  /* ---------- stats count-up ---------- */
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', pre = el.dataset.pre || '';
    const o = { v: 0 };
    const set = () => el.innerHTML = pre + Math.round(o.v) + suf;
    set();
    if (reduce) { o.v = end; set(); return; }
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: set,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

  /* ---------- tilted marquee: pause on click, speed up with scroll velocity ---------- */
  const tape = $('.tape');
  if (tape) { const toggleTape = () => tape.classList.toggle('paused');
  tape.addEventListener('click', toggleTape);
  tape.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTape(); } }); }
  if (!reduce && (tape || $('.ticker'))) {
    const rows = $$('.tape__row').concat($$('.ticker__row'));
    const anims = () => rows.flatMap(r => r.getAnimations());
    ScrollTrigger.create({ onUpdate: s => {
      const v = Math.min(5, 1 + Math.abs(s.getVelocity()) / 700);
      anims().forEach(a => { a.playbackRate = v; });
      clearTimeout(anims._t); anims._t = setTimeout(() => anims().forEach(a => { a.playbackRate = 1; }), 120);
    }});
    tape && gsap.to(tape, { rotate: -1.2, scrollTrigger: { trigger: tape, scrub: 1, start: 'top bottom', end: 'bottom top' } });
  }

  /* ---------- card / section entrances ---------- */
  if (!reduce) {
    gsap.utils.toArray('.card, .plan, .why__grid li, .pw, .feat, .case, .step, .svc__copy, .prod__head').forEach((el, i) => {
      gsap.fromTo(el, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power4.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    $('.acc') && gsap.from('.acc details', { y: 40, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out',
      scrollTrigger: { trigger: '.acc', start: 'top 85%', once: true } });
    gsap.from('.foot__word', { yPercent: 35, opacity: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.foot__word', start: 'top 98%', once: true } });
    // parallax on big floating things
    $('.badge') && gsap.to('.badge', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.intro', scrub: 1 } });
  }
  $$('.card[data-href]').forEach(c => c.addEventListener('click', e => {
    if (e.target.closest('a')) return; location.href = c.dataset.href;
  }));

  /* ---------- product slider: clip-path wipe between slides ---------- */
  $('.slider') && (() => {
    const slides = $$('.slide'), prev = $('.slider [data-dir="-1"]'), next = $('.slider [data-dir="1"]');
    let i = 0, busy = false;
    slides.forEach(s => { s.style.setProperty('--bg', s.dataset.bg); s.style.setProperty('--ink', s.dataset.ink); });
    $('#sl-tot').textContent = slides.length;
    const go = d => {
      const n = i + d; if (busy || n < 0 || n >= slides.length) return;
      busy = true;
      const from = slides[i], to = slides[n];
      to.style.zIndex = 3;
      gsap.fromTo(to, { clipPath: d > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0 0 0)', duration: 1, ease: 'power4.inOut',
          onComplete: () => {
            from.classList.remove('is-active'); gsap.set(from, { clearProps: 'clipPath' });
            to.classList.add('is-active'); to.style.zIndex = ''; gsap.set(to, { clearProps: 'clipPath' });
            busy = false;
          } });
      gsap.from($$('.slide__copy > *, .mock', to), { y: 50, opacity: 0, duration: .9, stagger: .08, delay: .35, ease: 'power3.out' });
      i = n; $('#sl-cur').textContent = i + 1;
      prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    };
    prev.onclick = () => go(-1); next.onclick = () => go(1);
  })();

  /* ---------- process: step-through chapters with sliding underline ---------- */
  $('.chapters__labels') && (() => {
    const tabs = $$('.chapters__labels button'), chaps = $$('.chap'), bar = $('.chapters__bar');
    const prev = $('.chapters__ui [data-dir="-1"]'), next = $('.chapters__ui [data-dir="1"]');
    let i = 0;
    const place = () => { const t = tabs[i]; bar.style.left = t.offsetLeft + 'px'; bar.style.width = t.offsetWidth + 'px'; };
    const show = n => {
      if (n < 0 || n >= chaps.length || n === i) return;
      chaps[i].classList.remove('is-active'); chaps[i].classList.toggle('out', n > i);
      tabs[i].classList.remove('is-active');
      chaps.forEach((c, k) => { if (k !== n && k !== i) c.classList.remove('out'); });
      if (n < i) chaps[n].classList.remove('out');
      i = n; chaps[i].classList.remove('out'); chaps[i].classList.add('is-active'); tabs[i].classList.add('is-active');
      prev.disabled = i === 0; next.disabled = i === chaps.length - 1; place();
    };
    tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    prev.onclick = () => show(i - 1); next.onclick = () => show(i + 1);
    addEventListener('resize', place); document.fonts && document.fonts.ready.then(place); place();
  })();

  /* ---------- menu ---------- */
  const mbtn = $('.menu-btn'), menu = $('.menu');
  const setMenu = open => {
    menu.classList.toggle('open', open); mbtn.setAttribute('aria-expanded', open);
    $('span', mbtn).textContent = open ? 'Close' : 'Menu';
    lenis && (open ? lenis.stop() : lenis.start());
  };
  mbtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a[href^="#"]:not(.menu a)').forEach(a => a.addEventListener('click', e => {
    let t = null; try { t = $(a.getAttribute('href')); } catch (e) {} if (!t || a.getAttribute('href') === '#') return;
    e.preventDefault(); lenis ? lenis.scrollTo(t) : t.scrollIntoView({ behavior: 'smooth' });
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });


  /* ---------- 3D tilt with glare on cards ---------- */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.plan, .why__grid li, .pw, .shot, .feat, .tilt3d').forEach(el => {
      el.classList.add('tilt');
      const base = gsap.getProperty(el, 'rotation') || 0;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%');
        gsap.to(el, { rotationY: (px - .5) * 5, rotationX: (.5 - py) * 5, transformPerspective: 1200, duration: .9, ease: 'power3.out', overwrite: 'auto' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotationY: 0, rotationX: 0, duration: 1.1, ease: 'power3.out', overwrite: 'auto' }));
    });
  }

  /* ---------- feed: optional photos + layered parallax ---------- */
  $$('.shot[data-src]').forEach(s => {
    const img = new Image();
    img.onload = () => { $('.shot__img', s).style.backgroundImage = `url(${s.dataset.src})`; s.classList.add('has-img'); };
    img.src = s.dataset.src;
  });
  if (!reduce && $('.shots')) {
    $$('.shot').forEach(s => gsap.fromTo(s, { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power4.out',
      scrollTrigger: { trigger: '.shots', start: 'top 85%', once: true } }));
    $$('.shot').forEach(s => gsap.to($('.shot__img', s), { y: +s.dataset.speed * -.6, ease: 'none',
      scrollTrigger: { trigger: '.shots', scrub: 1, start: 'top bottom', end: 'bottom top' } }));
    gsap.utils.toArray('.orb').length && 0;
  }

  /* ---------- page extras: filters, form, photo slot, keyboards, stage parallax ---------- */
  $$('.chips2').forEach(c => c.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', c).forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f, sec = c.closest('section');
    $$('[data-cat]', sec).forEach(el => { const show = f === 'all' || el.dataset.cat === f; el.style.display = show ? '' : 'none'; });
    ScrollTrigger.refresh();
  }));
  const bud = $('#budget'); bud && bud.addEventListener('input', () => { $('#budget-out').textContent = '$' + (+bud.value).toLocaleString('en-US') + (+bud.value >= +bud.max ? '+' : ''); });
  const q = new URLSearchParams(location.search).get('service');
  if (q) { const map = { web: 'Web', software: 'Custom', ai: 'AI', product: 'Product' }; $$('#svc-pills input').forEach(i => { if (i.value.startsWith(map[q] || '~')) i.checked = true; }); }
  const CONTACT_EMAIL = 'eshunburge@gmail.com';
  const CONTACT_ENDPOINT = CONTACT_EMAIL ? 'https://formsubmit.co/ajax/' + CONTACT_EMAIL : '';
  const form = $('.form'); form && form.addEventListener('submit', async e => {
    e.preventDefault(); const st = $('.form__status', form);
    if (!form.name.value.trim() || !/^\S+@\S+\.\S+$/.test(form.email.value) || !form.msg.value.trim()) { st.textContent = 'Please add your name, a valid email and a short message.'; return; }
    if (!CONTACT_ENDPOINT) { st.textContent = 'Something went wrong. Please message us on Instagram instead.'; return; }
    try { const r = await fetch(CONTACT_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: (() => { const d = new FormData(form); d.append('_subject', 'New Tesh Technology inquiry'); d.append('_template', 'table'); d.append('_captcha', 'false'); return d; })() }); st.textContent = r.ok ? 'Sent. We will reply within 48 hours.' : 'Something went wrong. Please try again, or message us on Instagram.'; if (r.ok) form.reset(); }
    catch (err) { st.textContent = 'Something went wrong. Please try again, or message us on Instagram.'; } });
  $$('.polaroid[data-src]').forEach(p => { const img = new Image(); img.onload = () => { $('.polaroid__img', p).innerHTML = ''; $('.polaroid__img', p).appendChild(img); }; img.alt = 'Eshun Burge, founder'; img.src = p.dataset.src; });
  if (!reduce) {
    $$('.stage[data-d]').forEach(s => gsap.to(s, { y: -40 * s.dataset.d, ease: 'none', scrollTrigger: { trigger: s, scrub: 1, start: 'top bottom', end: 'bottom top' } }));
    $$('.kb').forEach(kb => { const keys = $$('i', kb); setInterval(() => { const k = keys[Math.floor(Math.random() * keys.length)]; gsap.fromTo(k, { y: 0 }, { y: 6, duration: .09, yoyo: true, repeat: 1 }); }, 420); });
  }


  /* ================= KESBEKE-STYLE HOME ================= */
  if (HOME && $('.kh')) {
    // hero badge: click to open the studio (tags burst out), pointer parallax
    const badge = $('.kh__badge'), tags = $$('.kh__tag');
    const R = Math.min(innerHeight * .25, 215) + 70, spots = [[-R * 1.4, -R * .6], [-R * .2, -R * 1.25], [-R * 1.45, R * .5], [R * .1, R * .95], [-R * 2.3, -R * .05]];
    let open = false;
    badge.addEventListener('click', () => {
      open = !open;
      tags.forEach((t, i) => open
        ? gsap.to(t, { x: spots[i][0], y: spots[i][1], xPercent: -50, yPercent: -50, scale: 1, opacity: 1, rotate: gsap.utils.random(-10, 10), duration: .9, ease: 'back.out(1.7)', delay: i * .06 })
        : gsap.to(t, { x: 0, y: 0, scale: .2, opacity: 0, rotate: 0, duration: .5, ease: 'power3.in' }));
      gsap.fromTo('.kh__disc', { rotate: 0 }, { rotate: open ? 360 : -360, duration: 1.1, ease: 'power4.out' });
    });
    if (!reduce) {
      addEventListener('pointermove', e => { const cx = e.clientX / innerWidth - .5, cy = e.clientY / innerHeight - .5;
        gsap.to('.kh__badge', { x: cx * -34, y: cy * -24, duration: 1.2, ease: 'power3.out', overwrite: 'auto' }); });
      // pinned hero: wave of olive rises, title lifts, badge tips like the jar
      gsap.timeline({ scrollTrigger: { trigger: '.kh-wrap', start: 'top top', end: 'bottom bottom', scrub: .7 } })
        .to('.kh__wave', { y: () => -innerHeight * 1.12, ease: 'none', duration: .85 }, .1)
        .to('.kh__title', { yPercent: -14, ease: 'none', duration: 1 }, 0)
        .to('.kh__foot', { opacity: 0, y: 30, duration: .3 }, 0)
        .to('.kh__badge', { rotate: -28, scale: 1.12, yPercent: -10, ease: 'power1.in', duration: 1 }, 0)
        .to('.kh__badge', { opacity: 0, yPercent: -40, duration: .2 }, .5);
      // studio
      gsap.from('.ks__h .mi', { yPercent: 115, rotate: 3, duration: 1.1, ease: 'power4.out', stagger: .12, scrollTrigger: { trigger: '.ks', start: 'top 62%', once: true } });
      gsap.from('.ks__row > *', { y: 50, opacity: 0, duration: .9, ease: 'power3.out', stagger: .12, scrollTrigger: { trigger: '.ks__row', start: 'top 90%', once: true } });
      gsap.fromTo('.ks__stack li', { y: 140, opacity: 0, rotate: 0 }, { y: 0, opacity: 1, rotate: i => 0, duration: 1.1, ease: 'power4.out', stagger: .14, clearProps: 'transform', scrollTrigger: { trigger: '.ks__stack', start: 'top 88%', once: true } });

      // bold outline marquee: rows slide opposite ways as you scroll
      $$('.kout__row').forEach((r, i) => gsap.fromTo(r, { xPercent: i ? -22 : 0 }, { xPercent: i ? 0 : -22, ease: 'none', scrollTrigger: { trigger: '.kout', start: 'top bottom', end: 'bottom top', scrub: .6 } }));
      // beyond the screen: staggered parallax photos
      gsap.from('.kbs__grid figure', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power4.out', stagger: .16, scrollTrigger: { trigger: '.kbs__grid', start: 'top 80%', once: true } });
      $$('.kbs__grid img').forEach((im, i) => gsap.fromTo(im, { yPercent: -9, scale: 1.18 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: im, start: 'top bottom', end: 'bottom top', scrub: true } }));
      // stats count up
      $$('.kd__stats b').forEach(el => { const t = el.textContent, m = t.match(/\d+/); if (!m) return; const n = +m[0], pre = t.slice(0, m.index), suf = t.slice(m.index + m[0].length), o = { v: 0 };
        gsap.to(o, { v: n, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = pre + Math.round(o.v) + suf; }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }); });
      // beyond-standard cards slide in from alternating sides
      $$('.kbx__list li').forEach((li, i) => gsap.from(li, { x: i % 2 ? 80 : -80, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 88%', once: true } }));
      // product tiles + decision cards: magnetic tilt
      $$('.kd__card, .kp__tile').forEach(c => { c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(c, { rotateY: x * 8, rotateX: -y * 8, transformPerspective: 900, duration: .6, ease: 'power3.out' }); }); c.addEventListener('mouseleave', () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: .9, ease: 'elastic.out(1,.6)' })); });
      // product tiles rise in a stagger, mock-ups drift inside their tiles
      $$('.kp__tile').forEach((t, i) => {
        gsap.from(t, { y: 130, scale: .92, opacity: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: t, start: 'top 92%', once: true }, clearProps: 'transform,opacity' });
        gsap.fromTo($('.kp__mock', t), { yPercent: 14 }, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: t, scrub: 1, start: 'top bottom', end: 'bottom top' } });
      });
    }
    // timeline: scroll steps through five chapters; arrows jump between them
    const kt = $('.kt'); if (kt) {
      const slides = $$('.kt__slide', kt), nums = $$('.kt__n', kt), n = slides.length, cur = $('.kt__cur', kt), bar = $('.kt__line i', kt);
      const arrows = $$('.kt .arrow'); const names = $$('.kt__txt h3', kt).map(h => h.textContent);
      gsap.set(nums.slice(1), { yPercent: 105, opacity: 1 }); gsap.set(nums[0], { yPercent: 0 });
      gsap.set(slides.slice(1), { opacity: 0 });
      let at = 0;
      const setStep = i => { if (i === at) return; const s = i > at ? 1 : -1, out = slides[at], inn = slides[i];
        gsap.to(out, { opacity: 0, duration: .3, onComplete: () => out.classList.remove('is-on') });
        gsap.to(nums[at], { yPercent: -105 * s, duration: .9, ease: 'power4.inOut' });
        gsap.fromTo(nums[i], { yPercent: 105 * s }, { yPercent: 0, duration: .9, ease: 'power4.inOut' });
        inn.classList.add('is-on'); gsap.set(inn, { opacity: 1 });
        gsap.fromTo($('.kt__card', inn), { x: 140 * s, rotate: 10 * s, opacity: 0 }, { x: 0, rotate: -4, opacity: 1, duration: 1, ease: 'back.out(1.5)' });
        gsap.fromTo($$('.kt__txt > *', inn), { y: 50 * s, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .1, delay: .15 });
        gsap.to(bar, { scaleX: (i + 1) / n, duration: .8, ease: 'power3.out' }); cur.textContent = names[i];
        arrows[0].disabled = i === 0; arrows[1].disabled = i === n - 1; at = i; };
      gsap.set(bar, { scaleX: 1 / n }); arrows[0].disabled = true;
      const st = ScrollTrigger.create({ trigger: kt, start: 'top top', end: 'bottom bottom', onUpdate: s => setStep(Math.min(n - 1, Math.floor(s.progress * n))) });
      arrows.forEach(a => a.addEventListener('click', () => { const i = Math.max(0, Math.min(n - 1, at + +a.dataset.dir));
        const y = st.start + (i + .5) / n * (st.end - st.start); lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); }));
    }
  }


  /* ================= ROUND 2: statement, horizontal work, reveals, magnetic buttons ================= */
  if (HOME && !reduce) {
    // statement: words light up as you scroll, photos pop in between them
    const kqw = $$('.kq__w'), kqp = $$('.kq__pic');
    if (kqw.length) {
      gsap.to(kqw, { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: { trigger: '.kq', start: 'top 70%', end: 'bottom 55%', scrub: .6 } });
      kqp.forEach(p => gsap.to(p, { scale: 1, opacity: 1, ease: 'power3.out', duration: 1, scrollTrigger: { trigger: p, start: 'top 80%', once: true } }));
    }
    // horizontal work gallery
    /* ===== scroll-controlled film ===== */
    const kv = $('.kv'); if (kv) {
      const cv = $('.kv__cv', kv), ctx = cv.getContext('2d'), N = 240, imgs = new Array(N);
      const chaps = $$('.kv__chap', kv), dots = $$('.kv__dots li', kv), cnt = $('#kvn', kv);
      const T = [0, .15, .35, .55, .75, .9]; let cur = -1, shown = -1, target = 0, run = false, outT = null;
      const ok = i => imgs[i] && imgs[i].complete && imgs[i].naturalWidth;
      const pick = i => { while (i > 0 && !ok(i)) i--; return ok(i) ? i : -1; };
      const put = (im, a) => { const cw = cv.width, ch = cv.height, portrait = ch > cw * 1.1; const wide = !portrait && cw / ch > 1.4, s = (portrait ? cw * 2.05 / im.naturalWidth : Math.max(cw / im.naturalWidth, ch / im.naturalHeight)) * (wide ? 1.2 : 1), w = im.naturalWidth * s, h = im.naturalHeight * s; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = a; ctx.drawImage(im, wide ? 0 : (cw - w) / 2, portrait ? ch * .1 : (ch - h) / 2, w, h); };
      const draw = () => {
        const i = pick(Math.floor(shown)); if (i < 0) return;
        const f = shown - Math.floor(shown), j = Math.min(N - 1, Math.floor(shown) + 1);
        put(imgs[i], 1); if (f > .02 && ok(j) && j !== i) put(imgs[j], f); ctx.globalAlpha = 1;
        kv.classList.add('ready');
      };
      const tick = () => { const d = target - shown; if (Math.abs(d) < .02) { shown = target; run = false; draw(); return; } shown += d * .16; draw(); requestAnimationFrame(tick); };
      const go = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
      const sizeC = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); draw(); };
      const order = [0]; for (let i = 24; i < N; i += 24) order.push(i); for (let i = 0; i < N; i++) if (!order.includes(i)) order.push(i);
      order.forEach(i => { const im = new Image(); im.decoding = 'async'; im.onload = () => { if (shown < 0) shown = 0; draw(); }; im.src = (innerWidth >= 900 ? 'img/seqhd/s' : 'img/seqm/s') + String(i).padStart(3, '0') + '.webp'; imgs[i] = im; });
      const setChap = i => {
        if (i === cur) return; const prev = chaps[cur];
        if (prev) { prev.classList.remove('on'); prev.classList.add('out'); clearTimeout(outT); outT = setTimeout(() => chaps.forEach(c => c.classList.remove('out')), 750); }
        cur = i; chaps[i].classList.remove('out'); chaps[i].classList.add('on');
        dots.forEach((d, k) => d.classList.toggle('on', k === i)); if (cnt) cnt.textContent = String(i + 1).padStart(2, '0');
      };
      shown = 0; sizeC(); addEventListener('resize', sizeC);
      if (reduce) { kv.classList.add('kv--static'); shown = target = 110; draw(); setChap(0); }
      else {
        setChap(0);
        ScrollTrigger.create({ trigger: kv, start: 'top top', end: 'bottom bottom', onUpdate: self => {
          const p = self.progress, pr = Math.min(1, Math.max(0, (p - .03) / .92)); target = pr * (N - 1); go();
          let k = 0; T.forEach((t, j) => { if (p >= t) k = j; }); setChap(k);
          kv.classList.toggle('is-moved', p > .01);
        } });
        dots.forEach((d, k) => $('button', d).addEventListener('click', () => {
          const y = kv.offsetTop + (T[k] + .02) * (kv.offsetHeight - innerHeight);
          lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: 'smooth' });
        }));
      }
    }
    const kw = $('.kw'); if (kw) {
      const track = $('.kw__track', kw), cards = $$('.kw__card:not(.kw__all)', kw), num = $('#kwn');
      let dist = 0;
      const size = () => { dist = Math.max(0, track.scrollWidth - innerWidth); kw.style.height = (dist + innerHeight) + 'px'; };
      size(); addEventListener('resize', () => { size(); ScrollTrigger.refresh(); });
      gsap.to(track, { x: () => -dist, ease: 'none', scrollTrigger: { trigger: kw, start: 'top top', end: () => 'bottom bottom', scrub: .8, invalidateOnRefresh: true,
        onUpdate: s => { const i = Math.min(cards.length, Math.round(s.progress * (cards.length - 1)) + 1); num.textContent = String(i).padStart(2, '0'); } } });
      cards.forEach(c => gsap.fromTo($('img', c), { xPercent: -4 }, { xPercent: 4, ease: 'none', scrollTrigger: { trigger: kw, start: 'top top', end: 'bottom bottom', scrub: 1 } }));
    }
    // photo / screenshot reveals: clip wipe + settle
    $$('.pw__img, .kt__card, .ks__photo, .kf__ph').forEach(el => {
      gsap.fromTo(el, { clipPath: 'inset(14% 14% 14% 14% round 24px)', scale: .94 }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', scale: 1, duration: 1.3, ease: 'power4.out', clearProps: 'clipPath,transform',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    // big headings drift slightly against the scroll
    $$('.kbig, .ks__h').forEach(h => gsap.fromTo(h, { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: h, scrub: 1, start: 'top bottom', end: 'bottom top' } }));
  }
  // magnetic buttons (soft, smooth)
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.btn, .kh__badge, .kw__go').forEach(b => {
      const qx = gsap.quickTo(b, 'x', { duration: .9, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: .9, ease: 'power3' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .18); qy((e.clientY - r.top - r.height / 2) * .22); });
      b.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  /* ---------- bubble cursor with labels ---------- */
  const cur = $('.cursor'), dot = $('span', cur);
  if (false) {
    const qx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
    addEventListener('pointermove', e => { cur.classList.add('on'); qx(e.clientX); qy(e.clientY); });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor]');
      if (t) { dot.textContent = t.dataset.cursor; cur.classList.add('big'); } else { dot.textContent = ''; cur.classList.remove('big'); }
    });
  }
})();

/* ===== price estimator ===== */
(function(){
  var box=document.getElementById('est'); if(!box) return;
  var out=document.getElementById('eout'), sz=document.getElementById('esz'), rg=document.getElementById('esr'), rush=document.getElementById('erush');
  var names=['Small','Medium','Large'], mult=[1,2,4];
  var fmt=function(n){return '$'+(Math.round(n/100)*100).toLocaleString('en-US');};
  function calc(){
    var base=+box.querySelector('input[name=et]:checked').value, m=mult[+rg.value]*(rush.checked?1.25:1);
    var lo=base*m, hi=lo*1.5; sz.textContent=names[+rg.value];
    out.textContent=fmt(lo)+' to '+fmt(hi);
  }
  box.addEventListener('input',calc); calc();
})();

/* walking cat: scroll progress */
(() => { const w = document.querySelector('.walk'); if (!w) return;
  const f = () => { const h = document.documentElement.scrollHeight - innerHeight; w.style.setProperty('--p', h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0); };
  addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f(); })();
