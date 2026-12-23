// Momente auf der Website wie im Profil der App (src/ui/MomentKarte.tsx „klein“, MomentProfil.tsx, ProfilKarte.ios.tsx).
// Braucht kategorie-pixel.js.
//   momentKarte(m, heute)                → kleine Karte „Papier“ (zwei nebeneinander): bis zu drei Fotos 3:4 zum Wischen mit
//                                          Punkten (ohne Foto der Pin), Symbol halb über der Fotokante, Händler (sonst Ort) und
//                                          verdeckter Betrag, darunter Kategorie und Datum in der Stempelschrift
//   momentOrte(momente)                  → ein Ort je Koordinate (auf vier Stellen): { m: der neueste dort, ids: [Index, …] }
//   momentLandkarte(flaeche, orte, opt)  → Karte mit einem Pin je Ort (Apple Karten, bis dahin bzw. sonst Papier), siehe unten
//   heuteInWien()                        → 'JJJJ-MM-TT'
// m: { ort, haendler, datum: 'JJJJ-MM-TT', stellen, text, fotos: [..], kategorie, haendler_icon, lat, lon } wie von der Edge
//    Function profil-link (ältere Antworten haben nur `foto`, das eine Foto).
(function () {
  var MONATE = ['jan', 'feb', 'mär', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'];
  // Wie kategorieName in der App (Pixel.tsx): ältere Namen so, wie die App sie heute zeigt.
  var NAMEN = { Subscriptions: 'Abos', 'Überweisung an Personen': 'Personen' };

  function el(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text) e.textContent = text;
    return e;
  }

  // Nur echte https-Links als Bild (signierte Links aus Supabase), höchstens drei.
  function fotosVon(m) {
    return (Array.isArray(m.fotos) ? m.fotos : [m.foto])
      .filter(function (url) { return typeof url === 'string' && url.indexOf('https://') === 0; })
      .slice(0, 3);
  }

  function bild(url, klasse, alt) {
    var img = document.createElement('img');
    if (klasse) img.className = klasse;
    img.alt = alt || '';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.draggable = false;
    img.src = url;
    return img;
  }

  window.heuteInWien = function () {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Vienna' });
  };

  // Wie momentDatum in der App (klein, ohne Wochentag): „18. dez“, aus einem anderen Jahr „18. dez 25“.
  function momentDatum(datum, heute) {
    var teile = String(datum || '').split('-').map(Number);
    if (teile.length !== 3 || !teile[1]) return '';
    var text = teile[2] + '. ' + MONATE[teile[1] - 1];
    return datum.slice(0, 4) === String(heute).slice(0, 4) ? text : text + ' ' + String(teile[0]).slice(2);
  }

  // Der Betrag verdeckt (Look-Studie 9.7): ein Punkt je Stelle vor dem Komma, unbekannt zwei.
  function verdeckterBetrag(stellen) {
    return '−' + '•'.repeat(Math.min(Math.max(Number(stellen) || 2, 1), 4)) + ',•• €';
  }

  // Pin wie MomentPin: das Foto klein und hochkant im Papierrahmen, ohne Foto Logo bzw. Kategorie; ab zwei Momenten am Ort
  // oben rechts die Anzahl („2x“). Kein Lila (Wunsch des Nutzers).
  window.momentPin = function (m, anzahl) {
    var pin = el('span', 'm-pin');
    var rahmen = el('span', 'm-pin-rahmen');
    var innen = el('span', 'm-pin-foto');
    var symbol = function () { window.dropchatSymbol(innen, m.kategorie, m.haendler_icon, 2); };
    var foto = fotosVon(m)[0];
    if (foto) {
      var img = bild(foto, 'm-pin-bild');
      img.onerror = symbol;
      innen.append(img);
    } else {
      symbol();
    }
    rahmen.append(innen);
    if (anzahl > 1) rahmen.append(el('span', 'm-anzahl', anzahl + 'x'));
    pin.append(rahmen, el('span', 'm-pin-spitze'));
    return pin;
  };

  window.momentKarte = function (m, heute) {
    var karte = el('article', 'm-karte');
    var bildteil = el('div', 'm-bildteil');
    var flaeche = el('div', 'm-bild');
    function ohneFoto() {
      flaeche.classList.add('ohne-foto');
      flaeche.replaceChildren(window.momentPin(m));
    }
    var links = fotosVon(m);
    if (links.length) {
      // Fotos nebeneinander zum Wischen; Punkte nur bei mehreren. Lädt eines nicht, fällt es weg.
      var reihe = el('div', 'm-fotos');
      var punkte = el('div', 'm-punkte');
      punkte.setAttribute('aria-hidden', 'true');
      var punkteZeigen = function () {
        var n = reihe.children.length;
        var an = n ? Math.min(n - 1, Math.round(reihe.scrollLeft / (reihe.clientWidth || 1))) : 0;
        punkte.replaceChildren.apply(punkte, n > 1 ? Array.from({ length: n }, function (_, i) { return el('span', i === an ? 'm-punkt an' : 'm-punkt'); }) : []);
      };
      links.forEach(function (url, i) {
        var alt = (m.text ? m.text : 'Foto vom Moment' + (m.ort ? ' in ' + m.ort : '')) + (links.length > 1 ? ' (' + (i + 1) + ' von ' + links.length + ')' : '');
        var foto = bild(url, '', alt);
        foto.loading = 'lazy';
        foto.onerror = function () {
          foto.remove();
          if (reihe.children.length) punkteZeigen();
          else ohneFoto();
        };
        reihe.append(foto);
      });
      reihe.addEventListener('scroll', punkteZeigen, { passive: true });
      flaeche.append(reihe, punkte);
      punkteZeigen();
    } else {
      ohneFoto();
    }
    var symbol = el('span', 'm-symbol');
    symbol.setAttribute('aria-hidden', 'true');
    window.dropchatSymbol(symbol, m.kategorie, m.haendler_icon, 1.5);
    bildteil.append(flaeche, symbol);

    var kopf = el('div', 'm-kopf');
    var betrag = el('span', 'm-betrag', verdeckterBetrag(m.stellen));
    betrag.setAttribute('aria-label', 'Betrag verborgen');
    kopf.append(el('h3', 'm-titel', m.haendler || m.ort || 'Moment'), betrag);
    var unten = el('div', 'm-unten');
    var name = m.kategorie ? NAMEN[m.kategorie] || m.kategorie : 'Sonstiges';
    unten.append(el('span', 'm-stempel', name), el('span', 'm-stempel m-datum', momentDatum(m.datum, heute)));
    var texte = el('div', 'm-texte');
    texte.append(kopf, unten);
    karte.append(bildteil, texte);
    return karte;
  };

  function hatOrt(m) {
    return typeof m.lat === 'number' && typeof m.lon === 'number' && isFinite(m.lat) && isFinite(m.lon);
  }

  // Wie nachOrten in der App: gleiche Koordinaten auf vier Stellen sind ein Ort, der erste (neueste) Moment steht für ihn.
  window.momentOrte = function (momente) {
    var orte = [];
    var nach = {};
    momente.forEach(function (m, i) {
      if (!hatOrt(m)) return;
      var schluessel = m.lat.toFixed(4) + ',' + m.lon.toFixed(4);
      if (nach[schluessel]) nach[schluessel].ids.push(i);
      else orte.push((nach[schluessel] = { m: m, ids: [i] }));
    });
    return orte;
  };

  // ── Karte ─────────────────────────────────────────────────────────────────────────────────────────
  // momentLandkarte(flaeche, orte, opt) zeigt sofort die Papier-Landkarte (ohne fremde Server) und lädt daneben Apple Karten
  // (MapKit JS). Sobald Apple das Token bestätigt, blendet die Apple-Karte darüber ein. Scheitert das (lokal gilt das Token nicht,
  // Apple nicht erreichbar, Werbeblocker), bleibt die Papier-Landkarte.
  //   opt.unten:     so viele Pixel unten liegen unter dem Panel (Apple-Logo und „Rechtliches“ rücken knapp darüber)
  //   opt.untenPins: so viele Pixel über dem Panel bleiben zusätzlich frei von Pins (das Profilbild)
  //   opt.onPin(ort): ein Pin wurde angetippt
  // Gibt { zeigen(m) } zurück: fliegt zum Ort eines Moments (nur Apple Karten, die Papier-Landkarte bleibt stehen).
  var WIEN = { lat: 48.2082, lon: 16.3738 };
  var NAH = 25000; // Meter, die mindestens in die Breite passen
  var UMLAND = 60000; // Meter in der Breite ohne Momente
  var AM_ORT = 3000; // Meter in der Breite beim Flug zu einem Moment: die Straßen rundherum

  function pinKnopf(ort, opt) {
    var knopf = el('button', 'm-pin-knopf');
    knopf.type = 'button';
    knopf.setAttribute('aria-label', (ort.ids.length > 1 ? ort.ids.length + ' Momente' : 'Moment') + (ort.m.ort ? ': ' + ort.m.ort : ''));
    knopf.append(window.momentPin(ort.m, ort.ids.length));
    knopf.onclick = function () { if (opt.onPin) opt.onPin(ort); };
    return knopf;
  }

  window.momentLandkarte = function (flaeche, orte, opt) {
    opt = opt || {};
    var papierAus = papierLandkarte(flaeche, orte, opt);
    var apple = null;
    mapkitBereit(function (ok) {
      if (!ok || !flaeche.isConnected) return;
      try {
        apple = appleKarte(flaeche, orte, opt, papierAus);
      } catch (fehler) {
        console.warn('Apple Karten nicht gezeigt', fehler);
      }
    });
    return {
      zeigen: function (m) { if (apple && hatOrt(m)) apple.zeigen(m); },
    };
  };

  // ── Apple Karten (MapKit JS) ──────────────────────────────────────────────────────────────────────
  // Wie in der App (ProfilKarte.ios.tsx): gedämpft (mutedStandard), ohne Geschäfte und Lokale, ohne Kompass und Knöpfe, nicht
  // drehbar, darüber der Papierton mit „multiply“ (Pins auch). Anders als in der App flach: MapKit JS kann (Stand 5.81) nicht kippen.
  // Das Token stammt aus dem Apple-Developer-Konto (Certificates, Identifiers & Profiles → Services → Maps → Tokens), Typ
  // „MapKit JS“, erstellt am 21.12.2026 ohne Ablaufdatum und nur gültig auf getdrop.chat. Es ist absichtlich öffentlich (jede Seite
  // mit Apple Karten zeigt ihr Token), andere Websites können es nicht nutzen. Ersetzen oder widerrufen: dort im Konto.
  var MAPKIT_SKRIPT = 'https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.core.js';
  var MAPKIT_TOKEN = 'eyJraWQiOiI3TlhOU1hUR1lQIiwidHlwIjoiSldUIiwiYWxnIjoiRVMyNTYifQ.eyJpc3MiOiJINVBQQjJCVTU1IiwiaWF0IjoxNzk3ODc0OTE3LCJvcmlnaW4iOiJnZXRkcm9wLmNoYXQiLCJzY29wZSI6Im1hcGtpdF9qcyJ9.GfA2vBXwwsvLQBz0Juy-Exxh-TSGap9jYj1gV1-7eLH-0N_2bmCVEXIMNF_MYHXnhuPoyME9VXZ2jgmL_cA64g';
  var MAPKIT_WARTEN = 10000; // so lange darf Apple brauchen, sonst bleibt die Papier-Landkarte
  var mapkitStand = null; // null, 'laedt', 'bereit' oder 'fehler'
  var mapkitWartende = [];

  // Lädt MapKit JS einmal und meldet, ob Apple das Token angenommen hat.
  function mapkitBereit(fertig) {
    if (mapkitStand === 'bereit' || mapkitStand === 'fehler') return fertig(mapkitStand === 'bereit');
    mapkitWartende.push(fertig);
    if (mapkitStand) return;
    mapkitStand = 'laedt';
    var uhr = setTimeout(function () { ende(false, 'Zeit abgelaufen'); }, MAPKIT_WARTEN);
    function ende(ok, grund) {
      if (mapkitStand !== 'laedt') return;
      clearTimeout(uhr);
      mapkitStand = ok ? 'bereit' : 'fehler';
      if (!ok) console.warn('Apple Karten nicht verfügbar (' + grund + '), es bleibt die Papier-Landkarte.');
      mapkitWartende.splice(0).forEach(function (f) { f(ok); });
    }
    window.__dropchatMapkit = function () {
      var mk = window.mapkit;
      if (!mk || !mk.Map || !mk.Annotation) return ende(false, 'nicht geladen');
      mk.addEventListener('configuration-change', function (e) {
        if (e.status === 'Initialized' || e.status === 'Refreshed') ende(true);
      });
      mk.addEventListener('error', function (e) { ende(false, e.status); });
      mk.init({ authorizationCallback: function (done) { done(MAPKIT_TOKEN); }, language: 'de' });
    };
    var skript = document.createElement('script');
    skript.src = MAPKIT_SKRIPT;
    skript.crossOrigin = 'anonymous';
    skript.async = true;
    skript.setAttribute('data-callback', '__dropchatMapkit');
    skript.setAttribute('data-libraries', 'map,annotations');
    skript.setAttribute('data-language', 'de');
    skript.onerror = function () { ende(false, 'Skript nicht geladen'); };
    document.head.append(skript);
  }

  function appleKarte(flaeche, orte, opt, eingeblendet) {
    var mk = window.mapkit;
    var unten = opt.unten || 0;
    var huelle = el('div', 'm-apple');
    var feld = el('div', 'm-apple-karte');
    huelle.append(feld, el('div', 'm-ton'));
    flaeche.append(huelle);

    var karte = new mk.Map(feld, {
      mapType: mk.Map.MapTypes.MutedStandard,
      colorScheme: mk.Map.ColorSchemes.Light,
      showsPointsOfInterest: false,
      showsCompass: mk.FeatureVisibility.Hidden,
      showsScale: mk.FeatureVisibility.Hidden,
      showsZoomControl: false,
      showsMapTypeControl: false,
      showsUserLocationControl: false,
      isRotationEnabled: false,
      padding: new mk.Padding(0, 0, unten, 0),
    });

    // Apple setzt die Mitte der Unterkante auf den Ort: genau die Spitze des Pins.
    var pins = orte.map(function (ort) {
      var knopf = pinKnopf(ort, opt);
      knopf.classList.add('m-pin-apple');
      return new mk.Annotation(new mk.Coordinate(ort.m.lat, ort.m.lon), function () { return knopf; }, {
        calloutEnabled: false,
        animates: false,
        displayPriority: 1000, // immer zeigen, auch wenn sich Pins überdecken
      });
    });
    karte.addAnnotations(pins);

    // Ausschnitt: alle Momente samt Pin im freien Feld, aber nie enger als NAH; ohne Momente Wien mit Umland.
    function spanne(meter, lat) {
      var B = Math.max(1, feld.clientWidth);
      var H = Math.max(1, feld.clientHeight - unten);
      return new mk.CoordinateSpan((meter * H) / B / 110540, meter / (111320 * Math.cos((lat * Math.PI) / 180)));
    }
    if (pins.length) {
      var lats = orte.map(function (o) { return o.m.lat; });
      karte.showItems(pins, {
        animate: false,
        padding: new mk.Padding(78, 28, (opt.untenPins || 0) + 6, 28),
        minimumSpan: spanne(NAH, (Math.min.apply(null, lats) + Math.max.apply(null, lats)) / 2),
      });
    } else {
      karte.region = new mk.CoordinateRegion(new mk.Coordinate(WIEN.lat, WIEN.lon), spanne(UMLAND, WIEN.lat));
    }

    // Kurz warten, bis die ersten Kacheln da sind, dann über die Papier-Landkarte blenden.
    setTimeout(function () {
      huelle.classList.add('da');
      setTimeout(eingeblendet, 500);
    }, 350);

    return {
      zeigen: function (m) {
        karte.setRegionAnimated(new mk.CoordinateRegion(new mk.Coordinate(m.lat, m.lon), spanne(AM_ORT, m.lat)));
      },
    };
  }

  // ── Papier-Landkarte ──────────────────────────────────────────────────────────────────────────────
  // Eine eigene Karte ohne Kacheln von Dritten, es geht also kein Aufruf an fremde Server. Ein Raster in Papiertönen, gekippt
  // wie in der App (35°), darauf die Pins an ihren echten Orten zueinander. Beim Öffnen sind alle Momente im Bild, aber nie enger
  // als etwa NAH; ohne Momente Wien mit Umland. Gibt aus() zurück: blendet sie aus (unter Apple Karten, auch für die Tastatur).
  var KIPPUNG = (35 * Math.PI) / 180;
  var SCHRITTE = [250, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000];
  var OBEN = 78; // oben frei von Pins (DropChat-Knopf)

  function papierLandkarte(flaeche, orte, opt) {
    var unten = (opt.unten || 0) + (opt.untenPins || 0);
    var leinwand = document.createElement('canvas');
    leinwand.setAttribute('aria-hidden', 'true');
    var horizont = el('div', 'm-horizont');
    var ebene = el('div', 'm-pins');
    flaeche.replaceChildren(leinwand, horizont, ebene);

    // Mitte der Momente; Abstände in Metern (für eine Karte dieser Größe genau genug).
    var mitte = WIEN;
    if (orte.length) {
      var lats = orte.map(function (o) { return o.m.lat; });
      var lons = orte.map(function (o) { return o.m.lon; });
      mitte = { lat: (Math.min.apply(null, lats) + Math.max.apply(null, lats)) / 2, lon: (Math.min.apply(null, lons) + Math.max.apply(null, lons)) / 2 };
    }
    var proGradLon = 111320 * Math.cos((mitte.lat * Math.PI) / 180);
    var punkte = orte.map(function (o) {
      return { x: (o.m.lon - mitte.lon) * proGradLon, y: (o.m.lat - mitte.lat) * 110540, knopf: pinKnopf(o, opt) };
    });

    function zeichnen() {
      var B = flaeche.clientWidth;
      var H = flaeche.clientHeight;
      if (!B || !H) return;
      var cos = Math.cos(KIPPUNG);
      var sin = Math.sin(KIPPUNG);
      var P = Math.max(B, H) * 1.7; // Abstand des Auges: so stark laufen die Linien zusammen
      var my = (OBEN + 56 + H - unten) / 2; // hier liegt die Mitte der Momente
      // Punkt (u, v) der gekippten Ebene (Pixel, v nach unten) → Bildschirm.
      function bild(u, v) {
        var k = P / (P - v * sin);
        return { x: B / 2 + u * k, y: my + v * cos * k };
      }
      // Welche Zeile v der Ebene liegt auf Bildschirmhöhe y?
      function zeileFuer(y) {
        var d = y - my;
        return (d * P) / (P * cos + d * sin);
      }

      // Maßstab (Pixel je Meter): so groß wie möglich, solange alle Pins ins freie Feld passen; nie enger als NAH.
      var s = (B * 0.8) / (punkte.length ? NAH : UMLAND);
      function passt(t) {
        return punkte.every(function (p) {
          var q = bild(p.x * t, -p.y * t);
          return q.x >= 26 && q.x <= B - 26 && q.y >= OBEN + 60 && q.y <= H - unten;
        });
      }
      if (punkte.length && !passt(s)) {
        var lo = 0;
        var hi = s;
        for (var n = 0; n < 32; n++) {
          var t = (lo + hi) / 2;
          if (passt(t)) lo = t;
          else hi = t;
        }
        s = lo || s * 1e-6;
      }

      // Raster: Abstand in echten Metern, sodass die Kästchen 44 bis 110 px groß sind; jede fünfte Linie kräftiger.
      var schritt = SCHRITTE[SCHRITTE.length - 1];
      for (var j = 0; j < SCHRITTE.length; j++) {
        if (SCHRITTE[j] * s >= 44) { schritt = SCHRITTE[j]; break; }
      }
      var g = schritt * s;
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      leinwand.width = Math.round(B * dpr);
      leinwand.height = Math.round(H * dpr);
      var ctx = leinwand.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, B, H);
      var vOben = zeileFuer(-4);
      var vUnten = zeileFuer(H + 4);
      var breit = B / 2 / (P / (P - vOben * sin)) + g;
      function linie(a, b, kraeftig) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = kraeftig ? 'rgba(22, 19, 15, 0.10)' : 'rgba(22, 19, 15, 0.05)';
        ctx.lineWidth = kraeftig ? 1.25 : 1;
        ctx.stroke();
      }
      for (var a = Math.ceil(-breit / g); a * g <= breit; a++) linie(bild(a * g, vOben), bild(a * g, vUnten), a % 5 === 0);
      for (var b = Math.floor(vOben / g); b * g <= vUnten; b++) linie(bild(-breit, b * g), bild(breit, b * g), b % 5 === 0);

      // Pins: hintere zuerst, damit vordere darüber liegen.
      punkte
        .map(function (p) { return { p: p, q: bild(p.x * s, -p.y * s) }; })
        .sort(function (a, b) { return a.q.y - b.q.y; })
        .forEach(function (e) {
          e.p.knopf.style.left = e.q.x + 'px';
          e.p.knopf.style.top = e.q.y + 'px';
          ebene.append(e.p.knopf);
        });
    }

    var geplant = 0;
    function neu() {
      if (geplant) return;
      geplant = requestAnimationFrame(function () {
        geplant = 0;
        zeichnen();
      });
    }
    zeichnen();
    var beobachter = new ResizeObserver(neu);
    beobachter.observe(flaeche);
    return function aus() {
      beobachter.disconnect();
      leinwand.hidden = horizont.hidden = ebene.hidden = true;
    };
  }
})();
