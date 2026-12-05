/* DIGITLY – Preisrechner, Anfrageformular, Website-Check (alles ohne Speicherung, Versand via WhatsApp) */
(function () {
  var WA = '41796785082';
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function chf(n) { return n.toLocaleString('de-CH').replace(/’|,/g, "'"); }
  function open(url) { window.open(url, '_blank', 'noopener'); }

  /* Hero: schneller Wechsel durch Beispiel-Designs */
  var slider = document.querySelector('.demo-slider');
  if (slider) {
    var imgs = slider.querySelectorAll('.demo-stage img'), lab = slider.querySelector('.demo-label'),
        flash = slider.querySelector('.demo-flash'), idx = 0, paused = false,
        still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var load = function () { imgs.forEach(function (im) { if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }); };
    if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
    slider.addEventListener('mouseenter', function () { paused = true; });
    slider.addEventListener('mouseleave', function () { paused = false; });
    if (!still) setInterval(function () {
      if (paused || document.hidden) return;
      var next = (idx + 1) % imgs.length;
      if (!imgs[next].complete || !imgs[next].naturalWidth) return;
      imgs[idx].classList.remove('on'); imgs[next].classList.add('on'); idx = next;
      lab.textContent = 'Beispiel · ' + imgs[next].dataset.label;
      flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    }, 900);
  }

  /* Preisrechner */
  var calc = document.getElementById('calc');
  if (calc) {
    var P = { start: 690, business: 1490, pro: 2490 }, M = { basis: 25, plus: 69 };
    var N = { start: 'Start', business: 'Business', pro: 'Pro' };
    var update = function () {
      var f = new FormData(calc);
      var pkg = f.get('extra') === 'ja' ? 'pro' : f.get('umfang');
      var mon = f.get('pflege');
      var year = P[pkg] + 12 * M[mon];
      calc.querySelector('.calc-pkg').textContent = N[pkg] + ' + Betreuung ' + (mon === 'plus' ? 'Plus' : 'Basis');
      calc.querySelector('.calc-price').innerHTML = '<b>CHF ' + chf(P[pkg]) + '</b> einmalig + <b>CHF ' + M[mon] + '</b> / Monat';
      calc.querySelector('.calc-year').textContent = 'Im ersten Jahr total CHF ' + chf(year);
      calc.querySelector('.calc-cta').href = wa('Hallo Cem, laut Preisrechner passt für mich das Paket ' + N[pkg] + ' (CHF ' + chf(P[pkg]) + ') mit Betreuung ' + (mon === 'plus' ? 'Plus' : 'Basis') + '. Können wir kurz sprechen?');
    };
    calc.addEventListener('change', update);
    update();
  }

  /* Anfrageformular in zwei Schritten */
  var form = document.getElementById('anfrage');
  if (form) {
    var steps = form.querySelectorAll('.fstep');
    var show = function (i) { steps.forEach(function (s, j) { s.hidden = j !== i; }); };
    form.querySelector('.next').addEventListener('click', function () { show(1); form.querySelector('#f-name').focus(); });
    form.querySelector('.back').addEventListener('click', function () { show(0); });
    document.querySelectorAll('[data-paket]').forEach(function (a) {
      a.addEventListener('click', function () {
        var m = form.querySelector('#f-msg');
        if (m && !m.value) m.value = 'Ich interessiere mich für das Paket ' + a.getAttribute('data-paket') + '.';
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form), err = form.querySelector('.form-error');
      if (!String(f.get('name') || '').trim()) { err.hidden = false; form.querySelector('#f-name').focus(); return; }
      err.hidden = true;
      var t = 'Hallo Cem, ich heisse ' + f.get('name').trim();
      if (f.get('firma')) t += ' (' + f.get('firma').trim() + ')';
      t += '. Thema: ' + f.get('thema') + '.';
      if (f.get('tel')) t += ' Telefon: ' + f.get('tel').trim() + '.';
      if (f.get('msg')) t += ' ' + f.get('msg').trim();
      open(wa(t));
    });
  }

  /* Gratis Website-Check */
  var chk = document.getElementById('checkform');
  if (chk) {
    chk.addEventListener('submit', function (e) {
      e.preventDefault();
      var url = chk.querySelector('#c-url').value.trim(), name = chk.querySelector('#c-name').value.trim();
      var err = chk.querySelector('.form-error');
      if (!url) { err.hidden = false; chk.querySelector('#c-url').focus(); return; }
      err.hidden = true;
      open(wa('Hallo Cem, ich hätte gerne den kostenlosen Website-Check für ' + url + (name ? '. Mein Name: ' + name : '') + '.'));
    });
  }
  /* ===== UX 28.11.: Menü, Header, Scrollspy, WhatsApp-Knopf, Einblenden ===== */
  var root = document.documentElement;
  root.classList.add('js');
  var top = document.querySelector('.top'), nav = document.getElementById('nav'), burger = document.querySelector('.burger');

  /* Handy-Menü */
  if (nav && burger) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Menü schliessen' : 'Menü öffnen');
    };
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !e.target.closest('.top')) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* Header-Schatten + WhatsApp-Knopf erst nach dem Scrollen */
  var waBtn = document.querySelector('.wa');
  var onScroll = function () {
    var y = window.scrollY;
    if (top) top.classList.toggle('scrolled', y > 10);
    if (waBtn) waBtn.classList.toggle('show', y > 500);
    if (y < 200) document.querySelectorAll('.nav [data-spy].active').forEach(function (l) { l.classList.remove('active'); l.removeAttribute('aria-current'); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    /* Aktiver Menüpunkt (nur Startseite) */
    var links = document.querySelectorAll('.nav [data-spy]');
    var secs = [];
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('data-spy')); if (s) secs.push(s); });
    if (secs.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            var on = a.getAttribute('data-spy') === en.target.id;
            a.classList.toggle('active', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(function (s) { spy.observe(s); });
    }

    /* Sanftes Einblenden – nur für Elemente, die beim Laden noch nicht sichtbar sind */
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var sel = '.head,.incl>div,.plan,.abo>*,.ref-card,.step,.branch,.me-photo,.me-copy,.faq details,.check-grid>*,.contact-grid>*,.promise-row>div,.compare-sec .table-wrap,.calc-grid>*,.two-col>*,.mini,.cta-box';
      var vh = window.innerHeight;
      var items = Array.prototype.filter.call(document.querySelectorAll(sel), function (el) { return el.getBoundingClientRect().top > vh; });
      var rv = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      items.forEach(function (el) {
        var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
        el.style.transitionDelay = Math.min(sib, 4) * 70 + 'ms';
        el.classList.add('rv');
        rv.observe(el);
      });
    }
  }

  /* Handy: Schnellkontakt-Leiste ausblenden, solange ein Formularfeld aktiv ist */
  document.addEventListener('focusin', function (e) { if (e.target.matches('input,textarea')) root.classList.add('typing'); });
  document.addEventListener('focusout', function (e) { if (e.target.matches('input,textarea')) root.classList.remove('typing'); });
})();
