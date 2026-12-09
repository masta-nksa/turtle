/* ============================================================
   arena.js – Arena «Kampfschneemann» (arena.html).
   Die Seite ist der Schiedsrichter: Zwei Sandbox-iframes (laufzeit/arena.html) führen je ein
   Python-Programm aus; jeder Befehl wartet auf die Antwort der Seite. Die Regeln stehen in
   arenakern.js. Gleichschritt: Ein Tick läuft erst, wenn beide Programme einen Befehl abgegeben
   haben oder beschäftigt sind, darum kämpfen gleiche Programme immer gleich.
   Teilen: «#kaempfer=…» enthält nur den Schneemann des Absenders; nichts startet von selbst.
   Speicher: localStorage «turtle.arena.v1».
   ============================================================ */
(function () {
  "use strict";

  var K = window.ArenaKern;
  var SCHLUESSEL = "turtle.arena.v1", LINK_PRAEFIX = "#kaempfer=", CODE_MAX = 20000;
  var SVGNS = "http://www.w3.org/2000/svg";
  var KEINE_BEWEGUNG = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }

  /* ---------- Speicher ---------- */
  var daten = { v: 1, max: 1, codes: {}, name: "", gegner: null, aktuell: "l1" };
  try {
    var roh = JSON.parse(localStorage.getItem(SCHLUESSEL) || "null");
    if (roh && roh.v === 1) {
      daten.max = Math.max(1, Math.min(6, roh.max | 0)); daten.codes = roh.codes && typeof roh.codes === "object" ? roh.codes : {};
      daten.name = String(roh.name || "").slice(0, 30); daten.aktuell = typeof roh.aktuell === "string" ? roh.aktuell : "l1";
      if (roh.gegner && typeof roh.gegner.c === "string") daten.gegner = { n: String(roh.gegner.n || "Gegner").slice(0, 30), c: roh.gegner.c.slice(0, CODE_MAX) };
    }
  } catch (e) { /* leer starten */ }
  function speichern() { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); } catch (e) { /* gesperrt */ } }

  /* ---------- Startcode ---------- */
  var START = {
    l1: "from turtle import *\n\n# Ziel: Schubsen Sie den Gegner aus dem Ring.\n# Sie stehen links, der Gegner steht rechts.\nforward(100)\nforward(100)\n",
    l2: "from turtle import *\n\n# Der Gegner steht rechts von Ihnen.\nthrow_snowball()\n",
    l3: "from turtle import *\n\n# Der Gegner läuft im Kreis. Wiederholen Sie Befehle:\nfor i in range(10):\n    throw_snowball()\n",
    l4: "from turtle import *\n\n# Der Gegner weicht aus. Fragen Sie ab, wohin Sie schauen müssen.\nwhile True:\n    wait(5)\n",
    l5: "from turtle import *\n\n# Der Gegner wirft zurück. Achten Sie auf Ihre Energie.\nwhile True:\n    wait(5)\n",
    l6: "from turtle import *\n\n# Besiegen Sie den Meister.\nwhile True:\n    wait(5)\n",
    duell: "from turtle import *\n\n# Ihr Schneemann für das Duell. Alle Befehle sind frei.\nwhile True:\n    w = enemy_angle()\n    if w > 8:\n        left(w)\n    elif w < -8:\n        right(-w)\n    else:\n        throw_snowball()\n"
  };

  /* ---------- Editor ---------- */
  var editor = CodeMirror.fromTextArea($("code"), {
    mode: "python", lineNumbers: true, indentUnit: 4, tabSize: 4, smartIndent: true,
    autoCloseBrackets: true, matchBrackets: true,
    extraKeys: {
      Tab: function (cm) { if (cm.somethingSelected()) cm.indentSelection("add"); else cm.replaceSelection("    ", "end"); },
      "Shift-Tab": function (cm) { cm.indentSelection("subtract"); },
      "Ctrl-Enter": function () { starten(); }, "Cmd-Enter": function () { starten(); }
    }
  });
  var speicherTimer = null, laden = false;
  editor.on("change", function () {
    if (laden) return;
    clearTimeout(speicherTimer);
    speicherTimer = setTimeout(function () { daten.codes[daten.aktuell] = editor.getValue(); speichern(); $("gespeichert").textContent = "Gespeichert in diesem Browser"; }, 400);
  });

  /* ---------- Level und Duell ---------- */
  function istDuell() { return daten.aktuell === "duell"; }
  function levelNr() { return istDuell() ? null : parseInt(daten.aktuell.slice(1), 10); }

  function levelKnoepfe() {
    var box = $("levelWahl"); box.textContent = "";
    K.LEVEL.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "bk-reihe"; b.textContent = "Level " + l.nr;
      b.disabled = l.nr > daten.max; b.setAttribute("aria-pressed", String(daten.aktuell === "l" + l.nr));
      b.title = l.nr > daten.max ? "Besiegen Sie zuerst den Gegner in Level " + (l.nr - 1) : l.name;
      b.addEventListener("click", function () { wechseln("l" + l.nr); });
      box.appendChild(b);
    });
    var d = document.createElement("button");
    d.type = "button"; d.className = "bk-reihe"; d.textContent = "Duell ⚔";
    d.setAttribute("aria-pressed", String(istDuell())); d.title = "Gegen den Schneemann einer Kollegin oder eines Kollegen";
    d.addEventListener("click", function () { wechseln("duell"); });
    box.appendChild(d);
  }

  function gegnerText() {
    var g = daten.gegner;
    $("gegnerText").textContent = g
      ? "Gegner: «" + g.n + "» (" + g.c.split("\n").length + " Zeilen). Gekämpft wird bei Ihnen im Browser; beide Seiten sehen denselben Ausgang."
      : "Noch kein Gegner. Öffnen Sie den Link einer Kollegin oder eines Kollegen, oder schicken Sie Ihren Link.";
    $("knopfGegnerWeg").hidden = !g;
  }

  function wechseln(id) {
    if (lauf) zuruecksetzen();
    if (daten.aktuell !== id) {
      clearTimeout(speicherTimer); daten.codes[daten.aktuell] = editor.getValue();
    }
    daten.aktuell = id; speichern();
    laden = true;
    editor.setValue(typeof daten.codes[id] === "string" ? daten.codes[id] : START[id]);
    editor.clearHistory(); laden = false;
    $("gespeichert").textContent = "";
    var nr = levelNr(), l = nr ? K.LEVEL[nr - 1] : null;
    $("levelTitel").textContent = l ? "Level " + l.nr + ": " + l.name : "Duell";
    $("levelZiel").textContent = l ? l.ziel + " Gegner: " + l.botName + "." : "Treten Sie gegen den Schneemann einer Kollegin oder eines Kollegen an. Alle Befehle sind frei.";
    $("levelNeu").textContent = l ? "Neu in diesem Level: " + l.neu : "";
    $("duellBox").hidden = !istDuell();
    $("meinName").value = daten.name;
    $("knopfStart").textContent = "Kampf starten";
    gegnerText(); levelKnoepfe(); meldung("", ""); zustandText("");
    ausgabe.textContent = "";
    zeichnen(null);
  }

  /* ---------- Kurzhilfe unter dem Editor (wie in der Turtle, Daten aus arenabefehle.js) ---------- */
  var kurzhilfeEl = $("kurzhilfe"), kurzhilfeAlt;
  function dokuKnopf(e, text) {
    var code = document.createElement("code"), knopf = document.createElement("button");
    code.textContent = text;
    knopf.type = "button"; knopf.className = "tu-dokulink"; knopf.title = e.aufruf + " – in der Doku zeigen";
    knopf.append(code);
    knopf.addEventListener("click", function () { if (window.TurtleDoku) window.TurtleDoku.zeige(e.name); });
    return knopf;
  }
  function kurzhilfe() {
    var B = window.TurtleBefehle, c = editor.getCursor(), zeile = editor.getLine(c.line) || "";
    var v = B ? B.vorschlaege(zeile, c.ch) : null, liste = v && v.liste.length > 1 ? v.liste : null;
    var e = v ? v.bester : B ? B.beiCursor(zeile, c.ch) : null;
    var schluessel = e ? (liste ? liste.map(function (x) { return x.id; }).join(",") + "+" + v.mehr : e.id) : "";
    if (schluessel === kurzhilfeAlt) return;
    kurzhilfeAlt = schluessel;
    kurzhilfeEl.textContent = "";
    kurzhilfeEl.classList.toggle("leer", !e);
    kurzhilfeEl.classList.toggle("mehrere", !!liste);
    if (!e) { kurzhilfeEl.textContent = "Kurzhilfe: Setzen Sie den Cursor auf einen Befehl."; kurzhilfeEl.title = ""; return; }
    if (liste) {
      var z1 = document.createElement("span"), z2 = document.createElement("span");
      z1.className = "tu-kurzhilfe-zeile tu-vorschlaege"; z2.className = "tu-kurzhilfe-zeile";
      z1.append("Passt: ");
      liste.forEach(function (x, i) {
        if (i) z1.append(" · ");
        var k = dokuKnopf(x, x.name); if (x === e) k.classList.add("bester"); z1.append(k);
      });
      if (v.mehr) z1.append(" +" + v.mehr);
      z2.append(dokuKnopf(e, e.aufruf), " " + e.text);
      kurzhilfeEl.append(z1, z2);
      kurzhilfeEl.title = liste.map(function (x) { return x.name; }).join(", ");
      return;
    }
    kurzhilfeEl.append(dokuKnopf(e, e.aufruf), " " + e.text);
    kurzhilfeEl.title = e.aufruf + " – " + e.text;
  }
  editor.on("cursorActivity", kurzhilfe);
  kurzhilfe();

  /* ---------- Ring (SVG) ---------- */
  var ring = $("ring"), maenner = [], ballGruppe, schilder = [];
  function el(name, attr, eltern) {
    var e = document.createElementNS(SVGNS, name);
    Object.keys(attr || {}).forEach(function (k) { e.setAttribute(k, attr[k]); });
    if (eltern) eltern.appendChild(e);
    return e;
  }
  (function ringBauen() {
    el("circle", { class: "ar-rand", cx: 0, cy: 0, r: K.RING + 7 }, ring);
    el("circle", { class: "ar-ringfeld", cx: 0, cy: 0, r: K.RING }, ring);
    el("line", { x1: 0, y1: -K.RING, x2: 0, y2: K.RING, stroke: "#e3eef8", "stroke-width": 1, "stroke-dasharray": "6 6" }, ring);
    ballGruppe = el("g", {}, ring);
    for (var i = 0; i < 2; i++) {
      var g = el("g", {}, ring);
      el("circle", { class: "ar-koerper", r: K.KOERPER }, g);
      el("circle", { class: "ar-schal" + i, r: 8, cx: 4 }, g);
      el("circle", { class: "ar-kopf", r: 7, cx: 4 }, g);
      el("polygon", { class: "ar-nase", points: "9,-2 19,0 9,2" }, g);
      maenner.push(g);
      schilder.push(el("text", { class: "ar-name-schild" }, ring));
    }
  })();

  var anzeigen = [];
  (function anzeigeBauen() {
    for (var i = 0; i < 2; i++) {
      var box = document.createElement("div"); box.className = "ar-leiste";
      var n = document.createElement("b");
      var l = document.createElement("div"); l.className = "ar-balken" + (i ? " gegner" : ""); l.appendChild(document.createElement("i"));
      var e = document.createElement("div"); e.className = "ar-balken energie"; e.appendChild(document.createElement("i"));
      var t = document.createElement("span");
      box.appendChild(n); box.appendChild(l); box.appendChild(e); box.appendChild(t); $("anzeige").appendChild(box);
      anzeigen.push({ name: n, leben: l.firstChild, energie: e.firstChild, text: t });
    }
  })();

  var namen = ["", ""];
  function zeichnen(kern) {
    var neu = kern || K.neu();
    for (var i = 0; i < 2; i++) {
      var f = neu.f[i];
      maenner[i].setAttribute("transform", "translate(" + f.x.toFixed(1) + " " + (-f.y).toFixed(1) + ") rotate(" + (-f.w).toFixed(1) + ")" + (f.duckt ? " scale(.8)" : ""));
      maenner[i].setAttribute("class", f.duckt ? "ar-duckt" : "");
      schilder[i].setAttribute("x", f.x.toFixed(1)); schilder[i].setAttribute("y", (-f.y - 24).toFixed(1));
      schilder[i].textContent = namen[i];
      var a = anzeigen[i];
      a.name.textContent = namen[i] || (i ? "Gegner" : "Sie");
      a.leben.style.transform = "scaleX(" + (f.leben / 100) + ")";
      a.energie.style.transform = "scaleX(" + (f.energie / 100) + ")";
      a.text.textContent = "Leben " + Math.round(f.leben) + " · Energie " + Math.round(f.energie);
    }
    while (ballGruppe.firstChild) ballGruppe.removeChild(ballGruppe.firstChild);
    neu.baelle.forEach(function (b) { el("circle", { class: "ar-ball", cx: b.x.toFixed(1), cy: (-b.y).toFixed(1), r: 5 }, ballGruppe); });
  }

  /* ---------- Meldungen ---------- */
  var ausgabe = $("ausgabe");
  function meldung(text, art) {
    var m = $("meldung"); m.textContent = text; m.hidden = !text;
    m.className = "bk-meldung" + (art ? " " + art : "");
  }
  function absatz(text, klasse) { var p = document.createElement("p"); p.textContent = text; if (klasse) p.className = klasse; return p; }
  function codeBlock(text, ersteZeile) {
    var pre = document.createElement("pre"); pre.className = "tu-fehlercode";
    text.split("\n").forEach(function (z, i) {
      if (i) pre.append("\n");
      if (ersteZeile) { var nr = document.createElement("span"); nr.className = "nr"; nr.textContent = (ersteZeile + i) + " │ "; pre.append(nr); }
      pre.append(z);
    });
    return pre;
  }
  // Fehler des eigenen Programms: Ort, Zeile, Erklärung und Tipp wie in der Turtle (fehlerhilfe.js, Zweig «arena»)
  function fehlerZeigen(f) {
    var code = editor.getValue(), zeilen = code.split("\n");
    var h = window.TurtleFehlerhilfe.analysiere({ art: f.art, nachricht: f.nachricht, stapel: f.stapel, code: code, modus: "arena" });
    var m = $("meldung"); m.textContent = "";
    var kopf = document.createElement("strong"); kopf.textContent = h.ort ? "Fehler in " + h.ort : "Fehler"; m.append(kopf);
    if (h.zeile && zeilen[h.zeile - 1] !== undefined && zeilen[h.zeile - 1].trim()) m.append(codeBlock(zeilen[h.zeile - 1].replace(/\s+$/, ""), h.zeile));
    m.append(absatz(h.was));
    if (h.tipp) m.append(absatz(h.tipp));
    m.append(absatz("Python meldet: " + String(f.text || "").replace(/ on line \d+\s*$/, ""), "tu-python"));
    if (h.mehr || h.beispiel) {
      var d = document.createElement("details"); d.className = "bk-hinweis"; var su = document.createElement("summary");
      su.textContent = "Mehr zu diesem Fehler"; d.append(su);
      if (h.mehr) d.append(absatz(h.mehr));
      if (h.beispiel) {
        var bsp = document.createElement("div"); bsp.className = "tu-beispiel";
        [["So nicht:", h.beispiel.falsch], ["So geht es:", h.beispiel.richtig]].forEach(function (paar) {
          var box = document.createElement("div"), t = document.createElement("span");
          t.textContent = paar[0]; box.append(t, codeBlock(paar[1])); bsp.append(box);
        });
        d.append(bsp);
      }
      m.append(d);
    }
    m.className = "bk-meldung fehler"; m.hidden = false;
    fehlerMarkieren(h.zeile || 0);
    if (h.zeile && h.zeile <= editor.lineCount()) editor.scrollIntoView({ line: h.zeile - 1, ch: 0 }, 60);
  }

  function zustandText(t) { $("zustand").textContent = t; }

  /* ---------- Ablauf ---------- */
  var RATEN = [6, 12, 30, 60, 120, 300, Infinity];
  var TEMPONAMEN = ["sehr langsam", "langsam", "mittel", "schnell", "sehr schnell", "extra schnell", "Turbo"];
  var lauf = null, aktivZeile = null, fehlerZeile = null;

  function zeileMarkieren(z) {
    if (aktivZeile !== null) { editor.removeLineClass(aktivZeile, "background", "tu-aktivzeile"); editor.removeLineClass(aktivZeile, "gutter", "tu-aktivrand"); aktivZeile = null; }
    if (z > 0 && z <= editor.lineCount()) { aktivZeile = z - 1; editor.addLineClass(aktivZeile, "background", "tu-aktivzeile"); editor.addLineClass(aktivZeile, "gutter", "tu-aktivrand"); }
  }
  function fehlerMarkieren(z) {
    if (fehlerZeile !== null) { editor.removeLineClass(fehlerZeile, "background", "tu-fehlerzeile"); fehlerZeile = null; }
    if (z > 0 && z <= editor.lineCount()) { fehlerZeile = z - 1; editor.addLineClass(fehlerZeile, "background", "tu-fehlerzeile"); }
  }

  function sende(i, m) { if (lauf && lauf.ifr[i] && lauf.ifr[i].contentWindow) lauf.ifr[i].contentWindow.postMessage(m, "*"); }

  function zuruecksetzen() {
    if (lauf) { lauf.ifr.forEach(function (f) { if (f.parentNode) f.parentNode.removeChild(f); }); }
    lauf = null; zeileMarkieren(0);
    $("knopfStart").textContent = "Kampf starten"; $("knopfStart").disabled = false;
  }

  function kaempferLaden() {
    // Rückgabe: { code: [slot0, slot1], spieler: Slot des eigenen Schneemanns, level: [lv0, lv1], namen }
    var mein = editor.getValue(), nr = levelNr();
    if (nr) {
      var bot = K.LEVEL[nr - 1];
      return { code: [mein, K.BOTS[bot.bot]], spieler: 0, level: [nr, null], namen: ["Sie", bot.botName] };
    }
    var g = daten.gegner;
    if (!g) return null;
    var nm = daten.name || "Sie", sp = mein <= g.c ? 0 : 1;   // gleiche Reihenfolge auf beiden Seiten
    var codes = sp === 0 ? [mein, g.c] : [g.c, mein], nn = sp === 0 ? [nm, g.n] : [g.n, nm];
    return { code: codes, spieler: sp, level: [null, null], namen: nn };
  }

  function starten() {
    if (lauf && lauf.status === "pause") { weiter(); return; }
    if (lauf && lauf.status === "laeuft") { pausieren(); return; }
    zuruecksetzen(); ausgabe.textContent = ""; meldung("", ""); fehlerMarkieren(0);
    var k = kaempferLaden();
    if (!k) { meldung("Für das Duell fehlt noch ein Gegner. Öffnen Sie den Link einer Kollegin oder eines Kollegen.", "fehler"); return; }
    clearTimeout(speicherTimer); daten.codes[daten.aktuell] = editor.getValue(); speichern();
    var hinweise = window.TurtleFehlerhilfe ? window.TurtleFehlerhilfe.pruefeArena(editor.getValue()) : [];
    if (hinweise.length) meldung("Hinweis: " + hinweise.map(function (x) { return "Zeile " + x.zeile + ": " + x.text; }).join(" "), "");
    namen = k.namen.slice();
    if (k.spieler === 0) namen[0] = (istDuell() && daten.name) ? daten.name : "Sie"; else namen[1] = daten.name || "Sie";
    lauf = {
      kern: K.neu(), k: k, ifr: [], pend: [null, null], aus: [false, false], bereit: [false, false],
      status: "laeuft", budget: 0, zuletzt: 0, blockSeit: null, ende: null
    };
    for (var i = 0; i < 2; i++) (function (i) {
      var f = document.createElement("iframe");
      f.setAttribute("sandbox", "allow-scripts"); f.hidden = true; f.title = "Schneemann " + (i + 1);
      f.src = "laufzeit/arena.html";
      document.body.appendChild(f); lauf.ifr.push(f);
    })(i);
    $("knopfStart").textContent = "Pause";
    zustandText("Kampf läuft …");
    requestAnimationFrame(bild);
  }

  function pausieren() { if (lauf && lauf.status === "laeuft") { lauf.status = "pause"; $("knopfStart").textContent = "Weiter"; zustandText("Pausiert."); } }
  function weiter() { if (lauf && lauf.status === "pause") { lauf.status = "laeuft"; lauf.zuletzt = 0; $("knopfStart").textContent = "Pause"; zustandText("Kampf läuft …"); requestAnimationFrame(bild); } }

  function spielerSlot() { return lauf.k.spieler; }

  function haengt(i) {
    lauf.aus[i] = true;
    if (i === spielerSlot()) meldung("Ihr Programm gibt keine Befehle mehr ab (vielleicht eine Endlosschleife ohne Befehl wie «wait(1)»). Der Schneemann bleibt stehen.", "fehler");
  }

  function blockiert() {
    for (var i = 0; i < 2; i++) if (!lauf.kern.f[i].aktion && !lauf.aus[i] && !lauf.pend[i]) return i;
    return -1;
  }

  function pump() {
    if (!lauf || lauf.status !== "laeuft" || lauf.ende) return;
    var kern = lauf.kern, n = 0;
    while (lauf.budget >= 1 && !kern.ende && n < 4000) {
      var b = blockiert();
      if (b >= 0) {
        var jetzt = performance.now();
        if (lauf.blockSeit === null) lauf.blockSeit = jetzt;
        else if (jetzt - lauf.blockSeit > 6000) { haengt(b); continue; }
        break;
      }
      lauf.blockSeit = null;
      for (var i = 0; i < 2; i++) {
        var p = lauf.pend[i];
        if (!kern.f[i].aktion && p) {
          lauf.pend[i] = null;
          if (!kern.start(i, p.name, p.args)) sende(i, { typ: "antwort", wert: null });
        }
      }
      var r = kern.schritt(); lauf.budget--; n++;
      r.fertig.forEach(function (x) { sende(x.i, { typ: "antwort", wert: x.wert }); });
    }
    if (kern.ende) beenden();
  }

  function bild(t) {
    if (!lauf) return;
    if (lauf.status === "laeuft") {
      var rate = RATEN[parseInt($("tempo").value, 10) - 1];
      if (rate === Infinity) lauf.budget = 4000;
      else {
        if (lauf.zuletzt) lauf.budget = Math.min(lauf.budget + rate * (t - lauf.zuletzt) / 1000, rate * 0.3 + 1);
        lauf.zuletzt = t;
      }
      pump();
      if (!lauf) return;
    }
    zeichnen(lauf.kern);
    zustandText((lauf.ende ? "Ende" : lauf.status === "pause" ? "Pausiert" : "Kampf läuft") + " · Tick " + lauf.kern.tick + " von " + lauf.kern.maxTicks);
    if (lauf.status === "laeuft") requestAnimationFrame(bild);
  }

  function beenden() {
    var l = lauf, e = l.kern.ende;
    zeichnen(l.kern);
    var sp = l.k.spieler, text, art;
    if (e.sieger === -1) { text = "Unentschieden" + (e.grund === "zeit" ? " nach Ablauf der Zeit." : "."); art = ""; }
    else if (e.sieger === sp) { text = "Sie haben gewonnen" + (e.grund === "ko" ? " (K. o. nach " + l.kern.tick + " Ticks)." : " nach Punkten (mehr Leben)."); art = "ok"; }
    else { text = "Sie haben verloren" + (e.grund === "ko" ? " (K. o. nach " + l.kern.tick + " Ticks)." : " nach Punkten (weniger Leben)."); art = "fehler"; }
    var nr = levelNr();
    if (nr && e.sieger === sp) {
      if (nr >= daten.max && nr < 6) { daten.max = nr + 1; speichern(); levelKnoepfe(); text += " Level " + (nr + 1) + " ist freigeschaltet."; }
      else if (nr === 6) text += " Alle Level geschafft! Jetzt geht es ins Duell.";
    }
    var alt = $("meldung").hidden ? "" : $("meldung").textContent;
    zuruecksetzen();
    meldung((alt ? alt + " " : "") + text, alt ? "fehler" : art);
    zustandText("Ende · Tick " + l.kern.tick + " von " + l.kern.maxTicks);
    $("knopfStart").textContent = "Nochmals starten";
  }

  window.addEventListener("message", function (ev) {
    if (!lauf) return;
    var i = lauf.ifr.map(function (f) { return f.contentWindow; }).indexOf(ev.source);
    if (i < 0 || !ev.data) return;
    var m = ev.data;
    if (m.typ === "bereit") {
      lauf.bereit[i] = true;
      sende(i, { typ: "start", code: lauf.k.code[i], level: lauf.k.level[i], befehle: K.BEFEHLE, alias: K.ALIAS });
    } else if (m.typ === "befehl") {
      lauf.pend[i] = { name: String(m.name), args: Array.isArray(m.args) ? m.args : [] };
      pump();
    } else if (m.typ === "aus") {
      if (i === spielerSlot()) ausgabe.textContent += m.text;
    } else if (m.typ === "zeile") {
      if (i === spielerSlot() && lauf.status !== "pause" && RATEN[parseInt($("tempo").value, 10) - 1] !== Infinity) zeileMarkieren(m.zeile);
    } else if (m.typ === "fertig") {
      lauf.aus[i] = true;
      if (i === spielerSlot()) { zeileMarkieren(0); }
    } else if (m.typ === "fehler") {
      lauf.aus[i] = true;
      if (i === spielerSlot()) { fehlerZeigen(m); zuruecksetzen(); zustandText("Abgebrochen wegen eines Fehlers."); }
    }
  });

  $("knopfStart").addEventListener("click", starten);
  $("knopfReset").addEventListener("click", function () { zuruecksetzen(); meldung("", ""); zustandText(""); ausgabe.textContent = ""; fehlerMarkieren(0); zeichnen(null); });
  $("knopfStartcode").addEventListener("click", function () {
    if (!window.confirm("Ihr Programm in diesem Level durch den Startcode ersetzen?")) return;
    editor.setValue(START[daten.aktuell]);
  });
  $("tempo").addEventListener("input", function () { $("tempo").setAttribute("aria-valuetext", TEMPONAMEN[parseInt($("tempo").value, 10) - 1]); try { localStorage.setItem("turtle.arena.tempo", $("tempo").value); } catch (e) { /* gesperrt */ } });
  try { var tp = localStorage.getItem("turtle.arena.tempo"); if (tp && /^[1-7]$/.test(tp)) { $("tempo").value = tp; $("tempo").setAttribute("aria-valuetext", TEMPONAMEN[tp - 1]); } } catch (e) { /* weiter */ }
  $("meinName").addEventListener("input", function () { daten.name = $("meinName").value.slice(0, 30); speichern(); });

  /* ---------- Teilen ---------- */
  function linkMeldung(t) { var m = $("linkMeldung"); m.textContent = t; m.hidden = !t; }
  $("knopfLink").addEventListener("click", function () {
    var inhalt = LZString.compressToEncodedURIComponent(JSON.stringify({ n: daten.name || "Schneemann", c: editor.getValue() }));
    var link = location.origin + location.pathname + LINK_PRAEFIX + inhalt, feld = $("linkFeld");
    feld.value = link; feld.hidden = false; feld.focus(); feld.select();
    var hinweis = "Wer den Link öffnet, kann Ihren Schneemann als Gegner laden. Gestartet wird nichts von selbst.";
    function ok() { linkMeldung("Link kopiert. " + hinweis); }
    function vonHand() { linkMeldung("Bitte den markierten Link selbst kopieren. " + hinweis); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(ok, vonHand); else vonHand();
  });
  $("knopfGegnerWeg").addEventListener("click", function () { daten.gegner = null; speichern(); gegnerText(); });

  var empfangen = null;
  function linkLesen() {
    if (location.hash.indexOf(LINK_PRAEFIX) !== 0) return;
    var roh = location.hash.slice(LINK_PRAEFIX.length), d = null;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* weiter */ }
    try { d = JSON.parse(LZString.decompressFromEncodedURIComponent(roh) || "null"); } catch (e) { d = null; }
    if (!d || typeof d.c !== "string" || d.c.length > CODE_MAX) {
      $("importText").textContent = "Der Link ist unvollständig oder beschädigt. Vermutlich wurde er beim Kopieren abgeschnitten.";
      $("importCode").hidden = true; $("importJa").hidden = true; $("importNein").textContent = "Schliessen";
      $("importDialog").showModal();
      return;
    }
    empfangen = { n: String(d.n || "Gegner").slice(0, 30), c: d.c };
    $("importText").textContent = "«" + empfangen.n + "» fordert Sie heraus (" + d.c.split("\n").length + " Zeilen). Der Schneemann kämpft erst, wenn Sie im Duell «Kampf starten» drücken.";
    $("importCode").textContent = d.c; $("importCode").hidden = false; $("importJa").hidden = false; $("importNein").textContent = "Ablehnen";
    $("importDialog").showModal();
  }
  $("importJa").addEventListener("click", function () {
    if (empfangen) { daten.gegner = empfangen; empfangen = null; speichern(); wechseln("duell"); }
    $("importDialog").close();
  });
  $("importNein").addEventListener("click", function () { empfangen = null; $("importDialog").close(); });
  window.addEventListener("hashchange", linkLesen);

  /* ---------- Start ---------- */
  if (!/^(l[1-6]|duell)$/.test(daten.aktuell) || (daten.aktuell !== "duell" && parseInt(daten.aktuell.slice(1), 10) > daten.max)) daten.aktuell = "l1";
  wechseln(daten.aktuell);
  linkLesen();
  window.TurtleArena = { kern: K };
})();
