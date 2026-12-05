// Store-Links der App. Hier eintragen, sobald die App im Store ist – dann gilt es für die Startseite
// und für /app (den Link, den die Einladungen aus der App verschicken).
//   iOS:     'https://apps.apple.com/app/id<apple-id>'
//   Android: 'https://play.google.com/store/apps/details?id=com.feklug.dropchat'
// Fehlt der Link für ein Gerät, gibt es dort keinen Store-Link (der Link „DropChat laden“ bleibt versteckt).
var STORE = { ios: 'https://apps.apple.com/app/id6799634479', android: 'https://play.google.com/store/apps/details?id=com.feklug.dropchat' };

// Passender Store für dieses Gerät; am Computer der erste vorhandene.
function storeZiel() {
  var ua = navigator.userAgent;
  var istIos = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (istIos) return STORE.ios;
  if (/Android/.test(ua)) return STORE.android;
  return STORE.ios || STORE.android;
}

// Nur auf /app ohne Einladung: auf dem iPhone bzw. Android direkt in den passenden Store springen.
function storeWeiterleiten() {
  var ua = navigator.userAgent;
  if (!/iPhone|iPad|iPod|Android/.test(ua) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
  var ziel = storeZiel();
  if (ziel) location.replace(ziel);
}

// Link „DropChat laden“ zeigen. Mit ganzeFlaeche führt auch ein Tipp irgendwo auf die Fläche (Startseite) in den Store.
function storeZeigen(ganzeFlaeche) {
  var ziel = storeZiel();
  var link = document.getElementById('laden');
  if (!ziel || !link) return;
  link.href = ziel;
  link.hidden = false;
  if (!ganzeFlaeche) return;
  var flaeche = document.querySelector('.mitte');
  flaeche.classList.add('zum-store');
  flaeche.addEventListener('click', function (e) {
    if (e.target.closest('a')) return;
    location.href = ziel;
  });
}
