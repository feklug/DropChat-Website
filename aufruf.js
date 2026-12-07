// Zählt einen Seitenaufruf in Supabase (website_aufruf). Gesendet wird nur der Seitenname (z. B. "/agb"),
// ohne Query-Parameter, Cookies oder sonstige Daten. Lokal und in automatisierten Browsern wird nicht gezählt.
(function () {
  var host = location.hostname;
  if (navigator.webdriver || !host || host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return;
  // Pfad relativ zum Ordner dieses Skripts, damit es auch in einem Unterordner gehostet funktioniert.
  var basis = new URL('.', document.currentScript.src).pathname;
  var pfad = location.pathname.indexOf(basis) === 0 ? location.pathname.slice(basis.length) : location.pathname;
  pfad = '/' + pfad.replace(/^\/+/, '').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '');
  try {
    fetch('https://egrepwynlnfkkrlnessa.supabase.co/rest/v1/rpc/website_aufruf', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: 'sb_publishable_ttqHXw6nFH3jbKG-bLqEdw_YituSk_J' },
      body: JSON.stringify({ p_pfad: pfad }),
    }).catch(function () {});
  } catch (e) {}
})();
