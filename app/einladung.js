// Persönlicher QR-Link: „DropChat öffnen“ öffnet den Chat in der App; darunter bleibt „DropChat laden“ für alle ohne App.
(function () {
  var params = new URLSearchParams(location.search);
  var code = params.get('c');
  if (!code) return;
  var knopf = document.getElementById('oeffnen');
  knopf.href = 'dropchat://freund?c=' + encodeURIComponent(code);
  knopf.hidden = false;
  var name = params.get('username');
  if (name) document.title = 'Mit ' + name + ' verbinden – DropChat';
})();
