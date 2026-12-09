/* ============================================================
   doku.js – Doku mit zwei Bereichen: «Befehle» (Kurzreferenz) und «Konzepte» (Erklärungen).
   Seitenleiste rechts, liegt über der Seite (nichts verschiebt sich); der Editor bleibt bedienbar.
   Daten und Suche in befehle.js, Konzepttexte im Kurstext-Format (kurs.js, bloecke).
   Beispiele lassen sich markieren und kopieren; eingefügt wird nichts automatisch.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var B = window.TurtleBefehle, K = window.TurtleKurs;
  var panel = $("doku"), suchfeld = $("dokuSuche"), liste = $("dokuListe"), info = $("dokuInfo"), wahl = $("dokuGruppe");
  var reiter = { befehle: $("dokuReiterBefehle"), konzepte: $("dokuReiterKonzepte") };
  var bereich = "befehle", opener = null;

  var SCHLUESSEL = ["for", "in", "range", "while", "if", "elif", "else", "def", "return", "import", "from", "and", "or",
    "not", "True", "False", "None", "break", "continue", "global", "print", "input", "int", "str", "float", "len"];
  var EINGEBAUT = { range: 1, print: 1, input: 1, int: 1, str: 1, float: 1, len: 1 };

  function el(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // Einfaches Einfärben wie im Editor (Schlüsselwörter, Texte, Zahlen, Kommentare, Namen nach def)
  function einfaerben(code) {
    var pre = el("pre", "tu-doku-bsp cm-s-default");
    var re = /(#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g, m, pos = 0, nachDef = false;
    function stueck(text, klasse) {
      if (!klasse) { pre.append(text); return; }
      pre.append(el("span", klasse, text));
    }
    while ((m = re.exec(code))) {
      if (m.index > pos) stueck(code.slice(pos, m.index));
      var k = null;
      if (m[1]) k = "cm-comment";
      else if (m[2]) k = "cm-string";
      else if (m[3]) k = "cm-number";
      else if (nachDef) k = "cm-def";
      else if (EINGEBAUT[m[4]]) k = "cm-builtin";
      else if (SCHLUESSEL.indexOf(m[4]) >= 0) k = "cm-keyword";
      nachDef = m[4] === "def";
      stueck(m[0], k);
      pos = re.lastIndex;
    }
    if (pos < code.length) stueck(code.slice(pos));
    return pre;
  }

  // Aufruf in Python-Schreibweise: freiwillige Parameter (mit «=») grau
  function aufrufEl(aufruf) {
    var code = el("code", "tu-doku-aufruf");
    aufruf.split(" oder ").forEach(function (form, fi) {
      if (fi) code.append(el("span", "oder", " oder "));
      var auf = form.indexOf("("), zu = form.lastIndexOf(")");
      if (auf < 0 || zu < auf) { code.append(form); return; }
      code.append(form.slice(0, auf + 1));
      var teile = [], tiefe = 0, in_ = null, start = auf + 1;
      for (var i = auf + 1; i < zu; i++) {
        var c = form.charAt(i);
        if (in_) { if (c === in_) in_ = null; continue; }
        if (c === "\"" || c === "'") in_ = c;
        else if (c === "(" || c === "[") tiefe++;
        else if (c === ")" || c === "]") tiefe--;
        else if (c === "," && !tiefe) { teile.push(form.slice(start, i)); start = i + 1; }
      }
      teile.push(form.slice(start, zu));
      teile.forEach(function (t, i) {
        if (i) code.append(",");
        if (/^\s*[A-Za-z_]\w*\s*=/.test(t)) code.append(el("span", "opt", t)); else code.append(t);
      });
      code.append(form.slice(zu));
    });
    return code;
  }

  function verweis(text, ziel) {
    var b = el("button", "tu-dokulink", text);
    b.type = "button";
    b.addEventListener("click", ziel);
    return b;
  }

  function befehlEl(e, mitOrt) {
    var d = el("details", "tu-doku-eintrag");
    d.id = "doku-" + e.id;
    var su = el("summary");
    su.append(aufrufEl(e.aufruf));
    if (mitOrt) su.append(" ", el("small", null, e.ebene + " · " + e.gruppe));
    if (e.ab) su.append(" ", el("small", null, "ab Level " + e.ab));
    su.append(el("span", "tu-doku-kurz", e.text));
    d.append(su);

    var inhalt = el("div", "tu-doku-inhalt");
    if (e.namen.length > 1) inhalt.append(el("p", null, "Auch: " + e.namen.slice(1).join(", ")));
    if (e.bsp) inhalt.append(einfaerben(e.bsp));
    if (e.konzepte.length) {
      var kp = el("p", "tu-doku-siehe");
      kp.append("Erklärt im Konzept ");
      e.konzepte.forEach(function (id, i) {
        if (!B.konzept[id]) return;
        if (i) kp.append(", ");
        kp.append(verweis("«" + B.konzept[id].titel + "»", function () { konzept(id); }));
      });
      inhalt.append(kp);
    }
    if (e.siehe.length) {
      var p = el("p", "tu-doku-siehe");
      p.append("Siehe auch: ");
      e.siehe.forEach(function (n) {
        if (!B.nachName[n]) return;
        var b = verweis(n, function () { zeige(n); });
        b.classList.add("befehl");
        p.append(b, " ");
      });
      inhalt.append(p);
    }
    d.append(inhalt);
    return d;
  }

  // Konzepttext: Absätze, `code`, Codeblöcke, Aufzählungen, Zwischentitel (nur textContent)
  function zeileFuellen(ziel, teile) {
    teile.forEach(function (t) { ziel.append(t.code !== undefined ? el("code", null, t.code) : t.text); });
  }
  function konzeptEl(k, mitOrt) {
    var d = el("details", "tu-doku-eintrag konzept");
    d.id = "doku-konzept-" + k.id;
    var su = el("summary");
    su.append(el("b", null, k.titel));
    if (mitOrt || k.imKurs) su.append(" ", el("small", null, k.imKurs ? "Konzept zum Kurs" : "Konzept"));
    if (k.kurz) su.append(el("span", "tu-doku-kurz", k.kurz));
    d.append(su);

    var inhalt = el("div", "tu-doku-inhalt tu-doku-text");
    K.bloecke(k.text).forEach(function (b) {
      if (b.art === "code") inhalt.append(einfaerben(b.text));
      else if (b.art === "titel") inhalt.append(el("h4", null, b.text));
      else if (b.art === "liste") {
        var ul = el("ul");
        b.eintraege.forEach(function (z) { var li = el("li"); zeileFuellen(li, z); ul.append(li); });
        inhalt.append(ul);
      } else {
        var p = el("p");
        b.zeilen.forEach(function (z, i) { if (i) p.append(el("br")); zeileFuellen(p, z); });
        inhalt.append(p);
      }
    });
    var befehle = k.befehle.filter(function (n) { return B.nachName[n]; });
    if (befehle.length) {
      var p = el("p", "tu-doku-siehe");
      p.append("Befehle dazu: ");
      befehle.forEach(function (n) {
        var b = verweis(n, function () { zeige(n); });
        b.classList.add("befehl");
        p.append(b, " ");
      });
      inhalt.append(p);
    }
    d.append(inhalt);
    return d;
  }

  function wahlFuellen() {
    wahl.textContent = "";
    wahl.append(el("option", null, bereich === "befehle" ? "Gruppe …" : "Konzept …"));
    wahl.firstChild.value = "";
    if (bereich === "befehle") {
      var og = null, ebene = null;
      B.gruppen.forEach(function (g, gi) {
        if (g.ebene !== ebene) { ebene = g.ebene; og = el("optgroup"); og.label = ebene; wahl.append(og); }
        var o = el("option", null, g.gruppe); o.value = "dokuG" + gi; og.append(o);
      });
    } else {
      B.konzepte().forEach(function (k) { var o = el("option", null, k.titel); o.value = "doku-konzept-" + k.id; wahl.append(o); });
    }
  }

  function bereichSetzen(b) {
    bereich = b;
    Object.keys(reiter).forEach(function (k) { reiter[k].setAttribute("aria-pressed", String(k === b)); });
    wahlFuellen();
  }

  function zeichnen() {
    var q = suchfeld.value.trim();
    liste.textContent = "";
    wahl.hidden = !!q;
    if (q) {
      var treffer = B.suche(q);
      info.textContent = treffer.length === 1 ? "1 Treffer" : treffer.length ? treffer.length + " Treffer in Befehlen und Konzepten"
        : "Nichts gefunden. Versuchen Sie z. B. «Kreis», «Schleife» oder «Farbe».";
      treffer.forEach(function (e, i) {
        var d = e.art === "konzept" ? konzeptEl(e, true) : befehlEl(e, true);
        if (i === 0) d.open = true;
        liste.append(d);
      });
      return;
    }
    if (bereich === "befehle") {
      info.textContent = "Kurzreferenz. Grau: freiwillige Werte.";
      var ebene = null;
      B.gruppen.forEach(function (g, gi) {
        if (g.ebene !== ebene) { ebene = g.ebene; liste.append(el("h3", "tu-doku-ebene", ebene)); }
        var h = el("h4", null, g.gruppe);
        h.id = "dokuG" + gi;
        liste.append(h);
        B.eintraege.forEach(function (e) { if (e.art === "befehl" && e.ebene === g.ebene && e.gruppe === g.gruppe) liste.append(befehlEl(e, false)); });
      });
    } else {
      info.textContent = "Erklärungen mit Beispielen und Stolpersteinen.";
      B.konzepte().forEach(function (k) { liste.append(konzeptEl(k, false)); });
    }
  }

  wahl.addEventListener("change", function () {
    var h = $(wahl.value);
    if (h) {
      if (h.tagName === "DETAILS") h.open = true;
      liste.scrollTop = h.offsetTop - liste.offsetTop;
    }
    wahl.value = "";
  });
  Object.keys(reiter).forEach(function (k) {
    reiter[k].addEventListener("click", function () {
      if (suchfeld.value) suchfeld.value = "";
      bereichSetzen(k);
      zeichnen();
      liste.scrollTop = 0;
    });
  });

  var suchTimer = null;
  suchfeld.addEventListener("input", function () {
    clearTimeout(suchTimer);
    suchTimer = setTimeout(function () { zeichnen(); liste.scrollTop = 0; }, 120);
  });
  suchfeld.addEventListener("keydown", function (e) {
    // Eingabetaste: zum ersten Treffer
    if (e.key === "Enter") { e.preventDefault(); clearTimeout(suchTimer); zeichnen(); var s = liste.querySelector("summary"); if (s) s.focus(); }
  });

  function oeffnen() {
    if (panel.hidden) {
      opener = document.activeElement;
      panel.hidden = false;
      $("knopfDoku").setAttribute("aria-expanded", "true");
      if (!liste.firstChild) zeichnen();
    }
  }
  function schliessen() {
    panel.hidden = true;
    $("knopfDoku").setAttribute("aria-expanded", "false");
    if (opener && document.contains(opener) && opener.offsetParent !== null) opener.focus();
    opener = null;
  }

  // Einen Eintrag zeigen: Bereich wählen, Suche leeren, aufklappen, hinscrollen, kurz hervorheben
  function hinzeigen(b, id) {
    oeffnen();
    suchfeld.value = "";
    bereichSetzen(b);
    zeichnen();
    var d = $(id);
    if (!d) return;
    d.open = true;
    liste.scrollTop = d.offsetTop - liste.offsetTop - 8;
    d.classList.add("blinkt");
    setTimeout(function () { d.classList.remove("blinkt"); }, 1200);
    d.querySelector("summary").focus({ preventScroll: true });
  }
  // Befehl (aus Kurzhilfe, Fehlerhilfe oder «Siehe auch»)
  function zeige(name) {
    var e = B.nachName[name];
    if (e) hinzeigen("befehle", "doku-" + e.id);
  }
  // Konzept (aus der Kurzreferenz, Kurs-Etiketten, Knopf «Konzepte»); ohne id die Liste
  function konzept(id) {
    if (id && B.konzept[id]) { hinzeigen("konzepte", "doku-konzept-" + id); return; }
    oeffnen();
    suchfeld.value = "";
    bereichSetzen("konzepte");
    zeichnen();
    liste.scrollTop = 0;
  }
  // Nach dem Laden eines Kurses (eigene Konzepte) neu aufbauen
  function neu() { wahlFuellen(); if (!panel.hidden || liste.firstChild) zeichnen(); }

  $("knopfDoku").addEventListener("click", function () {
    if (!panel.hidden) { schliessen(); return; }
    oeffnen();
    suchfeld.focus();
    suchfeld.select();
  });
  $("dokuZu").addEventListener("click", schliessen);
  // Esc schliesst zuerst die Doku (vor dem Vollbild); nicht, wenn ein Dialog offen ist
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || panel.hidden || document.querySelector("dialog[open]")) return;
    e.stopPropagation();
    schliessen();
  }, true);

  bereichSetzen("befehle");
  window.TurtleDoku = { zeige: zeige, konzept: konzept, oeffnen: oeffnen, neu: neu };
})();
