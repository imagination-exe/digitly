/* Zeigt die Bestellung nochmals an, falls WhatsApp nicht aufgegangen ist */
(function () {
  var t = sessionStorage.getItem('digitly-nachricht'); if (!t) return;
  document.getElementById('n-wa').href = 'https://wa.me/41796785082?text=' + encodeURIComponent(t);
  document.getElementById('n-mail').href = 'mailto:info@digitly.ch?subject=' + encodeURIComponent('Bestellung Website') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
  document.getElementById('nochmal').hidden = false;
})();
