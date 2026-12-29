/* DIGITLY – Beispiel-Designs, Website-Check, Menü (alles ohne Speicherung, Versand via WhatsApp) */
(function () {
  var WA = '41796785082';
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function chf(n) { return n.toLocaleString('de-CH').replace(/’|,/g, "'"); }
  function open(url) { window.open(url, '_blank', 'noopener'); }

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
