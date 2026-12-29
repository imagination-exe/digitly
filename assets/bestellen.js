/* Bestellablauf. Preise hier nur zur Anzeige, verbindlich rechnet der Server (api/checkout.mjs). */
(function () {
  var K = JSON.parse(document.getElementById('katalog').textContent), form = document.getElementById('bestellung');
  var $ = function (id) { return document.getElementById(id); }, steps = form.querySelectorAll('.o-step'), fort = form.querySelectorAll('.o-fort li');
  var i = 0, KEY = 'digitly-bestellung', FELDER = ['website', 'betrieb', 'branche', 'name', 'telefon', 'email', 'angebot', 'domain', 'vorbild', 'stil'];
  var chf = function (n) { return 'CHF ' + String(n).replace(/\B(?=(\d{3})+$)/g, "'"); };
  var find = function (l, id) { return l.find(function (x) { return x.id === id; }); };

  function daten() {
    var f = new FormData(form), a = {};
    FELDER.forEach(function (k) { a[k] = String(f.get(k) || '').trim(); });
    if (a.website) a.domain = '';
    return { paket: f.get('paket'), extras: f.getAll('extra'), abo: f.get('abo'), angaben: a, agb: f.get('agb') === 'on' };
  }
  function rechne(d) {
    var p = [find(K.pakete, d.paket)].concat(d.extras.map(function (e) { return find(K.extras, e); }));
    var t = p.reduce(function (s, x) { return s + x.preis; }, 0);
    return { posten: p, total: t, heute: Math.round(t * K.anzahlung), abo: find(K.abos, d.abo) };
  }
  function zeige() {
    var d = daten(), r = rechne(d), ul = $('posten');
    ul.textContent = '';
    r.posten.forEach(function (p) { var li = document.createElement('li'); [p.name, chf(p.preis)].forEach(function (t) { var s = document.createElement('span'); s.textContent = t; li.append(s); }); ul.append(li); });
    $('total').textContent = chf(r.total); $('heute').textContent = chf(r.heute);
    $('rest').textContent = 'Rest von ' + chf(r.total - r.heute) + ' erst bei Fertigstellung.';
    $('abotext').textContent = !r.abo ? '' : r.abo.preis ? 'Abo «' + r.abo.name + '»: ' + chf(r.abo.preis) + ' pro Monat, ab dem Tag, an dem Ihre Website online ist.' : 'Ohne Abo.';
    if (i === 3) $('weiter').textContent = K.online ? chf(r.heute) + ' bezahlen' : 'Bestellung abschicken';
    var hat = !!d.angaben.website; $('domainfeld').hidden = hat;
    $('fotohinweis').textContent = hat ? 'Texte und Bilder übernehme ich von ' + d.angaben.website + '. Neue Fotos können Sie nach der Bestellung schicken.' : 'Fotos schicken Sie nach der Bestellung per WhatsApp oder E-Mail.';
    d.agb = false; sessionStorage.setItem(KEY, JSON.stringify(d));
  }
  function kontrolle() {
    var a = daten().angaben, dl = document.createElement('dl');
    [['Jetzige Website', a.website || 'Keine'], ['Betrieb', a.betrieb], ['Branche, Ort', a.branche], ['Name', a.name], ['Telefon', a.telefon], ['E-Mail', a.email], ['Angebot', a.angebot], ['Gewünschte Adresse', a.website ? '' : a.domain], ['Vorbild', a.vorbild], ['Aussehen', a.stil === 'Cem entscheidet' ? 'Entscheiden Sie für mich' : a.stil]].forEach(function (z) {
      if (!z[1]) return; var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = z[0]; dd.textContent = z[1]; dl.append(dt, dd);
    });
    $('kontrolle').replaceChildren(dl);
  }
  function nachricht() {
    var d = daten(), r = rechne(d), a = d.angaben, z = ['Hallo Cem, ich bestelle eine Website:', '', r.posten.map(function (p) { return p.name + ' ' + chf(p.preis); }).join(' + '),
      'Total ' + chf(r.total) + ', Anzahlung ' + chf(r.heute), r.abo.preis ? 'Abo ' + r.abo.name + ' ' + chf(r.abo.preis) + '/Mt.' : 'Ohne Abo (eigenes Hosting)', ''];
    [['Jetzige Website', a.website || 'keine'], ['Betrieb', a.betrieb], ['Branche, Ort', a.branche], ['Name', a.name], ['Telefon', a.telefon], ['E-Mail', a.email], ['Angebot', a.angebot], ['Gewünschte Adresse', a.domain], ['Gefällt mir', a.vorbild], ['Aussehen', a.stil]].forEach(function (x) { if (x[1]) z.push(x[0] + ': ' + x[1]); });
    z.push('', 'AGB und Datenschutz akzeptiert.');
    return z.join('\n');
  }
  function fehler(t) { $('fehler').textContent = t || ''; $('fehler').hidden = !t; }
  function geh(n, fokus) {
    i = n; fehler();
    steps.forEach(function (s, j) { s.hidden = j !== i; });
    fort.forEach(function (l, j) { l.classList.toggle('an', j <= i); if (j === i) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    $('zurueck').hidden = i === 0; $('weiter').textContent = 'Weiter';
    if (i === 3) kontrolle();
    zeige();
    if (fokus) { window.scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + window.scrollY - 90), behavior: 'instant' }); steps[i].querySelector('legend').focus({ preventScroll: true }); }
  }
  function gueltig() {
    var erst = null;
    steps[i].querySelectorAll('[required]').forEach(function (e) {
      var ok = e.type === 'checkbox' ? e.checked : e.value.trim() && e.checkValidity();
      e.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !erst) erst = e;
    });
    if (!erst && i === 1 && !daten().abo) { fehler('Bitte wählen Sie, ob Sie ein Abo möchten.'); form.querySelector('[name=abo]').focus(); return false; }
    if (!erst) return true;
    fehler(erst.name === 'agb' ? 'Bitte bestätigen Sie die AGB und die Datenschutzerklärung.' : erst.name === 'email' && erst.value ? 'Bitte prüfen Sie Ihre E-Mail-Adresse.' : 'Bitte füllen Sie die markierten Felder aus.');
    erst.focus(); return false;
  }

  /* Startwerte: Link-Parameter, sonst letzte Eingaben aus dieser Sitzung */
  var alt = {}; try { alt = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { alt = {}; }
  var q = new URLSearchParams(location.search), wunsch = q.get('paket');
  var setze = function (name, id, liste, std) { form.querySelector('input[name="' + name + '"][value="' + (find(liste, id) ? id : std) + '"]').checked = true; };
  setze('paket', wunsch || alt.paket, K.pakete, 'onepager'); if (find(K.abos, alt.abo)) setze('abo', alt.abo, K.abos);
  (alt.extras || []).forEach(function (e) { if (find(K.extras, e)) form.querySelector('input[name="extra"][value="' + e + '"]').checked = true; });
  FELDER.forEach(function (k) { var v = alt.angaben && alt.angaben[k]; if (!v) return; if (k === 'stil') form.querySelectorAll('[name=stil]').forEach(function (s) { s.checked = s.value === v; }); else form.elements[k].value = v; });

  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); fehler(); zeige(); });
  $('zurueck').addEventListener('click', function () { geh(i - 1, true); });
  form.addEventListener('submit', async function (e) {
    e.preventDefault(); if (!gueltig()) return;
    if (i < 3) return geh(i + 1, true);
    if (!K.online) { sessionStorage.setItem('digitly-nachricht', nachricht()); window.open('https://wa.me/41796785082?text=' + encodeURIComponent(nachricht()), '_blank', 'noopener'); location.href = '/danke'; return; }
    var b = $('weiter'); b.disabled = true; b.textContent = 'Einen Moment …';
    try {
      var r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten()) });
      var j = await r.json(); if (!r.ok || !j.url) throw new Error(j.fehler || '');
      location.href = j.url;
    } catch (x) { b.disabled = false; zeige(); fehler(x.message && !/fetch|JSON|token/i.test(x.message) ? x.message : 'Die Bezahlseite ist gerade nicht erreichbar. Bitte versuchen Sie es noch einmal oder schreiben Sie mir per WhatsApp: +41 79 678 50 82.'); }
  });
  window.addEventListener('pageshow', function () { $('weiter').disabled = false; });
  var abbruch = q.has('abbruch') && alt.angaben && alt.angaben.email;
  geh(abbruch ? 3 : 0, false);
  if (abbruch) fehler('Die Zahlung wurde abgebrochen. Ihre Angaben sind noch da.');
})();
