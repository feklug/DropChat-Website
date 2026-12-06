// /app: „zur App“ öffnet mit Einladungscode (?c=) den Chat in der App. Ist die App nicht da (die Seite bleibt
// sichtbar), geht es nach kurzer Zeit in den passenden Store; ohne Code direkt in den Store.
(function () {
  var params = new URLSearchParams(location.search);
  var code = params.get('c');
  var store = storeZiel();
  var knopf = document.getElementById('oeffnen');
  var name = params.get('username');
  if (name) document.title = 'Mit ' + name + ' verbinden – DropChat';
  if (!code) {
    if (store) knopf.href = store;
    else knopf.hidden = true;
    return;
  }
  knopf.href = 'dropchat://freund?c=' + encodeURIComponent(code);
  knopf.addEventListener('click', function () {
    if (!store) return;
    var weg = false;
    document.addEventListener('visibilitychange', function () { if (document.hidden) weg = true; }, { once: true });
    setTimeout(function () { if (!weg && !document.hidden) location.href = store; }, 1500);
  });
})();
