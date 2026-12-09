(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var me = d.currentScript || $('script[src*="script.js"]');
  var VER = ((me && me.src.match(/\?v=([\w-]+)/)) || [])[1] || '1';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqM = matchMedia('(max-width: 900px)');
  var WA = 'https://wa.me/77717004501?text=';

  /* ---------- язык ---------- */
  var RU = {}, lang = 'ru';
  var WA_RU = {
    'wa.hero': 'Здравствуйте. Нужна оценка ситуации по тендерному спору (Перечень Самрук-Қазына или Реестр госзакупок).',
    'wa.order': 'Здравствуйте. Нашу компанию включили в Перечень ненадёжных поставщиков Самрук-Қазына. Готовы направить приказ о включении и документы закупки для оценки.',
    'wa.practice': 'Здравствуйте. Прошу показать практику ILC по делам об исключении из Перечня Самрук-Қазына и Реестра госзакупок.',
    'wa.reestr': 'Здравствуйте. Нашу компанию включили в Реестр недобросовестных участников государственных закупок. Готовы направить приказ о включении и документы для оценки.',
    'wa.audit': 'Здравствуйте. Готовим заявку на закупку Самрук-Қазына. Прошу провести аудит тендерной заявки до подачи.',
    'wa.appeal': 'Здравствуйте. Не согласны с протоколом итогов закупки Самрук-Қазына. Прошу оценить основания для обжалования.',
    'wa.common': 'Здравствуйте. Пишу с сайта ILC по вопросу тендерного спора.',
    'hc.b': 'Реестр госзакупок',
    'wa.form': 'Здравствуйте. Заявка с сайта ILC. Имя: {name}. Телефон: {phone}. Компания / БИН: {company}. Ситуация: {situation}.'
  };
  $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in RU)) RU[k] = el.innerHTML; });
  $$('[data-i18n-al]').forEach(function (el) { var k = el.getAttribute('data-i18n-al'); if (!(k in RU)) RU[k] = el.getAttribute('aria-label'); });
  function tr(k) {
    var kk = window.SITE_KK;
    if (lang === 'kk' && kk && kk[k] != null) return kk[k];
    return RU[k] != null ? RU[k] : WA_RU[k];
  }
  function setWa() {
    $$('[data-wa]').forEach(function (a) { a.href = WA + encodeURIComponent(tr(a.getAttribute('data-wa'))); });
  }
  var echoTyped = false, h1Split = null;
  function dropSplit() { if (h1Split) { if (window.gsap) gsap.killTweensOf(h1Split.words); h1Split.revert(); h1Split = null; } }
  /* разбивка заголовка на слова строчными span: переносы и неразрывные пробелы не меняются, снятие без прыжка */
  function splitWords(el) {
    var orig = el.innerHTML, words = [];
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 1) { walk(c); return; }
        if (c.nodeType !== 3 || !c.data.trim()) return;
        var f = d.createDocumentFragment();
        c.data.split(/( +)/).forEach(function (p) {
          if (!p) return;
          if (/^ +$/.test(p)) { f.appendChild(d.createTextNode(p)); return; }
          var s = d.createElement('span'); s.className = 'w'; s.textContent = p; f.appendChild(s); words.push(s);
        });
        c.parentNode.replaceChild(f, c);
      });
    })(el);
    return { words: words, revert: function () { el.innerHTML = orig; } };
  }
  function applyLang() {
    dropSplit();
    root.lang = lang === 'kk' ? 'kk' : 'ru';
    $$('[data-i18n]').forEach(function (el) {
      if (el.id === 'echoName' && echoTyped) return;
      el.innerHTML = tr(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-al]').forEach(function (el) { el.setAttribute('aria-label', tr(el.getAttribute('data-i18n-al'))); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    setWa();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  function setLang(l, save) {
    if (save) { try { localStorage.setItem('ilc-lang', l); } catch (e) {} }
    if (l === 'kk' && !window.SITE_KK) {
      var s = d.createElement('script');
      s.src = 'assets/lang/kk.js?v=' + VER;
      s.onload = function () { lang = 'kk'; applyLang(); };
      d.head.appendChild(s);
      return;
    }
    lang = l; applyLang();
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });
  (function () {
    var q = (location.search.match(/[?&]lang=(ru|kk)/) || [])[1], st = null;
    try { st = localStorage.getItem('ilc-lang'); } catch (e) {}
    var l = q || st;
    if (l === 'kk') setLang('kk', false); else setWa();
  })();

  /* ---------- шапка и меню ---------- */
  var hdr = $('#hdr'), burger = $('#burger');
  function onScrollHdr() { hdr.classList.toggle('scrolled', window.scrollY > 24); }
  addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();
  function menu(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  burger.addEventListener('click', function () { menu(!body.classList.contains('menu-open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* ---------- плавность ---------- */
  var hasG = !!window.gsap, lenis = null;
  if (hasG) {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    gsap.defaults({ ease: 'power3.out', duration: 1 });
  }
  if (hasG && window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) { e.preventDefault(); return; }
      var t = $(id); if (!t) return;
      e.preventDefault(); menu(false);
      var y = id === '#top' ? 0 : t.getBoundingClientRect().top + window.scrollY - (id === '#top' ? 0 : 70);
      if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  /* ---------- раскрытия ---------- */
  var revSel = '.sec-head,.rv,.rv-strip,.rw,.way,.rev-big,.gis,.logos,.dir-tx,.dir-ph,.svc-tx';
  $$('.rows,.people,.ways,.rev-side,.faces-col,.logos,.svc-tx').forEach(function (g) {
    $$(':scope > *', g).forEach(function (el, i) { el.style.setProperty('--i', i); });
  });
  $$('.faces-col').forEach(function (c, i) { $$('.ph', c).forEach(function (p, j) { p.style.setProperty('--i', i + j * 1.5); }); });
  /* своя проверка видимости: IntersectionObserver после прыжка по якорю пропускал блоки,
     раздел оставался пустым. Раскрываем всё, что выше нижней кромки окна. */
  var pend = $$(revSel), sweepQ = false;
  function sweep() {
    sweepQ = false;
    var lim = innerHeight * 0.9;
    pend = pend.filter(function (el) {
      if (el.getBoundingClientRect().top < lim) { el.classList.add('in'); return false; }
      return true;
    });
  }
  function qSweep() { if (!sweepQ && pend.length) { sweepQ = true; requestAnimationFrame(sweep); } }
  addEventListener('scroll', qSweep, { passive: true });
  addEventListener('resize', qSweep);
  addEventListener('load', qSweep);
  setInterval(function () { if (pend.length) sweep(); }, 400);
  sweep();

  /* ---------- сцена «Перечень» ---------- */
  var hero = $('#hero'), scene = $('#scene'), world = $$('#scWorld,#scWorldYou'), plane = $('#scPlane'), you = $('#scYou');
  var RH = 56, heroOn = !mqM.matches;
  function bar(w, x) { return '<b style="width:' + w + 'px"><i style="width:' + x + 'px"></i></b>'; }
  function rnd(a, b) { return Math.round(a + Math.random() * (b - a)); }
  /* растворение краёв - прозрачностью цвета каждой полосы, без mask и opacity на 3D-слое:
     Firefox на видеокарте рисует такой слой отдельной текстурой и при ширине больше её предела теряет его целиком */
  var PW = 2500, PH = 904;
  function fx(x) { var u = x / PW; return u < 0.15 ? u / 0.15 : u <= 0.38 ? 1 : Math.max(0, (0.98 - u) / 0.6); }
  function fy(k) { var u = (64 + 56 * k + 28) / PH; return u <= 0.62 ? 1 : Math.max(0, (0.98 - u) / 0.36); }
  function a2(v) { return Math.round(v * 100) / 100; }
  function rowHtml(n, k) {
    var v = fy(k), x = 420;
    var h = '<div class="sc-r" style="--rv:' + a2(v) + '"><span style="--a:' + a2(fx(372) * v) + '">' + ('0000' + n).slice(-4) + '</span>';
    for (var g = 0; g < 2; g++) [[640, rnd(190, 500)], [200, rnd(90, 130)], [190, rnd(60, 96)]].forEach(function (b) {
      h += '<b style="width:' + b[0] + 'px"><i style="width:' + b[1] + 'px;--a:' + a2(fx(x + b[1] / 2) * v) + '"></i></b>';
      x += b[0];
    });
    return h + '</div>';
  }
  (function build() {
    var n = 408, a = '', b = '', i;
    for (i = 0; i < 5; i++) a += rowHtml(n++, i);
    var slotN = n++;
    for (i = 0; i < 9; i++) b += rowHtml(n++, i + 6);
    $('#scBefore').innerHTML = a; $('#scAfter').innerHTML = b;
    $('#scSlot').insertAdjacentHTML('afterbegin', '<span>' + ('0000' + slotN).slice(-4) + '</span>');
    var dust = '', k;
    for (k = 0; k < 30; k++) {
      var s = Math.random() < 0.2 ? rnd(4, 6) : rnd(1, 3);
      dust += '<i' + (k % 6 === 0 ? ' class="o"' : '') + ' style="left:' + rnd(30, 100) + '%;top:' + rnd(8, 96) + '%;width:' + s + 'px;height:' + s + 'px;--o:' + (s > 3 ? 0.22 : 0.6) + ';--dx:' + rnd(-90, 40) + 'px;--dy:' + rnd(-140, -40) + 'px;animation-duration:' + rnd(9, 22) + 's;animation-delay:-' + rnd(0, 20) + 's' + (s > 3 ? ';filter:blur(2px)' : '') + '"></i>';
    }
    $('#scDust').innerHTML = dust;
  })();

  /* телефон: карточка-документ, шапка листа чередует Перечень и Реестр */
  (function () {
    var card = $('#hcard'), head = $('#hcHead');
    if (!card || !mqM.matches) return;
    if (reduce) { card.classList.add('done'); return; }
    var n = 0;
    function cycle() {
      card.classList.remove('go');
      var key = n++ % 2 ? 'hc.b' : 'hc.a';
      head.setAttribute('data-i18n', key); head.innerHTML = tr(key);
      void card.offsetWidth; card.classList.add('go');
    }
    setTimeout(function () { cycle(); setInterval(cycle, 6200); }, 350);
  })();

  /* команда: блок фото от верхней до нижней линии списка имён */
  (function () {
    var faces = $('#faces'), people = $('#people'), teamIn = $('.team-in');
    if (!faces || !people) return;
    function teamFit() {
      if (mqM.matches || innerWidth < 1200) { faces.style.marginTop = ''; faces.style.height = ''; return; }
      var p = people.getBoundingClientRect(), t = teamIn.getBoundingClientRect();
      faces.style.marginTop = Math.round(p.top - t.top) + 'px';
      faces.style.height = Math.round(p.height) + 'px';
    }
    teamFit(); addEventListener('resize', teamFit);
    if (window.ResizeObserver) new ResizeObserver(teamFit).observe(people);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(teamFit);
  })();

  var K = 1, OY = 0, heroIn = $('.hero-in');
  function fit() {
    K = mqM.matches ? Math.min(Math.max(innerWidth / 520, 0.62), 0.9) : Math.min(Math.max(innerHeight / 880, 0.72), 1.7) * Math.min(1, Math.max(innerWidth / 1380, 0.8));
    if (hasG) gsap.set(world, { scale: K }); else world.forEach(function (w) { w.style.transform = 'scale(' + K + ')'; });
    /* телефон: сцена стоит ниже текста и кнопок, на коротком экране уходит за край и выезжает при прокрутке */
    if (mqM.matches) {
      OY = Math.round(scene.offsetHeight * 0.62);
      scene.style.setProperty('--oy', OY + 'px');
    } else { OY = 0; scene.style.removeProperty('--oy'); }
  }
  fit(); addEventListener('resize', fit);

  if (hasG) {
    /* вход */
    var h1 = $('#h1');
    if (!reduce && mqM.matches) {
      /* телефон: заголовок и лид видны сразу (это LCP), въезжают только кнопки */
      gsap.from('.hero .kicker,.hero-btns,.hero-ig', { y: 18, opacity: 0, duration: 0.8, stagger: 0.07, delay: 0.15 });
      gsap.from(plane, { '--dim': 0, duration: 1.4, delay: 0.1, ease: 'power2.out' });
      gsap.from('.sc-you-in', { scaleX: 0, opacity: 0, transformOrigin: '0 50%', duration: 1.1, delay: 0.6, ease: 'power3.out' });
    } else if (!reduce) {
      var startH1 = function () {
        h1Split = splitWords(h1);
        gsap.from(h1Split.words, { top: '0.6em', opacity: 0, duration: 1, stagger: 0.07, delay: 0.1, onComplete: dropSplit });
        root.classList.add('h1-go');
      };
      if (d.fonts && d.fonts.ready) { var fired = false, go = function () { if (!fired) { fired = true; startH1(); } }; d.fonts.ready.then(go); setTimeout(go, 500); } else startH1();
      gsap.from('.hero .kicker,.hero-lead,.hero-btns,.hero-ig', { y: 24, opacity: 0, duration: 1, stagger: 0.07, delay: 0.55 });
      gsap.from(plane, { '--dim': 0, duration: 1.6, delay: 0.1, ease: 'power2.out' });
      gsap.from(world, { x: 180, duration: 2.2, delay: 0.1, ease: 'power3.out' });
      gsap.from('.sc-you-in', { scaleX: 0, opacity: 0, transformOrigin: '0 50%', duration: 1.1, delay: 1.0, ease: 'power3.out' });
      gsap.from('.sc-you-in b', { opacity: 0, x: -16, duration: 0.8, delay: 1.5 });
    }

    /* выемка строки по прокрутке */
    if (!reduce) {
      var slotBox = $('#scSlot i'), slotNum = $('#scSlot span');
      /* телефон: сцена сверху, текст снизу; выемка играет сама, без пина прокрутки */
      var tl = mqM.matches ? gsap.timeline({ defaults: { ease: 'none' }, delay: 1.1, paused: false }) : gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: hero, start: 'top top', end: function () { return '+=' + Math.round(innerHeight * (mqM.matches ? 0.95 : 1.35)); },
          pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
          onToggle: function (s) { heroOn = s.isActive || s.progress < 1; }
        }
      });
      tl.to(you, { '--lift': 1, duration: 0.22, ease: 'power2.out' }, 0)
        .to(slotBox, { opacity: 1, duration: 0.14 }, 0.04)
        .to(you, { '--s': 1, duration: 0.34, ease: 'power2.inOut' }, 0.12)
        .to(you, { '--u': 1, '--t': 1, duration: 0.44, ease: 'power2.inOut' }, 0.38)
        .to('#scAfter', { y: -RH, duration: 0.26, ease: 'power2.inOut' }, 0.5)
        .to(slotBox, { opacity: 0, scaleY: 0, duration: 0.2 }, 0.5)
        .to(slotNum, { opacity: 0, duration: 0.1 }, 0.5)
        .to(plane, { '--dim': 0.55, duration: 0.3 }, 0.62)
        .to('.sc-you-bars', { opacity: 0, duration: 0.06 }, 0.8)
        .to('.sc-you-in em', { clipPath: 'inset(0 0% 0 0)', duration: 0.12, ease: 'power2.out' }, 0.84)
        .to('.hero-scroll', { opacity: 0, duration: 0.1 }, 0.1)
        .to({}, { duration: 0.04 }, 0.96);
      if (mqM.matches) tl.timeScale(0.36);
    } else {
      gsap.set('.sc-you-in em', { clipPath: 'inset(0 0% 0 0)' });
      gsap.set('.sc-you-bars', { opacity: 0 });
    }

    /* живое покачивание и параллакс от курсора */
    if (!reduce) {
      var mx = 0, my = 0, cx = 0, cy = 0, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
      if (fine) hero.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
      var front = $('#scFront'), dustEl = $('#scDust');
      gsap.ticker.add(function (t) {
        if (!heroOn || window.scrollY > innerHeight * 2.6) return;
        cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05;
        var fy = Math.sin(t * 0.32) * 1.1, fx = Math.cos(t * 0.24) * 0.6;
        gsap.set(world, { rotationY: fy + cx * 5, rotationX: fx - cy * 3.5 });
        if (fine) {
          front.style.transform = 'translate3d(' + (-cx * 46) + 'px,' + (-cy * 30) + 'px,0)';
          dustEl.style.transform = 'translate3d(' + (-cx * 18) + 'px,' + (-cy * 12) + 'px,0)';
        }
      });
    }

    /* параллакс кадров */
    if (!reduce) {
      $$('[data-par]').forEach(function (img) {
        gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }
    addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- команда: фото и имя подсвечивают друг друга ---------- */
  (function () {
    var team = $('#komanda'); if (!team) return;
    var items = $$('[data-p]', team), cur = null;
    function pick(n) {
      cur = n;
      team.classList.toggle('pick', !!n);
      items.forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-p') === n); });
    }
    items.forEach(function (el) {
      var n = el.getAttribute('data-p');
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(n); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') pick(null); });
      el.addEventListener('focus', function () { pick(n); });
      el.addEventListener('blur', function () { setTimeout(function () { if (!team.contains(d.activeElement)) pick(null); }, 0); });
      el.addEventListener('click', function (e) { if (e.pointerType !== 'mouse') pick(n); });
    });
    d.addEventListener('pointerdown', function (e) { if (cur && !e.target.closest('#komanda [data-p]')) pick(null); });
  })();

  /* ---------- благодарственные письма: лента и просмотр ---------- */
  (function () {
    var tk = $('#ltTrack'); if (!tk) return;
    var prev = $('#ltPrev'), next = $('#ltNext'), nav = $('.lt-nav'), cards = $$('.lt', tk);
    function step() { var li = $('li', tk); return li ? li.getBoundingClientRect().width + (parseFloat(getComputedStyle(tk).columnGap) || 16) : 260; }
    function upd() {
      var max = tk.scrollWidth - tk.clientWidth;
      nav.hidden = max < 4;
      prev.disabled = tk.scrollLeft < 4;
      next.disabled = tk.scrollLeft > max - 4;
    }
    prev.addEventListener('click', function () { tk.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { tk.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    tk.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd); addEventListener('load', upd); upd();
    tk.addEventListener('keydown', function (e) {
      if (e.target !== tk) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });

    var dlg = $('#lbx'), img = $('#lbxImg'), cap = $('#lbxCap'), at = 0;
    if (!dlg || !dlg.showModal) {
      cards.forEach(function (c) { c.addEventListener('click', function () { window.open(c.getAttribute('data-full'), '_blank'); }); });
      return;
    }
    function show(i) {
      at = (i + cards.length) % cards.length;
      var c = cards[at], t = $('img', c);
      img.src = c.getAttribute('data-full'); img.alt = t.alt;
      cap.textContent = $('b', c).textContent;
    }
    function close() { dlg.close(); }
    dlg.addEventListener('close', function () {
      body.classList.toggle('lbx-open', false); if (lenis) lenis.start();
      var c = cards[at]; if (c) c.focus({ preventScroll: true });
    });
    cards.forEach(function (c, i) {
      c.addEventListener('click', function () {
        show(i); dlg.showModal(); body.classList.add('lbx-open'); if (lenis) lenis.stop();
      });
    });
    $('#lbxP').addEventListener('click', function () { show(at - 1); });
    $('#lbxN').addEventListener('click', function () { show(at + 1); });
    $('#lbxX').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lbx-f')) close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(at + 1);
      if (e.key === 'ArrowLeft') show(at - 1);
    });
  })();

  /* ---------- вопросы ---------- */
  $$('#faq .qa').forEach(function (qa) {
    var b = $('button', qa);
    b.addEventListener('click', function () {
      var open = !qa.classList.contains('open');
      $$('#faq .qa.open').forEach(function (o) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      qa.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
      if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 520);
    });
  });

  /* ---------- заявка ---------- */
  var form = $('#form'), comp = $('#fCompany'), echo = $('#echoName');
  comp.addEventListener('input', function () {
    var v = comp.value.trim();
    echoTyped = !!v;
    if (v) echo.textContent = v; else echo.innerHTML = tr('scene.you');
  });
  form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('err'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = form.elements.name, p = form.elements.phone, ok = true;
    if (!n.value.trim()) { n.classList.add('err'); ok = false; }
    if (p.value.replace(/\D/g, '').length < 10) { p.classList.add('err'); ok = false; }
    if (!ok) { (form.querySelector('.err') || n).focus(); return; }
    var sit = (form.querySelector('input[name=situation]:checked') || {}).value;
    var plain = function (k) { var t = d.createElement('i'); t.innerHTML = tr(k); return t.textContent; };
    var msg = tr('wa.form').replace('{name}', n.value.trim()).replace('{phone}', p.value.trim())
      .replace('{company}', comp.value.trim() || '-').replace('{situation}', sit ? plain(sit) : '-');
    window.open(WA + encodeURIComponent(msg), '_blank');
    $('#formOk').hidden = false;
  });
})();
