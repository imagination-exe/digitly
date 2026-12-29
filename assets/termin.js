/* Terminbuchung im Stil der Bestellung. Zeiten und Buchung laufen über das Google-Skript (digitly-neu/termin-skript). */
(function () {
  var form = document.getElementById('bestellung'), API = form.dataset.api;
  var $ = function (id) { return document.getElementById(id); }, steps = form.querySelectorAll('.o-step'), fort = form.querySelectorAll('.o-fort li');
  var TAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var i = 0, tage = {}, wochen = [], w = 0, tag = '', zeit = '';
  var datum = function (s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); };
  var text = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var lang = function (s) { var d = datum(s); return LANG[d.getDay()] + ', ' + d.getDate() + '. ' + MON[d.getMonth()]; };
  var plus = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); };
  var wert = function (n) { return String(new FormData(form).get(n) || '').trim(); };
  function el(t, k, s) { var e = document.createElement(t); if (k) e.className = k; if (s) e.textContent = s; return e; }
  function fehler(t) { $('fehler').textContent = t || ''; $('fehler').hidden = !t; }

  function holen(opt) {
    var ab = new AbortController(), uhr = setTimeout(function () { ab.abort(); }, 25000);
    return fetch(API, Object.assign({ credentials: 'omit', signal: ab.signal }, opt)).then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).finally(function () { clearTimeout(uhr); });
  }
  function laden() {
    $('laedt').hidden = false; $('wahl').hidden = true; $('ausfall').hidden = true; $('weiter').hidden = true;
    return holen().then(function (j) {
      if (!j.tage) throw new Error();
      tage = j.tage; wochen = [];
      Object.keys(tage).sort().forEach(function (t) { var d = datum(t), mo = text(plus(d, -((d.getDay() + 6) % 7))); if (wochen.indexOf(mo) < 0) wochen.push(mo); });
      if (!wochen.length) throw new Error();
      w = 0; tag = Object.keys(tage).sort()[0]; zeit = '';
      $('laedt').hidden = true; $('wahl').hidden = false; $('weiter').hidden = false; woche(); summe();
    }).catch(function () { $('laedt').hidden = true; $('ausfall').hidden = false; });
  }
  function woche() {
    var mo = datum(wochen[w]), sa = plus(mo, 5), box = $('tage');
    $('wochentext').textContent = mo.getDate() + '.' + (mo.getMonth() === sa.getMonth() ? '' : ' ' + MON[mo.getMonth()]) + ' bis ' + sa.getDate() + '. ' + MON[sa.getMonth()] + ' ' + sa.getFullYear();
    $('frueher').disabled = w === 0; $('spaeter').disabled = w === wochen.length - 1;
    box.textContent = '';
    for (var n = 0; n < 6; n++) (function (d) {
      var s = text(d), b = el('button', 't-tag'); b.type = 'button'; b.disabled = !tage[s];
      b.append(el('span', '', TAG[d.getDay()]), el('b', '', String(d.getDate())));
      b.setAttribute('aria-label', lang(s) + (tage[s] ? '' : ', keine freie Zeit')); b.setAttribute('aria-pressed', String(s === tag));
      b.addEventListener('click', function () { tag = s; zeit = ''; fehler(); woche(); summe(); $('tage').children[(d.getDay() + 6) % 7].focus(); });
      box.append(b);
    })(plus(mo, n));
    zeiten();
  }
  function zeiten() {
    var box = $('zeiten'); box.textContent = '';
    $('tagtitel').textContent = 'Freie Zeiten am ' + lang(tag);
    var alle = tage[tag] || [], gruppen = [['Vormittag', alle.filter(function (z) { return z < '12:00'; })], ['Mittag', alle.filter(function (z) { return z >= '12:00' && z < '14:00'; })], ['Abend', alle.filter(function (z) { return z >= '14:00'; })]];
    gruppen.forEach(function (g) {
      if (!g[1].length) return;
      var r = el('div', 't-reihe'); box.append(el('p', 't-gruppe', g[0]), r);
      g[1].forEach(function (z) {
        var l = el('label', 't-zeit'), n = el('input'); n.type = 'radio'; n.name = 'zeit'; n.value = z; n.checked = z === zeit;
        n.addEventListener('change', function () { zeit = z; fehler(); summe(); }); l.append(n, el('span', '', z)); r.append(l);
      });
    });
  }
  function summe() {
    $('s-tag').textContent = tag && zeit ? lang(tag) : 'Noch nicht gewählt'; $('s-zeit').textContent = zeit ? zeit + ' Uhr' : '–'; $('s-art').textContent = wert('art');
  }
  function geh(n, fokus) {
    i = n; fehler();
    steps.forEach(function (s, j) { s.hidden = j !== i; });
    fort.forEach(function (l, j) { l.classList.toggle('an', j <= i); if (j === i) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    $('zurueck').hidden = i !== 1; $('nav').hidden = i === 2; $('weiter').textContent = i === 1 ? 'Termin buchen' : 'Weiter';
    summe();
    if (fokus) { window.scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + window.scrollY - 90), behavior: 'instant' }); steps[i].querySelector('legend').focus({ preventScroll: true }); }
  }
  function gueltig() {
    var erst = null;
    if (i === 0) { if (zeit) return true; fehler('Bitte wählen Sie eine Zeit.'); return false; }
    steps[1].querySelectorAll('[required]').forEach(function (e) { var ok = e.value.trim() && e.checkValidity(); e.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !erst) erst = e; });
    if (!erst) return true;
    fehler(erst.name === 'email' && erst.value ? 'Bitte prüfen Sie Ihre E-Mail-Adresse.' : 'Bitte füllen Sie die markierten Felder aus.'); erst.focus(); return false;
  }
  function fertig(j) {
    var video = wert('art') === 'Video';
    $('f-wann').textContent = lang(tag) + ', ' + zeit + ' Uhr';
    $('f-wie').textContent = video ? 'Wir sprechen per Video. Der Link steht auch in der E-Mail.' : 'Ich rufe Sie an: ' + wert('telefon');
    $('f-mail').textContent = wert('email');
    if (video && /^https:\/\/meet\.google\.com\//.test(j.meet)) { $('f-meet').href = j.meet; $('f-meet').hidden = false; }
    geh(2, true);
  }

  $('frueher').addEventListener('click', function () { if (w > 0) { w--; springe(); } });
  $('spaeter').addEventListener('click', function () { if (w < wochen.length - 1) { w++; springe(); } });
  function springe() { var mo = datum(wochen[w]); for (var n = 0; n < 6; n++) { var s = text(plus(mo, n)); if (tage[s]) { tag = s; break; } } zeit = ''; fehler(); woche(); summe(); }
  $('nochmal').addEventListener('click', laden);
  $('zurueck').addEventListener('click', function () { geh(0, true); });
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); fehler(); summe(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (i === 2 || $('weiter').disabled || !gueltig()) return;
    if (i === 0) return geh(1, true);
    var b = $('weiter'), d = { tag: tag, zeit: zeit }; ['name', 'email', 'telefon', 'website', 'art', 'firma2'].forEach(function (k) { d[k] = wert(k); });
    b.disabled = true; $('zurueck').disabled = true; b.textContent = 'Einen Moment …';
    holen({ method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(function (j) {
      if (j.ok) return fertig(j);
      if (j.belegt) { geh(0, true); return laden().then(function () { fehler(j.fehler); }); }
      fehler(j.fehler);
    }).catch(function () { fehler('Ich habe keine Antwort vom Kalender erhalten. Prüfen Sie bitte zuerst, ob Sie schon eine Bestätigung per E-Mail haben. Sonst rufen Sie mich an: +41 79 678 50 82.'); })
      .finally(function () { b.disabled = false; $('zurueck').disabled = false; if (i === 1) b.textContent = 'Termin buchen'; });
  });
  geh(0, false); laden();
})();
