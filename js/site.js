/* Leo20 | interactions. GSAP + ScrollTrigger + Lenis. Copy strings below are the client's, unchanged. */
(function () {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const hasGSAP = !!window.gsap;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
  const EXPO = 'expo.out';

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!RM && window.Lenis && hasGSAP) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis; // used by the review scripts
  }
  const navH = () => parseInt(getComputedStyle(doc).getPropertyValue('--nav-h')) || 72;
  function smoothTo(y) {
    const d = y - window.scrollY, vh = window.innerHeight;
    if (lenis) {
      if (Math.abs(d) > vh * 2.2) lenis.scrollTo(y - Math.sign(d) * vh * .5, { immediate: true, force: true });
      lenis.scrollTo(y, { duration: 1.0, force: true });
    } else window.scrollTo({ top: y, behavior: (RM || Math.abs(d) > vh * 2.2) ? 'auto' : 'smooth' });
  }
  // the link target is remembered while the scroll runs: if the journey folds up on the way (page gets shorter),
  // the scroll is re-aimed at the same element instead of overshooting to the bottom
  let pendingTarget = null, pendingTimer = 0;
  function scrollToEl(el, extra) {
    if (!el) return;
    const off = navH() + (extra || 0);
    pendingTarget = { el, extra }; clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => {
      // safety net: when the scroll has settled, make sure we really are at the target
      const miss = el.getBoundingClientRect().top - off;
      if (Math.abs(miss) > 40) reaimPending();
      setTimeout(() => { pendingTarget = null; }, 900);
    }, 1500);
    smoothTo(el.getBoundingClientRect().top + window.scrollY - off);
  }
  function reaimPending() {
    if (!pendingTarget) return;
    const { el, extra } = pendingTarget;
    const y = el.getBoundingClientRect().top + window.scrollY - (navH() + (extra || 0));
    if (lenis) lenis.scrollTo(y, { duration: .6, force: true }); else window.scrollTo(0, y);
  }
  $$('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute('href');
    if (id.length < 2) { a.addEventListener('click', (e) => e.preventDefault()); return; }
    a.addEventListener('click', (e) => {
      const t = $(id); if (!t) return;
      e.preventDefault();
      try { closeGame(); } catch (_) {} // a stamp question open must never block a menu/CTA jump
      scrollToEl(t, id === '#leo-infographic' ? -navH() + 8 : 0);
    });
  });

  /* ---------- hero loop video ---------- */
  (function heroVideo() {
    const v = $('#heroVideo'); if (!v || RM) return;
    const k = 'desktop'; // one 16:9 source for every screen until desktop is approved
    const add = (src, type) => { const s = document.createElement('source'); s.src = src; s.type = type; v.appendChild(s); };
    add(v.dataset[k + 'Webm'], 'video/webm'); add(v.dataset[k + 'Mp4'], 'video/mp4');
    v.preload = 'auto'; v.autoplay = true; v.load();
    v.addEventListener('playing', () => v.classList.add('is-playing'), { once: true });
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    document.addEventListener('visibilitychange', () => { document.hidden ? v.pause() : v.play().catch(() => {}); });
  })();

  /* ---------- glass nav ---------- */
  const nav = $('#glassnav'), hero = $('.hero'), ink = $('.glassnav__ink');
  const links = $$('.glassnav__links a');
  function moveInk(a) {
    if (!a || !ink) return;
    const r = a.getBoundingClientRect(), pr = nav.getBoundingClientRect();
    ink.style.width = r.width + 'px';
    ink.style.transform = `translateX(${r.left - pr.left}px)`;
  }
  function setActive(id) {
    links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + id));
    moveInk($('.glassnav__links a.is-active'));
  }
  new IntersectionObserver(([e]) => nav.classList.toggle('is-stuck', !e.isIntersecting), { rootMargin: `-${navH() + 1}px 0px 0px 0px` }).observe(hero);
  const secIds = ['our-story', 'leo-infographic', 'our-people', 'play-win', 'inspiration'];
  const secObs = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secIds.forEach((id) => { const s = $('#' + id); if (s) secObs.observe(s); });
  $('.glassnav__links').addEventListener('scroll', () => moveInk($('.glassnav__links a.is-active')), { passive: true });
  window.addEventListener('resize', () => moveInk($('.glassnav__links a.is-active')));
  setTimeout(() => moveInk($('.glassnav__links a.is-active')), 400);

  /* ---------- stamps (SVG) ---------- */
  let sid = 0;
  function stampSVG(label, year, color, rot) {
    const i = ++sid;
    return `<svg class="stamp" viewBox="0 0 140 140" style="transform:rotate(${rot})" role="img" aria-label="Entry stamp ${label} ${year}">
<defs><filter id="ink${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${i + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter>
<path id="at${i}" d="M 22 70 A 48 48 0 0 1 118 70"/><path id="ab${i}" d="M 25 74 A 45 45 0 0 0 115 74"/></defs>
<g filter="url(#ink${i})" fill="none" stroke="${color}"><circle cx="70" cy="70" r="65" stroke-width="3.2"/><circle cx="70" cy="70" r="58" stroke-width="1"/><circle cx="70" cy="70" r="35" stroke-width="1.3"/></g>
<g filter="url(#ink${i})" fill="${color}" font-family="Mark Pro, Helvetica, Arial, sans-serif" font-weight="700">
<text font-size="10.5" letter-spacing="2.2"><textPath href="#at${i}" startOffset="50%" text-anchor="middle">LEONARDO HOTELS</textPath></text>
<text font-size="9" letter-spacing="2.2"><textPath href="#ab${i}" startOffset="50%" text-anchor="middle">${label}</textPath></text>
<text x="70" y="64" text-anchor="middle" font-size="7.5" letter-spacing="2.5">ENTRY</text>
<text x="70" y="83" text-anchor="middle" font-size="17">${year}</text>
<circle cx="13" cy="70" r="2"/><circle cx="127" cy="70" r="2"/></g></svg>`;
  }
  // postmarks on postcards
  $$('.postmark').forEach((pm) => {
    const y = pm.dataset.pm;
    pm.innerHTML = `<svg viewBox="0 0 120 50" aria-hidden="true"><circle cx="25" cy="25" r="20" fill="none" stroke="#000" stroke-width="1.6"/><text x="25" y="29" text-anchor="middle" font-family="Mark Pro, Arial" font-weight="700" font-size="9" fill="#000">${y}</text><path d="M50 15q8-5 16 0t16 0 16 0 16 0M50 25q8-5 16 0t16 0 16 0 16 0M50 35q8-5 16 0t16 0 16 0 16 0" fill="none" stroke="#000" stroke-width="1.4"/></svg>`;
  });

  /* ---------- journey data (client copy, unchanged) ---------- */
  const STAMP = { 1: ['GROWTH', '2026', '#DB0748', '-9deg'], 2: ['EXPERIENCE', '2026', '#000000', '7deg'], 3: ['HOSPITALITY', '2025', '#DB0748', '-5deg'], 4: ['PROGRESS', '50 KM', '#000000', '8deg'], 5: ['ADVANTAGES', '2016', '#DB0748', '-6deg'] };
  const Q = {
    1: { title: '20 years of growth', text: 'Which country did we welcome to the family in December 2026?', answer: 'Portugal, with the Leonardo Limited Edition Lisboa.', opts: ['Portugal', 'Greece', 'Croatia'], right: 0 },
    2: { title: '20 years of experience', text: 'Who is the youngest member of the Leonardo Hotels brand family?', answer: 'Leonardo Smart, born in 2026 at Vienna Airport.', opts: ['NYX Hotels', 'Leonardo Smart', 'Leonardo Limited Edition'], right: 1 },
    3: { title: '20 years of hospitality', text: 'Which iconic hotel in a German spa town joined us in 2025?', answer: 'The Badischer Hof in Baden-Baden.', opts: ['The Midland', 'The Badischer Hof', 'Leonardo Royal Munich'], right: 1 },
    4: { title: '20 years of progress', text: 'How close to the hotel should a large share of the ingredients on your Leonardo breakfast plate come from?', answer: 'Within 50 km. The goal is that at least 30% of F&B raw ingredients come from that radius around each hotel.', opts: ['Within 10 km', 'Within 50 km', 'Within 200 km'], right: 1 },
    5: { title: '20 years of advantages', text: 'Since 2016, how long do your AdvantageCLUB points stay valid?', answer: 'Forever, as long as you stay with us at least once within 18 months of your last check-out.', opts: ['12 months', 'Forever, as long as you stay within 18 months', '5 years'], right: 1, hint: true }
  };
  const BRANDS = [
    ['Leonardo Hotels', 'The all-rounder', 'assets/logos/brand-leonardo.png', '#DB0748'],
    ['Leonardo Royal', 'The elegant one', 'assets/logos/brand-royal.png', '#930E21'],
    ['Leonardo Boutique', 'The individualist', 'assets/logos/brand-boutique.png', '#5F6268'],
    ['Leonardo Limited Edition', 'The icon', 'assets/logos/brand-limited.png', '#FFFFFF'],
    ['NYX Hotels', 'The artist', 'assets/logos/brand-nyx.png', '#000000'],
    /* 6th member slot: PLACEHOLDER name and tagline until Valley confirms the brand name */
    ['Master', 'The long-stay one', 'assets/logos/brand-master.png', '#F3EBD8'],
    /* mystery member (Smart) always last; revealed by quiz step 2 */
    ['Leonardo Smart', 'The newcomer', 'assets/logos/brand-smart.png', '#E14719']
  ];
  /* review switch for the three 7th-brand layouts: ?brands=a | b | c (pick one, then remove this line) */
  const BRAND_LAYOUT = new URLSearchParams(location.search).get('brands') || 'd';

  const state = { r: {}, skip: {}, auto: {}, pick: {} };
  const got = (n) => !!state.r[n];
  const lockCh = () => { for (let c = 1; c <= 5; c++) if (!got(c) && !state.skip[c]) return c; return 0; };

  /* ---------- border controls: a red "border" band in the journey; the game itself happens inside the passport ---------- */
  const tpl = $('#tplCp');
  const cps = {};
  $$('.stop--cp').forEach((li) => {
    const n = +li.dataset.cp;
    const node = tpl.content.firstElementChild.cloneNode(true);
    li.appendChild(node);
    const el = { li, root: node, num: $('.border__num', node), kicker: $('.border__kicker', node), btn: $('.border__btn', node), skip: $('.border__skip', node), slot: $('.border__slot', node) };
    el.num.textContent = '0' + n;
    el.kicker.innerHTML = '<b class="border__title">Border control</b><span class="border__count">Stamp ' + n + ' of 5</span>';
    el.btn.addEventListener('click', () => openGame(n));
    el.skip.addEventListener('click', () => skipCp(n));
    cps[n] = el;
  });
  const G = { n: 0, ml: $('#gMetaL'), mr: $('#gMetaR'), title: $('#gTitle'), vk: $('#gKicker'), q: $('#gQ'), hint: $('#gHint'), opts: $('#gOpts'), wrong: $('#gWrong'), done: $('#gDone'), stamp: $('#gStamp'), answer: $('#gAnswer'), cont: $('#gCont'), skip: $('#gSkip'), close: $('#gClose'), lastFocus: null, openY: 0 };
  const gameHooks = { open: () => {}, close: () => {} };
  function fillGame(n) {
    const d = Q[n];
    G.n = n;
    G.ml.textContent = 'VISAS · BORDER CONTROL 0' + n;
    G.mr.textContent = 'STAMP ' + n + ' OF 5';
    G.title.textContent = d.title;
    G.vk.textContent = 'BORDER QUESTION 0' + n + ' · ENTRY STAMP';
    G.q.textContent = d.text;
    G.hint.hidden = !d.hint;
    G.answer.textContent = d.answer;
    G.opts.innerHTML = '';
    d.opts.forEach((t, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'g-opt'; b.textContent = t;
      b.style.setProperty('--r', ((k % 2 ? 1 : -1) * (0.6 + k * 0.3)) + 'deg');
      b.addEventListener('click', () => pick(n, k, b));
      G.opts.appendChild(b);
    });
    syncGame(false);
  }
  function syncGame(land) {
    const n = G.n; if (!n) return;
    const done = got(n);
    G.opts.hidden = done;
    G.wrong.hidden = true;
    G.done.hidden = !done;
    G.cont.hidden = !done;
    G.skip.hidden = done || !!state.skip[n];
    if (done) { const s = STAMP[n]; G.stamp.innerHTML = '<div class="' + (land ? 'stamp-slam' : '') + '">' + stampSVG(s[0], s[1], s[2], s[3]) + '<span class="ink-splash" aria-hidden="true"></span></div>'; }
    else G.stamp.innerHTML = '';
  }
  function openGame(n) { if (!Q[n]) return; fillGame(n); state.auto[n] = true; gameHooks.open(n); }
  function closeGame() { if (!G.n) return; gameHooks.close(); }
  function skipCp(n) { state.skip[n] = true; if (G.n === n) closeGame(); render(); setTimeout(() => nextStop(cps[n].li), 500); }
  function pick(n, k, b) {
    if (got(n)) return;
    state.pick[n] = k;
    if (k === Q[n].right) {
      state.r[n] = true; render(true, n); syncGame(true);
      if (hasGSAP && !RM) {
        gsap.fromTo('#ppBook .pp-spin', { x: 0 }, { keyframes: [{ x: -7, duration: .05 }, { x: 6, duration: .05 }, { x: -4, duration: .05 }, { x: 2, duration: .05 }, { x: 0, duration: .06 }], delay: .28 });
      }
      setTimeout(() => G.cont.focus(), 750);
    } else { b.classList.add('is-wrong'); b.setAttribute('aria-disabled', 'true'); G.wrong.hidden = false; }
  }
  G.cont.addEventListener('click', () => { const n = G.n; closeGame(); setTimeout(() => nextStop(cps[n].li), 350); });
  G.skip.addEventListener('click', () => skipCp(G.n));
  G.close.addEventListener('click', () => closeGame());
  function nextStop(li) {
    let nx = li.nextElementSibling;
    while (nx && !nx.classList.contains('stop')) nx = nx.nextElementSibling;
    const target = nx || $('#visas');
    setTimeout(() => scrollToEl(target, (parseInt(getComputedStyle(doc).getPropertyValue('--rail-h')) || 52) + 24), 80);
  }

  /* brand family */
  const brandsUl = $('#brands');
  function renderBrands(reveal) {
    const smart = got(2);
    brandsUl.dataset.layout = BRAND_LAYOUT;
    brandsUl.innerHTML = BRANDS.map((b, k) => {
      const hidden = k === 6 && !smart;
      const name = k === 6 ? (smart ? 'Leonardo Smart' : '???') : b[0];
      const tag = k === 6 ? (smart ? 'The newcomer' : 'Answer below to reveal') : b[1];
      const feature = k === 5 ? ' brand--feature' : '';
      const light = b[3] === '#FFFFFF' ? ' brand__tile--light' : '';
      return `<li class="brand${feature}${reveal && k === 6 && smart ? ' is-reveal' : ''}"><div class="brand__tile${light}" style="background:${b[3]}">${hidden ? '<span class="brand__q">?</span>' : `<img src="${b[2]}" alt="${b[0]}" loading="lazy">`}</div><div class="brand__text"><span class="brand__name">${name}</span><span class="brand__tag">${tag}</span></div></li>`;
    }).join('');
  }

  /* slots for passport + visas page + rail */
  const passSlots = $('#passSlots'), visaGrid = $('#visaGrid'), railDots = $('#railDots');
  const empty = (n) => `<div class="slot__empty">0${n}</div>`;
  const reserved = `<div class="slot__reserved"><small>RESERVED</small><b>2027</b></div>`;
  function slotHTML(n, land) {
    const s = STAMP[n];
    return got(n) ? `<div class="${land ? 'stamp-land' : ''}" style="width:100%">${stampSVG(s[0], s[1], s[2], s[3])}</div>` : empty(n);
  }

  function render(landed, which) {
    const lc = lockCh();
    // stops lock state
    let locked = false;
    $$('.route__stops > .stop').forEach((li) => {
      li.classList.toggle('is-locked', locked);
      if (li.classList.contains('stop--cp') && +li.dataset.cp === lc) locked = true;
    });
    Object.keys(cps).forEach((k) => {
      const n = +k, el = cps[n], isDone = got(n);
      el.root.classList.toggle('is-lock', lc === n);
      el.root.classList.toggle('is-done', isDone);
      el.btn.textContent = isDone ? 'VIEW YOUR STAMP' : 'OPEN PASSPORT · ANSWER';
      el.skip.hidden = isDone || !!state.skip[n];
      el.slot.innerHTML = isDone ? slotHTML(n, landed && which === n) : empty(n);
    });
    const all = [1, 2, 3, 4, 5];
    passSlots.innerHTML = all.map((n) => `<div class="slot">${slotHTML(n, landed && which === n)}</div>`).join('') + `<div class="slot">${reserved}</div>`;
    visaGrid.innerHTML = all.map((n) => `<div class="slot">${slotHTML(n, landed && which === n)}</div>`).join('') + `<div class="slot">${reserved}</div>`;
    railDots.innerHTML = all.map((n) => `<i class="${got(n) ? 'on' : ''}"></i>`).join('');
    $('#stampCount').textContent = all.filter(got).length;
    if (landed && which === 2) renderBrands(true);
    else if (!landed) renderBrands(false);
    if (hasGSAP) requestAnimationFrame(() => ScrollTrigger.refresh());
  }
  $('#resetJourney').addEventListener('click', () => {
    state.r = {}; state.skip = {}; state.auto = {}; state.pick = {};
    closeGame();
    render(); scrollToEl($('#leo-infographic'));
  });
  render();

  /* cases: closed render, open render, objects pop out with a staggered spring */
  function setCase(c, open) {
    if (c.classList.contains('is-open') === open) return;
    c.classList.toggle('is-open', open);
    const stage = $('.case__stage', c), hint = $('.case__hint', c);
    stage.setAttribute('aria-expanded', String(open));
    hint.textContent = open ? hint.dataset.open : hint.dataset.closed;
    const objs = $$('.case__obj', c);
    if (!hasGSAP || RM) { objs.forEach((o) => { o.style.opacity = open ? 1 : 0; o.style.transform = open ? 'translate(calc(-50% + ' + getComputedStyle(o).getPropertyValue('--x') + '), calc(-50% + ' + getComputedStyle(o).getPropertyValue('--y') + ')) rotate(' + getComputedStyle(o).getPropertyValue('--r') + ')' : ''; }); return; }
    gsap.killTweensOf(objs);
    if (open) {
      objs.forEach((o, i) => {
        const cs = getComputedStyle(o), x = parseFloat(cs.getPropertyValue('--x')), y = parseFloat(cs.getPropertyValue('--y')), r = parseFloat(cs.getPropertyValue('--r')), sc = parseFloat(cs.getPropertyValue('--s')) || 1;
        gsap.fromTo(o, { xPercent: -50, yPercent: -50, x: 0, y: 30, scale: .2, rotation: 0, opacity: 0 },
          { x: (x / 100) * o.parentElement.offsetWidth, y: (y / 100) * o.parentElement.offsetHeight, scale: sc, rotation: r, opacity: 1, duration: 1.1, delay: .28 + i * .14, ease: 'elastic.out(1, .62)',
            // once out, a slow float so they feel lifted out of the case
            onComplete: () => gsap.to(o, { y: '-=7', rotation: r + (i % 2 ? -2 : 2), duration: 2.2 + i * .3, ease: 'sine.inOut', repeat: -1, yoyo: true }) });
      });
    } else {
      gsap.to(objs, { x: 0, y: 20, scale: .2, rotation: 0, opacity: 0, duration: .45, ease: 'power3.in', stagger: .05 });
    }
  }
  $$('.case').forEach((c) => {
    $('.case__stage', c).addEventListener('click', () => { c.dataset.touched = '1'; setCase(c, !c.classList.contains('is-open')); });
    // closed as it enters; opens once the whole case is on screen (lower part of the viewport), closes again scrolling back up
    if (hasGSAP) ScrollTrigger.create({ trigger: $('.case__stage', c), start: 'center 82%', // opens as soon as the whole case is on screen, so the objects rise into view
      onEnter: () => { if (!c.dataset.touched) setCase(c, true); },
      onLeaveBack: () => { if (!c.dataset.touched) setCase(c, false); } });
  });

  /* ---------- journey background: faint 20 logos + passport lines, parallax (Valley, 9 Dec) ---------- */
  (function routeBg() {
    const bg = $('#routeBg'); if (!bg) return;
    const NS = 'http://www.w3.org/2000/svg';
    function lines(seed) {
      // a band of passport-style guilloche waves
      let d = '';
      for (let k = 0; k < 16; k++) {
        const amp = 38 + k * 3.2, ph = seed + k * .32, y0 = 60 + k * 26;
        d += 'M0 ' + y0.toFixed(1);
        for (let x = 0; x <= 1600; x += 40) d += ' L' + x + ' ' + (y0 + Math.sin(x / 210 + ph) * amp + Math.sin(x / 77 + ph * 2) * 6).toFixed(1);
      }
      return '<svg class="rbg rbg--lines" viewBox="0 0 1600 520" preserveAspectRatio="none"><path d="' + d + '"/></svg>';
    }
    function build() {
      const H = bg.offsetHeight; if (!H) return;
      gsap && gsap.killTweensOf && $$('.rbg', bg).forEach((e) => { const st = e._st; if (st) st.kill(); });
      let html = '';
      const n = Math.max(3, Math.round(H / 1500));
      for (let i = 0; i < n; i++) {
        const lt = ((i + .85) / n) * 100;
        html += lines(i * 1.7).replace('class="rbg rbg--lines"', 'class="rbg rbg--lines" data-speed="' + (i % 2 ? 90 : -90) + '" style="top:' + lt.toFixed(2) + '%"');
      }
      // the plain "20" (as in At a Glance), three times over the journey, alternating sides (Valley, 10 Dec)
      [[14, 'left:-6%', -8, 70], [47, 'right:-7%', 7, -70], [80, 'left:-4%', -5, 70]].forEach(([t, side, rot, sp]) => {
        html += '<div class="rbg rbg--logo" data-speed="' + sp + '" style="top:' + t + '%;' + side + '"><img src="assets/logos/20-mark-red.png" alt="" style="transform:rotate(' + rot + 'deg)"></div>';
      });
      bg.innerHTML = html;
      if (!hasGSAP || RM) return;
      $$('.rbg', bg).forEach((el) => {
        const sp = +el.dataset.speed || 0;
        const tw = gsap.fromTo(el, { y: -sp }, { y: sp, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
        el._st = tw.scrollTrigger;
      });
    }
    build();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 300); });
    window.addEventListener('load', () => setTimeout(build, 200));
  })();

  /* ---------- progress: hovering a row lights its visual, and the other way round (Valley, 13 Dec) ---------- */
  (function linkProgress() {
    const devs = $('.devices'), tl = $('.timeline--linked'); if (!devs || !tl) return;
    const all = [...$$('[data-link]', devs), ...$$('[data-link]', tl)];
    const on = (k) => { devs.classList.add('is-linking'); tl.classList.add('is-linking'); all.forEach((e) => e.classList.toggle('is-hot', e.dataset.link === k)); };
    const off = () => { devs.classList.remove('is-linking'); tl.classList.remove('is-linking'); all.forEach((e) => e.classList.remove('is-hot')); };
    all.forEach((e) => { e.addEventListener('mouseenter', () => on(e.dataset.link)); e.addEventListener('mouseleave', off); });
  })();

  /* ---------- counters ---------- */
  function fmt(v, el) {
    const sep = el.hasAttribute('data-sep'); const suf = el.dataset.suffix || '';
    let s = Math.round(v).toString(); if (sep) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s + suf;
  }
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.count; if (el.hasAttribute('data-plain') || RM || !hasGSAP) { el.textContent = fmt(to, el); return; }
    const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(o.v, el); } });
  }

  /* ---------- Pin the Map placeholder ---------- */
  (function pinmap() {
    const svg = $('#pmSvg'); if (!svg) return;
    const FAMILY = ['Austria', 'Belgium', 'Cyprus', 'Czechia', 'France', 'Germany', 'Greece', 'Hungary', 'Italy', 'Netherlands', 'Poland', 'Portugal', 'Ireland', 'Spain', 'Switzerland', 'United Kingdom'];
    const NS = 'http://www.w3.org/2000/svg';
    let MAP = [], taps = {}, playing = false, iv = null;
    fetch('data/map.json').then((r) => r.json()).then((m) => {
      MAP = m;
      m.forEach(([n, d, p]) => {
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', d); path.setAttribute('class', 'cty' + (p ? ' p' : '')); path.dataset.n = n;
        const t = document.createElementNS(NS, 'title'); t.textContent = 'Country'; path.appendChild(t);
        path.addEventListener('click', () => tap(n, path));
        svg.appendChild(path);
      });
    }).catch(() => {});
    function tap(n, path) {
      if (!playing || taps[n]) return;
      const m = MAP.find((x) => x[0] === n); if (!m || !m[2]) return;
      taps[n] = FAMILY.includes(n) ? 'ok' : 'bad';
      path.classList.add(taps[n]);
      const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${m[3][0]} ${m[3][1]})`);
      g.innerHTML = `<g class="pin"><path d="M0 0c-6-8-10-12-10-17a10 10 0 0 1 20 0c0 5-4 9-10 17z" fill="${taps[n] === 'ok' ? '#DB0748' : '#6B6B6B'}" stroke="#fff" stroke-width="1.5"/><circle cx="0" cy="-17" r="3.5" fill="#fff"/></g>`;
      svg.appendChild(g);
      const sc = $('#pmScore'); sc.textContent = Object.values(taps).filter((v) => v === 'ok').length;
      if (taps[n] === 'ok') { sc.classList.remove('pop'); void sc.offsetWidth; sc.classList.add('pop'); }
    }
    $('#pmStart').addEventListener('click', () => {
      taps = {}; $$('.cty', svg).forEach((p) => p.classList.remove('ok', 'bad', 'miss')); $$('g', svg).forEach((g) => g.remove());
      $('#pmScore').textContent = '0';
      $('#pmOverlay').classList.add('is-hidden'); $('#pmTimesUp').hidden = true; $('#pmHud').classList.remove('is-low');
      playing = true; $('#pmCta').classList.add('is-paused'); const t0 = Date.now(); clearInterval(iv);
      iv = setInterval(() => {
        const left = Math.max(0, 10000 - (Date.now() - t0));
        $('#pmTime').textContent = (left / 1000).toFixed(1);
        $('#pmBar').style.transform = 'scaleX(' + (left / 10000) + ')';
        $('#pmHud').classList.toggle('is-low', left > 0 && left <= 3000);
        if (!left) {
          clearInterval(iv); playing = false; $('#pmHud').classList.remove('is-low'); setTimeout(() => $('#pmCta').classList.remove('is-paused'), 2200); $('#pmTimesUp').hidden = false;
          setTimeout(() => { $('#pmTimesUp').hidden = true; }, 2200);
          $$('.cty', svg).forEach((p) => { if (FAMILY.includes(p.dataset.n) && !taps[p.dataset.n]) p.classList.add('miss'); p.querySelector('title').textContent = p.dataset.n; });
        }
      }, 100);
    });
  })();

  /* ---------- motion ---------- */
  if (!hasGSAP || RM) {
    $$('[data-count]').forEach((el) => { el.textContent = fmt(+el.dataset.count, el); });
    initJourneyScroll(false);
    return;
  }

  // hero entrance
  const tl = gsap.timeline({ defaults: { ease: EXPO } });
  tl.from('.hero__media', { scale: 1.08, duration: 2.6 }, 0)
    .from('.hero__logo', { y: 40, opacity: 0, scale: .9, duration: 1.4 }, .25)
    .from('.hero__title .line > span', { yPercent: 110, duration: 1.3, stagger: .09 }, .35)
    .fromTo('.hero__ctas .btn', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: .08, clearProps: 'all' }, .7)
    .fromTo('.glassnav__links a', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, stagger: .05, clearProps: 'all' }, .8);
  gsap.to('.hero__media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content', { yPercent: -10, opacity: .0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '35% top', end: 'bottom top', scrub: true } });

  // reveals
  gsap.to('.benefits__list > li', { opacity: 1, y: 0, duration: 1.1, ease: EXPO, stagger: .18, scrollTrigger: { trigger: '.benefits__list', start: 'top 82%', once: true } });
  ScrollTrigger.batch('.reveal:not(.benefits__list > li)', {
    start: 'top 88%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: EXPO, stagger: .08, overwrite: true })
  });
  $$('.reveal-clip').forEach((el) => {
    gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: EXPO, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  // the stacked print: rises and settles when the section is half in view, then drifts against the room photo
  (function storyInset() {
    const el = $('.story__inset'); if (!el) return;
    gsap.fromTo(el, { y: 80, rotation: -5, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' },
      { y: 0, rotation: -1.5, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: EXPO, scrollTrigger: { trigger: '.story__head', start: 'top 45%', once: true } });
    gsap.to(el, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.story__photo', start: 'top bottom', end: 'bottom top', scrub: true } });
  })();
  // AdvantageCLUB cards: silver slides in, red fans over it and settles; a light parallax tilt rides the scroll
  (function advantageCards() {
    const box = $('.acards'); if (!box) return;
    const sv = $('.acard--silver', box), rd = $('.acard--red', box);
    const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: 'top 82%', once: true } });
    tl.fromTo(sv, { x: -90, y: 30, rotation: -12, opacity: 0 }, { x: 0, y: 0, rotation: -5, opacity: 1, duration: 1.2, ease: EXPO })
      .fromTo(rd, { x: -150, y: -40, rotation: -14, opacity: 0, transformOrigin: '0% 100%' }, { x: 0, y: 0, rotation: 4, opacity: 1, duration: 1.3, ease: EXPO }, .35);
    gsap.fromTo(sv, { yPercent: 6, rotationX: 6 }, { yPercent: -6, rotationX: -4, ease: 'none', immediateRender: false, scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(rd, { yPercent: -4, rotationX: -5, rotationY: 4 }, { yPercent: 8, rotationX: 5, rotationY: -4, ease: 'none', immediateRender: false, scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
  })();
  $$('[data-parallax]').forEach((img) => {
    const amt = +img.dataset.parallax || 8;
    gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-count]').forEach((el) => { if (!el.closest('.bignum')) ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) }); });
  // big number moment: count once the red band is well on screen (it fades in first), one after another (Valley, 9 Dec)
  $$('.bignum').forEach((band) => ScrollTrigger.create({ trigger: band, start: 'top 62%', once: true,
    onEnter: () => $$('[data-count]', band).forEach((el, i) => { el.textContent = '0'; setTimeout(() => countUp(el), 150 + i * 180); }) }));
  $$('.bignum [data-count]').forEach((el) => { if (!RM) el.textContent = '0'; });
  gsap.fromTo('.glance__ring', { rotate: -34 }, { rotate: 12, ease: 'none', scrollTrigger: { trigger: '.glance', start: 'top bottom', end: 'bottom top', scrub: true } });

  // postcards: drop in like they are dealt onto the table, then slow image drift
  $$('.postcard').forEach((pc) => {
    const rot = getComputedStyle(pc).getPropertyValue('--rot') || '0deg';
    const dir = pc.classList.contains('postcard--l') ? 1 : -1;
    gsap.fromTo(pc, { opacity: 0, y: 90, x: 60 * dir, rotate: parseFloat(rot) * 4 },
      { opacity: 1, y: 0, x: 0, rotate: parseFloat(rot), duration: 1.4, ease: EXPO, scrollTrigger: { trigger: pc, start: 'top 86%', once: true } });
    gsap.fromTo($('img', pc), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: pc, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($('.postmark', pc), { opacity: 0, scale: 1.6, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: pc, start: 'top 60%', once: true } });
  });
  $$('.border').forEach((v) => gsap.from(v, { opacity: 0, y: 50, duration: 1.1, ease: EXPO, scrollTrigger: { trigger: v, start: 'top 88%', once: true } }));

  initJourneyScroll(true);

  /* ---------- journey: one passport from the intro to the stamps page ----------
     Desktop: it opens in the intro, closes and rides the winding route (360 spin at each new year),
     flies to centre stage and opens for each border control (the game is printed on its pages),
     settles open on the stamps section, and the whole journey folds into a band once finished. */
  function initJourneyScroll(anim) {
    const book = $('#ppBook'), cover = $('#ppCover'), intro = $('#ppIntro'), slot = $('#ppSlot'), leaf = $('#ppLeaf'), flutter = $('#ppFlutter');
    const journey = $('#leo-infographic'), route = $('#leoRoute'), stopsOl = $('.route__stops');
    const rail = $('#rail'), fill = $('#railFill'), done = $('#routeDone');
    const railYear = $('#railYear'), passYear = $('#passYear');
    const endEl = $('.visas__page'), visas = $('#visas');
    const tapEls = $$('.pp-intro__tap'), upChip = $('#upskip'), skipChip = $('.rail__skip');
    const bandPass = $('#bandPass'), bandStamps = $('#bandStamps');
    const deskMQ = window.matchMedia('(min-width:1024px) and (min-height:700px)');
    const mobile = () => window.matchMedia('(max-width:767px)').matches;
    const travelOn = () => deskMQ.matches;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const lerp = (a, b, t) => a + (b - a) * t;
    const railH = () => parseInt(getComputedStyle(doc).getPropertyValue('--rail-h')) || 52;
    let openTween = null;

    // spin layer: the 360 move happens on this, the travel transform on the book
    const spin = document.createElement('div');
    spin.className = 'pp-spin';
    while (book.firstChild) spin.appendChild(book.firstChild);
    book.appendChild(spin);
    const backdrop = document.createElement('div');
    backdrop.className = 'pp-backdrop';
    document.body.appendChild(backdrop);

    /* ---- the winding route (SVG) ---- */
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'route__svg'); svg.setAttribute('aria-hidden', 'true');
    const pBase = document.createElementNS(NS, 'path'); pBase.setAttribute('class', 'rp-base');
    const pDone = document.createElementNS(NS, 'path'); pDone.setAttribute('class', 'rp-done');
    const pins = document.createElementNS(NS, 'g'); pins.setAttribute('class', 'rp-pins');
    svg.append(pBase, pDone, pins);
    route.appendChild(svg);
    const P = { ready: false, len: 0, H: 0 };
    const stopsList = () => $$('.route__stops > .stop');
    /* One elegant wave: a few anchors (one per ~1.6 viewport heights), alternating sides,
       joined by a Catmull-Rom spline. The content of each stop is laid out on the side away
       from the wave, and the route and the passport pass BEHIND the cards. */
    let groups = [];
    function planWave() {
      const vh = window.innerHeight;
      const or = stopsOl.getBoundingClientRect();
      groups = []; let cur = null;
      stopsList().forEach((li) => {
        const r = li.getBoundingClientRect();
        const top = r.top - or.top, bottom = r.bottom - or.top;
        // data-wave="join" keeps a stop in the current bend, "break" starts a new one (growth stretch, Valley 13 Dec)
        const w = li.dataset.wave;
        if (!cur || w === 'break' || (w !== 'join' && bottom - cur.top > vh * 1.7)) { cur = { top, bottom, stops: [] }; groups.push(cur); }
        cur.bottom = bottom; cur.stops.push(li);
      });
      groups.forEach((g, i) => {
        g.side = i % 2 ? 'R' : 'L'; // where the route bends to
        g.stops.forEach((li) => li.classList.toggle('side-r', g.side === 'L')); // content on the other side
      });
    }
    function buildPath() {
      if (!travelOn() || journey.classList.contains('is-collapsed')) { svg.style.display = 'none'; P.ready = false; return; }
      svg.style.display = '';
      planWave();
      const or = stopsOl.getBoundingClientRect(), rr = route.getBoundingClientRect();
      const W = or.width, H = or.height;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.style.width = W + 'px'; svg.style.height = H + 'px';
      svg.style.left = (or.left - rr.left) + 'px'; svg.style.top = (or.top - rr.top) + 'px';
      const lane = Math.min(190, W * .16);
      // a long bend (forced by data-wave joins) holds its lane along its length, so the swing to the other side
      // happens in the gap between bends, never across a card (Valley, 13 Dec)
      const vh0 = window.innerHeight, pts = [];
      groups.forEach((g) => {
        const x = g.side === 'L' ? lane : W - lane, h = g.bottom - g.top;
        if (h > vh0 * 2 || g.stops.some((li) => li.dataset.wave)) { const k = Math.min(h * .3, vh0 * .55); pts.push({ x, y: g.top + k }, { x, y: g.bottom - k }); }
        else pts.push({ x, y: (g.top + g.bottom) / 2 });
      });
      pts.unshift({ x: pts.length ? pts[0].x : W / 2, y: 0 });
      pts.push({ x: W / 2, y: H });
      // Catmull-Rom (uniform, tension .5) to cubic Bezier: continuous curvature, long tangents
      let d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for (let k = 0; k < pts.length - 1; k++) {
        const p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(pts.length - 1, k + 2)];
        const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
        d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
      }
      pBase.setAttribute('d', d); pDone.setAttribute('d', d);
      P.len = pDone.getTotalLength(); P.H = H; P.ready = true;
      pDone.style.strokeDasharray = P.len;
      // small year pins sit ON the route, level with their postcard
      let pinsHTML = '';
      stopsList().forEach((li) => {
        if (!li.dataset.label || !$('.postcard', li)) return;
        const r = li.getBoundingClientRect();
        const q = pointAtY((r.top + r.bottom) / 2 - or.top).p;
        pinsHTML += '<g transform="translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')"><circle r="5" class="rp-pin"/><text y="-12" text-anchor="middle" class="rp-label">' + li.dataset.label + '</text></g>';
      });
      pins.innerHTML = pinsHTML;
    }
    function pointAtY(y) {
      let lo = 0, hi = P.len;
      for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (pDone.getPointAtLength(mid).y < y) lo = mid; else hi = mid; }
      return { len: lo, p: pDone.getPointAtLength(lo), p2: pDone.getPointAtLength(Math.min(P.len, lo + 6)) };
    }

    /* ---- the passport flies OVER the page, but never over text: a lane planned per layout ----
       For every page-y the book could be at, find the smallest sideways shift off the route that clears all
       text boxes (headlines, copy, buttons, captions), then dilate and smooth that shift so the book drifts
       aside early and gently. Deterministic (a function of page-y), so it is scrubbed, never laggy. */
    const LANE = { step: 8, y0: 0, off: null };
    const TEXT_SEL = 'h2,h3,h4,p,li:not(.stop),a,button:not(.case__stage):not(.pp-book__hit),.postcard__cap,.postcard__city,.postcard__yr,.timeline__y,.label,.kicker,.case__copy,.highlight__title,figcaption,[data-count]';
    function pageBox(el) {
      let x = 0, y = 0, n = el;
      while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { l: x, t: y, r: x + el.offsetWidth, b: y + el.offsetHeight };
    }
    function planLane() {
      LANE.off = null;
      if (!P.ready || !travelOn()) return;
      // every element that paints text itself (own text node), plus the selectors above
      const els = new Set($$(TEXT_SEL, stopsOl));
      $$('*', stopsOl).forEach((el) => { for (const c of el.childNodes) if (c.nodeType === 3 && c.textContent.trim()) { els.add(el); break; } });
      const boxes = [...els].filter((el) => el.offsetWidth && el.offsetHeight && !el.closest('.acards,.sr-only,[hidden],.case__objs') && el.textContent.trim()).map(pageBox);
      const ob = pageBox(stopsOl), docW = doc.clientWidth;
      const W = book.offsetWidth, H = book.offsetHeight, sc = 124 / W, m = 24;
      const hw = W * sc / 2 + m, hh = H * sc / 2 + m;
      const st = LANE.step, y0 = ob.t - 240, y1 = ob.b + 240, n = Math.ceil((y1 - y0) / st);
      const LO = hw + 10, HI = docW - hw - 10;
      // free x-intervals for the book centre at every sample
      const RX = new Float64Array(n), FREE = [];
      for (let i = 0; i < n; i++) {
        const y = y0 + i * st;
        RX[i] = ob.l + pointAtY(Math.max(0, Math.min(P.H, y - ob.t))).p.x;
        let iv = [[LO, HI]];
        boxes.forEach((bx) => {
          if (!(bx.t < y + hh && bx.b > y - hh)) return;
          const a2 = bx.l - hw, b2 = bx.r + hw, nx = [];
          iv.forEach(([l, r]) => { if (b2 <= l || a2 >= r) nx.push([l, r]); else { if (a2 > l) nx.push([l, a2]); if (b2 < r) nx.push([b2, r]); } });
          iv = nx;
        });
        FREE.push(iv);
      }
      const isFree = (i, x) => FREE[i].some(([l, r]) => x >= l - .5 && x <= r + .5);
      const project = (i, x, side) => {
        if (isFree(i, x) && (!side || Math.sign(x - RX[i]) !== -side)) return x;
        let best = null;
        FREE[i].forEach(([l, r]) => {
          let c = Math.max(l, Math.min(r, x));
          if (side && Math.sign(c - RX[i]) === -side) { c = side > 0 ? Math.max(l, RX[i]) : Math.min(r, RX[i]); if (c < l || c > r) return; }
          if (best === null || Math.abs(c - x) < Math.abs(best - x)) best = c;
        });
        if (best === null) return side ? project(i, x, 0) : x; // that side is closed here: take the nearest free spot
        return best;
      };
      // obstacle runs (route point blocked): one side per run; neighbouring runs share a side when the gap is too short to cross
      const blocked = Array.from({ length: n }, (_, i) => !isFree(i, RX[i]));
      const SIDE = new Int8Array(n), GAP = Math.round(260 / st);
      const sideOf = (i, j) => {
        const cost = { 1: 0, '-1': 0 }, ok = { 1: true, '-1': true };
        [1, -1].forEach((sd) => { for (let k = i; k <= j; k++) { if (!blocked[k]) continue; const c = project(k, RX[k], sd); if (!isFree(k, c) || Math.sign(c - RX[k]) === -sd) ok[sd] = false; cost[sd] += Math.abs(c - RX[k]); } });
        return ok[1] && ok[-1] ? (cost[1] <= cost[-1] ? 1 : -1) : ok[1] ? 1 : ok[-1] ? -1 : 0;
      };
      const runs = [];
      for (let i = 0; i < n;) { if (!blocked[i]) { i++; continue; } let j = i; while (j + 1 < n && blocked[j + 1]) j++; runs.push([i, j]); i = j + 1; }
      const groupsR = [];
      runs.forEach((r) => {
        const g = groupsR[groupsR.length - 1];
        if (g && r[0] - g[1] <= GAP) { const sd = sideOf(g[0], r[1]); if (sd) { g[1] = r[1]; g[2] = sd; return; } }
        groupsR.push([r[0], r[1], sideOf(r[0], r[1])]);
      });
      groupsR.forEach(([i, j, sd]) => { for (let k = i; k <= j; k++) SIDE[k] = sd; });
      // relaxation: smooth the path, pull gently back to the route, keep it in free space
      let X = Float64Array.from(RX, (x, i) => project(i, x, SIDE[i]));
      for (let it = 0; it < 500; it++) {
        const Y = new Float64Array(n);
        for (let i = 0; i < n; i++) {
          const pv = X[Math.max(0, i - 1)], nv = X[Math.min(n - 1, i + 1)];
          Y[i] = .5 * X[i] + .25 * (pv + nv);
          Y[i] += (RX[i] - Y[i]) * .004;
        }
        for (let i = 0; i < n; i++) Y[i] = project(i, Y[i], SIDE[i]);
        X = Y;
      }
      const off = new Float32Array(n);
      for (let i = 0; i < n; i++) off[i] = X[i] - RX[i];
      LANE.off = off; LANE.y0 = y0 - ob.t; // stored relative to the top of the stops list
      
    }
    function laneAt(pageY) {
      const a = LANE.off; if (!a) return 0;
      const f = (pageY - LANE.y0) / LANE.step, i = Math.floor(f);
      if (i < 0 || i >= a.length - 1) return 0;
      return a[i] + (a[i + 1] - a[i]) * (f - i);
    }

    /* ---- state ---- */
    const gameAnim = { v: 0 };
    let ang = 0, lastYear = '', collapsed = false, jDone = false, lastY = window.scrollY, upAcc = 0, railWasOn = false, travelling = false;

    function placeBook() {
      const game = G.n > 0 || gameAnim.v > 0.001;
      if (!travelOn() && !game) {
        if (book.classList.contains('is-travel')) {
          book.classList.remove('is-travel'); document.body.classList.remove('pp-travel-on');
          book.style.transform = ''; cover.style.transform = ''; cover.style.zIndex = ''; leaf.style.transform = '';
          tapEls.forEach((el) => { el.style.opacity = ''; });
          if (book.parentElement !== slot) slot.appendChild(book);
        }
        return;
      }
      if (!book.classList.contains('is-travel')) book.classList.add('is-travel');
      if (book.parentElement !== document.body) document.body.appendChild(book); // escape the sticky stage's stacking context
      document.body.classList.toggle('pp-travel-on', travelOn());
      const vw = doc.clientWidth, vh = window.innerHeight, y = window.scrollY;
      const W = book.offsetWidth, H = book.offsetHeight;
      const topLimit = navH() + railH() + 14;
      let cx, cy, s, o = 0, lf = 0, tilt = 0, turned = false, lift = 0;
      travelling = false;
      if (travelOn() && collapsed) {
        const br = bandPass.getBoundingClientRect();
        cx = br.left + br.width / 2; cy = br.top + br.height / 2; s = br.height / H; o = 0; lf = 0;
      } else if (travelOn()) {
        const ir = intro.getBoundingClientRect();
        const introTop = ir.top + y, introH = ir.height;
        // ONE scrubbed gesture: the cover opens while pinned, and from ~62% of the pin the book starts
        // gliding to the route (overlapping the pin release) while the cover closes, power1.inOut throughout
        const pinL = Math.max(1, introH - vh);
        const pio = (k) => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
        const yO0 = introTop + pinL * .02, yPeak = introTop + pinL * .70, yM0 = introTop + pinL * .62;
        const oIntro = pio(clamp((y - yO0) / (yPeak - yO0)));
        const sr = slot.getBoundingClientRect();
        const s0 = Math.min(sr.width / (2 * W), sr.height / H);
        // intro position: centre of the closed book or the open spread
        const ix = sr.left + sr.width / 2, iy = sr.top + sr.height / 2;
        // travel position on the route
        const sC = 124 / W;
        let tx = vw * .72, ty = vh * .5, tAng = 0;
        if (P.ready) {
          const or = stopsOl.getBoundingClientRect();
          const yIn = Math.max(0, Math.min(P.H, vh * .5 - or.top));
          const q = pointAtY(yIn);
          tx = or.left + q.p.x; ty = or.top + q.p.y;
          tAng = Math.max(-8, Math.min(8, Math.atan2(q.p2.x - q.p.x, q.p2.y - q.p.y + .001) * -57.3 * .3));
        }
        const tB = introTop + pinL + vh * .55;
        const t = clamp((y - yM0) / (tB - yM0));      // position, scale, tilt
        const tc = clamp((y - yPeak) / (tB - yPeak)); // cover closing, inside the same move
        const et = pio(t);
        const dodge = 0; // the passport rides exactly on the route: no sideways dodging (Valley, 9 Dec: it must never break off the line)
        lift = Math.min(1, Math.abs(dodge) / 70) * et;
        cx = lerp(ix, tx + dodge, et); cy = lerp(iy, ty, et); s = lerp(s0, sC, et) * (1 + .04 * lift);
        o = y < yPeak ? oIntro : 1 - pio(tc); lf = 0;
        // the route is drawn up to where the passport is, so the passport draws it
        if (P.ready) {
          const or2 = stopsOl.getBoundingClientRect();
          const by = cy - or2.top;
          pDone.style.strokeDashoffset = by <= 0 ? P.len : P.len - pointAtY(Math.min(P.H, by)).len;
        }
        // after the intro, once the book is fully closed, its pages are swapped invisibly:
        // from then on it opens straight onto the year/visa spread (no page flips)
        turned = y > yPeak && o < .02;
        if (t < 1) { tilt = lerp(-4 * (1 - oIntro), tAng, et); ang = tilt; } // scrubbed, no lag at the hand-off
        else { ang += (tAng - ang) * .06; tilt = ang; }
        travelling = t >= 1;
        // settle on the stamps section, then close as you leave it
        const er = endEl.getBoundingClientRect();
        const tC = er.top + y - (vh - er.height) / 2, tC0 = tC - vh * .75;
        const u = clamp((y - tC0) / (tC - tC0));
        const c = clamp((y - (tC + vh * .3)) / (vh * .45));
        if (u > 0 && !game) {
          const eu = ease(u), sE = Math.min(er.width / (2 * W), er.height / H);
          cx = lerp(cx, er.left + er.width / 2, eu); cy = lerp(cy, er.top + er.height / 2, eu); s = lerp(s, sE, eu);
          o = Math.max(o, eu); tilt = lerp(tilt, 0, eu); travelling = false;
        }
        if (c > 0 && !game) o = Math.min(o, 1 - ease(clamp(c)));
        if (u <= 0 && t > 0) cy = Math.max(cy, topLimit + H * s / 2);
        tapEls.forEach((el) => { el.style.opacity = String(1 - clamp(oIntro * 3)); });
      } else {
        // narrow screens: the passport only travels for the game
        const sr = slot.getBoundingClientRect();
        cx = sr.left + sr.width / 2; cy = sr.top + sr.height / 2; s = Math.min(sr.width / W, 1); o = 1; lf = 0; turned = true;
      }
      // the game: centre stage, open on the question pages
      const v = ease(gameAnim.v);
      if (v > 0) {
        const gTop = navH() + 20, gH = vh - gTop - 24;
        // narrow screens show ONE page (the stamp page with the question), centred; desktop shows the open spread
        const single = !travelOn();
        const sG = single ? Math.min(vw * .94 / W, gH / H, 1.08) : Math.min(vw * .66 / (2 * W), gH / H, 1.32);
        const gx = single ? vw / 2 - W * sG / 2 : vw / 2;
        cx = lerp(cx, gx, v);
        cy = lerp(cy, gTop + gH / 2, v); s = lerp(s, sG, v);
        o = Math.max(o, v); tilt = lerp(tilt, 0, v); turned = true;
      }
      backdrop.style.opacity = String(v * .55);
      backdrop.classList.toggle('is-on', v > .02);
      book.style.zIndex = v > .02 ? 46 : '';
      const ox = -W / 2 * (1 - o), oy = -H / 2;
      book.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) rotate(' + tilt + 'deg) scale(' + s + ') translate(' + ox + 'px,' + oy + 'px)';
      cover.style.transform = 'rotateY(' + (-178 * o) + 'deg)';
      cover.style.zIndex = o > .5 ? 4 : 7;
      if (turned) lf = o; // the year/visa leaf rides with the cover
      leaf.style.transform = 'rotateY(' + (-176 * lf) + 'deg)';
      book.classList.toggle('is-open', o > .5);
      book.classList.toggle('is-lift', lift > .35 && !game);
    }

    const back = document.createElement('div');
    back.className = 'pp-back'; back.setAttribute('aria-hidden', 'true');
    back.innerHTML = '<span class="pp-back__code"></span>';
    spin.appendChild(back);
    function spinYear() {
      if (!travelOn() || !travelling || G.n || RM || !hasGSAP) return;
      if (gsap.isTweening(spin)) return;
      const st = { a: 0 };
      gsap.to(st, { a: 360, duration: 1.8, ease: 'power2.inOut', onUpdate: function () {
        if (G.n) { this.kill(); spin.style.transform = ''; back.classList.remove('is-on'); gsap.killTweensOf(spin); return; } // a stamp opened: stop the twirl at once
        const a = st.a % 360;
        spin.style.transform = 'rotateY(' + st.a + 'deg)';
        back.classList.toggle('is-on', a > 90 && a < 270);
      }, onComplete: () => { spin.style.transform = ''; back.classList.remove('is-on'); } });
      gsap.to(spin, { duration: 1.8 }); // marks the spin layer as busy for the duration
    }
    function flutterTurn() {
      if (RM || !hasGSAP) return;
      gsap.killTweensOf(flutter);
      gsap.fromTo(flutter, { rotateY: 0, opacity: 1 }, { rotateY: -176, duration: .75, ease: 'power2.inOut', onComplete: () => gsap.set(flutter, { opacity: 0 }) });
    }

    /* ---- the game opens and closes the passport ---- */
    function focusables() { return $$('#ppBook .pp-game button:not([hidden])').filter((b) => b.offsetParent !== null || b === G.close); }
    function lockScroll(on) {
      const sb = window.innerWidth - doc.clientWidth;
      if (on) { document.body.style.paddingRight = sb > 0 ? sb + 'px' : ''; doc.classList.add('is-locked'); if (lenis) lenis.stop(); }
      else { document.body.style.paddingRight = ''; doc.classList.remove('is-locked'); if (lenis) lenis.start(); }
    }
    ['wheel', 'touchmove'].forEach((ev) => window.addEventListener(ev, (e) => { if (G.n) e.preventDefault(); }, { passive: false }));
    window.addEventListener('keydown', (e) => { if (G.n && ['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', ' ', 'Home', 'End'].includes(e.key) && !(e.target.closest && e.target.closest('button'))) e.preventDefault(); });
    /* phone only: the question sits on the stamp page with its answers, so the bio page must not cover it */
    const gLeft = $('.pp-game--l'), gLeftHome = { parent: gLeft.parentElement, next: gLeft.nextElementSibling }, gRightHost = $('.pp-page--visa');
    function gameOnPhone(on) {
      const phone = window.matchMedia('not all and (min-width:1024px) and (min-height:700px)').matches;
      if (!phone) return;
      if (on) gRightHost.insertBefore(gLeft, $('.pp-game--r'));
      else gLeftHome.parent.insertBefore(gLeft, gLeftHome.next);
    }
    gameHooks.open = function () {
      gameOnPhone(true);
      G.lastFocus = document.activeElement;
      G.openY = window.scrollY;
      book.classList.add('is-game');
      book.setAttribute('role', 'dialog'); book.setAttribute('aria-modal', 'true'); book.setAttribute('aria-label', 'Passport, border control');
      lockScroll(true);
      const go = () => { const f = focusables()[0]; if (f) f.focus({ preventScroll: true }); };
      gsap.killTweensOf(gameAnim);
      if (hasGSAP && !RM) gsap.to(gameAnim, { v: 1, duration: 1.1, ease: 'none', onUpdate: placeBook, onComplete: go });
      else { gameAnim.v = 1; placeBook(); go(); }
    };
    gameHooks.close = function () {
      gsap.killTweensOf(gameAnim);
      const finish = () => { gameOnPhone(false); lockScroll(false); G.n = 0; book.classList.remove('is-game'); book.removeAttribute('role'); book.removeAttribute('aria-modal'); book.removeAttribute('aria-label'); placeBook(); if (G.lastFocus && G.lastFocus.focus) G.lastFocus.focus({ preventScroll: true }); };
      if (hasGSAP && !RM) gsap.to(gameAnim, { v: 0, duration: .9, ease: 'none', onUpdate: placeBook, onComplete: finish });
      else { gameAnim.v = 0; finish(); }
    };
    document.addEventListener('keydown', (e) => {
      if (!G.n) return;
      if (e.key === 'Escape') { e.preventDefault(); closeGame(); return; }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (i === f.length - 1 || i === -1)) { e.preventDefault(); f[0].focus(); }
      }
    });

    /* ---- mobile: the passport opens as it scrolls past (unchanged) ---- */
    if (anim && hasGSAP) {
      const mm = gsap.matchMedia();
      mm.add('(max-width:1023px), (max-height:699px)', () => {
        const tl2 = gsap.timeline({ scrollTrigger: { trigger: book, start: 'top 78%', end: 'top 22%', scrub: 1 } });
        tl2.fromTo(cover, { rotateY: 0, opacity: 1 }, { rotateY: -178, duration: 1, ease: 'power2.inOut' })
          .to(cover, { opacity: 0, duration: .2 }, .6)
          .to('.pp-intro__tap', { opacity: 0, duration: .2 }, 0);
        openTween = tl2;
        return () => { gsap.set(cover, { clearProps: 'all' }); openTween = null; };
      });
    }
    $('#ppOpen').addEventListener('click', () => {
      if (travelOn()) {
        if (travelling) { const lc = lockCh(); if (lc) openGame(lc); return; }
        const ir = intro.getBoundingClientRect();
        smoothTo(ir.top + window.scrollY + (ir.height - window.innerHeight) * .96);
        return;
      }
      if (!anim || !hasGSAP) { cover.style.transform = 'rotateY(-178deg)'; cover.style.opacity = mobile() ? 0 : 1; book.classList.add('is-open'); return; }
      const st = openTween && openTween.scrollTrigger;
      if (st) smoothTo(st.end);
    });

    /* ---- collapse after the journey, replay ---- */
    function renderBand() {
      bandStamps.innerHTML = [1, 2, 3, 4, 5].map((n) => '<div class="slot">' + slotHTML(n, false) + '</div>').join('');
    }
    function jumpTo(yy) { if (lenis) lenis.scrollTo(yy, { immediate: true, force: true }); else window.scrollTo(0, yy); }
    function collapse() {
      if (collapsed) return;
      const anchor = journey.nextElementSibling;
      const before = anchor.getBoundingClientRect().top;
      journey.classList.add('is-collapsed'); collapsed = true; renderBand();
      const after = anchor.getBoundingClientRect().top;
      jumpTo(window.scrollY + (after - before));
      buildPath();
      if (hasGSAP) ScrollTrigger.refresh();
      placeBook();
      reaimPending();
    }
    function expand() {
      journey.classList.remove('is-collapsed'); collapsed = false; jDone = false; railWasOn = false;
      if (hasGSAP) ScrollTrigger.refresh();
      buildPath();
      jumpTo(journey.getBoundingClientRect().top + window.scrollY - navH() + 8);
      tick();
    }
    $('#replayJourney').addEventListener('click', expand);

    /* ---- per-frame update ---- */
    function setYear(yv, atStamp) {
      if (yv === lastYear) return;
      const first = lastYear === '';
      lastYear = yv;
      railYear.textContent = yv; passYear.textContent = yv;
      const NO_SPIN = ['2017-18']; // years where the flip is too much (Valley, 9 Dec)
      if (!first && !atStamp && !NO_SPIN.includes(yv)) spinYear(); // no twirl when the year arrives with a stamp: the passport opens there instead (Valley, 9 Dec)
      if (anim && hasGSAP) gsap.fromTo(railYear, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: EXPO });
    }
    function tick() {
      placeBook();
      const vh = window.innerHeight, y = window.scrollY;
      const jr = journey.getBoundingClientRect();
      // direction (for the upward skip)
      const dy = y - lastY; lastY = y;
      if (dy < 0) upAcc = Math.max(-400, upAcc + dy); else if (dy > 0) upAcc = Math.min(0, upAcc + dy * 2);
      const goingUp = upAcc < -60;
      if (collapsed) {
        rail.classList.remove('is-on', 'is-up');
        upChip.classList.remove('is-on');
        return;
      }
      const rr = route.getBoundingClientRect();
      const vis = visas.getBoundingClientRect();
      const railOn = rr.top < vh * .55 && vis.bottom > vh * .3;
      rail.classList.toggle('is-on', railOn);
      if (railOn && !railWasOn) { skipChip.classList.remove('is-cue'); void skipChip.offsetWidth; skipChip.classList.add('is-cue'); setTimeout(() => skipChip.classList.remove('is-cue'), 3600); }
      railWasOn = railOn;
      const inJourney = jr.top < 0 && jr.bottom > vh * .4;
      const below = jr.bottom <= vh * .4;
      const showUp = goingUp && (inJourney || below) && y > vh;
      rail.classList.toggle('is-up', showUp && railOn);
      upChip.classList.toggle('is-on', showUp && !railOn);
      const p = Math.min(1, Math.max(0, (vh * .55 - rr.top) / rr.height));
      fill.style.transform = 'scaleX(' + p + ')';
      done.style.transform = 'scaleY(' + p + ')';
      let year = '2007', atStamp = false;
      stopsList().forEach((s) => {
        const top = s.getBoundingClientRect().top;
        const passed = top < vh * .55;
        s.classList.toggle('is-passed', passed);
        if (passed) { year = s.dataset.label || s.dataset.year; atStamp = !!s.dataset.cp; }
        else if (s.dataset.cp && top < vh * 2.4) atStamp = true; // a stamp is coming up within a screen: no twirl now
      });
      if (vis.top < vh * .5) year = '2027';
      setYear(year, atStamp);
      const lc = lockCh();
      // rail dots pulse when a border control is near
      let near = false;
      if (lc) { const r = cps[lc].li.getBoundingClientRect(); near = r.top < vh * 1.4 && r.bottom > 0; }
      rail.classList.toggle('is-near', near);
      // auto-open the border control the traveller reaches (like the original)
      if (lc && !state.auto[lc] && !G.n) {
        const r = cps[lc].li.getBoundingClientRect();
        if (r.top < vh * .42 && r.bottom > vh * .3) openGame(lc);
      }
      // finished or skipped: fold the journey once it is above the viewport
      if (vis.bottom < vh * .15) jDone = true;
      if (jDone && travelOn() && jr.bottom < 4 && !G.n) collapse();
    }
    if (lenis) lenis.on('scroll', tick); else window.addEventListener('scroll', tick, { passive: true });
    let rT = null;
    window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { buildPath(); tick(); }, 150); });
    window.addEventListener('load', () => setTimeout(() => { buildPath(); tick(); }, 300));
    const relayout = () => { buildPath(); tick(); };
    window.addEventListener('load', relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(rT); rT = setTimeout(relayout, 120); }).observe(stopsOl);
    relayout();
    $$('[data-skip]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); jDone = true; closeGame(); scrollToEl($('#after-info'), -navH()); }));
    $$('[data-upskip]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); closeGame(); scrollToEl($('.glance'), -navH()); }));
  }

})();

/* 20 years at a glance: centre the arrow line on the THEN figure (Valley, 15 Dec) */
(function alignGlanceArrow(){
  const arrow = document.querySelector('.glance__arrow');
  const num = document.querySelector('.glance__grp--then .stat__num');
  if (!arrow || !num) return;
  const place = () => {
    const row = arrow.parentElement;
    arrow.style.marginTop = '';
    arrow.style.alignSelf = '';
    const cols = getComputedStyle(row).gridTemplateColumns.split(' ').length;
    if (cols < 3) return;
    arrow.style.alignSelf = 'start';
    arrow.style.marginTop = '0px';
    const svg = arrow.querySelector('svg');
    if (!svg) return;
    const rowTop = row.getBoundingClientRect().top;
    const nr = num.getBoundingClientRect();
    const centre = nr.top - rowTop + nr.height / 2;
    const ar = arrow.getBoundingClientRect();
    const sr = svg.getBoundingClientRect();
    const svgMid = (sr.top - ar.top) + sr.height / 2;
    arrow.style.marginTop = Math.round(centre - svgMid) + 'px';
  };
  place();
  setTimeout(place, 700);
  setTimeout(place, 2500);
  window.addEventListener('resize', place);
  window.addEventListener('scroll', () => requestAnimationFrame(place), { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
