/* ============================================================
   design.js – Design-Umschalter wie in Kara: Klassisch · Blüte · Winter (siehe designs.css).
   Die Wahl steht in localStorage «turtle.design.v1»; design-start.js setzt sie schon
   im <head>. Bei einer gelösten Kursaufgabe ruft der Kursmodus window.TurtleDesign.erfolg()
   auf: In Blüte steigen dann Blumen auf (wie in Kara), in Winter fallen Flocken.
   ============================================================ */
(function () {
  "use strict";

  var SCHLUESSEL = "turtle.design.v1";
  var DESIGNS = [
    { id: "klassisch", name: "Klassisch", icon: "▦" },
    { id: "bluete", name: "Blüte", icon: "✿" },
    { id: "winter", name: "Winter", icon: "❄" }
  ];
  var root = document.documentElement;
  var KEINE_BEWEGUNG = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ids() { return DESIGNS.map(function (d) { return d.id; }); }
  // Ohne gespeicherte Wahl: 1. Dezember bis 6. Januar «winter», sonst «klassisch» (wie design-start.js)
  function automatisch(datum) {
    var d = datum || new Date(), m = d.getMonth();
    return (m === 11 || (m === 0 && d.getDate() <= 6)) ? "winter" : "klassisch";
  }
  function gewaehlt() {
    var id = null;
    try { id = localStorage.getItem(SCHLUESSEL); } catch (e) { /* gesperrt */ }
    return ids().indexOf(id) >= 0 ? id : null;
  }
  function aktuell() { return root.getAttribute("data-design") || "klassisch"; }
  function speichern(id) { try { localStorage.setItem(SCHLUESSEL, id); } catch (e) { /* gesperrt */ } }

  function anwenden(id) {
    if (ids().indexOf(id) < 0) id = "klassisch";
    if (id === "klassisch") root.removeAttribute("data-design"); else root.setAttribute("data-design", id);
    beschriften();
  }

  /* ---------- Knopf ---------- */
  var knopf = document.createElement("button");
  knopf.type = "button"; knopf.className = "design-knopf";
  function beschriften() {
    var i = Math.max(0, ids().indexOf(aktuell()));
    var n = DESIGNS[(i + 1) % DESIGNS.length];
    knopf.textContent = DESIGNS[i].icon + " " + DESIGNS[i].name;
    knopf.dataset.ziel = n.id;
    knopf.title = "Zum Design «" + n.name + "» wechseln";
    knopf.setAttribute("aria-label", "Design wechseln, jetzt: " + DESIGNS[i].name + ", als Nächstes: " + n.name);
  }
  knopf.addEventListener("click", function () { var z = knopf.dataset.ziel; speichern(z); anwenden(z); });
  document.body.appendChild(knopf);
  // Gäste im Winter (nur CSS-Animation, siehe designs.css): Schneemann, Schneeball, Skifahrer mit Spur
  function gast(klasse, html) { var e = document.createElement("div"); e.className = klasse; e.setAttribute("aria-hidden", "true"); e.innerHTML = html; return e; }
  var vorne = gast("winter-vorne", ""), hinten = gast("winter-hinten", "");
  var mann = vorne.appendChild(gast("winter-schneemann", "<span>⛄</span>"));
  vorne.appendChild(gast("winter-ball", "<i></i>"));
  var ski = vorne.appendChild(gast("winter-ski", "⛷️"));
  var spur = hinten.appendChild(gast("winter-spur", "<svg><path pathLength='1'></path><path pathLength='1'></path></svg>"));
  document.body.appendChild(vorne); document.body.appendChild(hinten);
  // Taste S: Skifahrer, F: Schneemann, M: Musik (nur im Winter, nicht beim Tippen, nicht im Vollbild)
  function sofort(teile, ms) {
    teile.forEach(function (e) { e.classList.remove("sofort"); });
    void document.body.offsetWidth;
    teile.forEach(function (e) { e.classList.add("sofort"); });
    setTimeout(function () { teile.forEach(function (e) { e.classList.remove("sofort"); }); }, ms);
  }
  /* Skifahrer: Slalom entlang dem rechten Rand; Pfad und Spur passen zur Fensterhöhe (Web Animations) */
  var fahrt = null, spurPfade = spur.querySelectorAll("path");
  function skiBereit() {
    return !!(ski.animate && window.CSS && CSS.supports && CSS.supports("offset-path", "path('M0 0L1 1')")) && !KEINE_BEWEGUNG;
  }
  function skifahrt(neu) {
    if (!skiBereit() || aktuell() !== "winter" || document.body.hasAttribute("data-vollbild")) return;
    if (fahrt) { if (!neu) return; fahrt.forEach(function (a) { a.cancel(); }); fahrt = null; }
    var W = window.innerWidth, H = window.innerHeight, x0 = W - 28, a = 14, lang = 190, pts = [[], [], []], y;
    for (y = -30; y <= H + 30; y += 6) {
      var dx = a * Math.sin((y + 30) / lang * 2 * Math.PI);
      pts[0].push((x0 + dx).toFixed(1) + " " + y); pts[1].push((x0 + dx - 3.5).toFixed(1) + " " + y); pts[2].push((x0 + dx + 3.5).toFixed(1) + " " + y);
    }
    var d = function (p) { return "M" + p.join("L"); };
    spurPfade[0].setAttribute("d", d(pts[1])); spurPfade[1].setAttribute("d", d(pts[2]));
    ski.style.offsetPath = "path('" + d(pts[0]) + "')";
    var dauer = Math.max(6000, H * 12), opt = { duration: dauer, easing: "linear", fill: "both" };
    spur.style.visibility = "visible"; ski.style.visibility = "visible";
    var an = [ski.animate([{ offsetDistance: "0%" }, { offsetDistance: "100%" }], opt)];
    for (var i = 0; i < spurPfade.length; i++) an.push(spurPfade[i].animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], opt));
    fahrt = an;
    an[0].onfinish = function () {
      ski.style.visibility = "hidden";
      var aus = spur.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 4000, fill: "both" });
      fahrt = an.concat([aus]);
      aus.onfinish = function () { fahrt.forEach(function (x) { x.cancel(); }); fahrt = null; spur.style.visibility = "hidden"; };
    };
  }
  // von selbst: zuerst nach 41 s, dann alle 97 s (nur bei sichtbarer Seite)
  setTimeout(function () { skifahrt(false); setInterval(function () { if (!document.hidden) skifahrt(false); }, 97000); }, 41000);

  /* Musik (Taste M oder Knopf ♪): «Jingle Bells» (gemeinfrei), mit Web Audio erzeugt, nur auf Knopfdruck */
  var MELODIE = (function () {
    var n = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.0 }, t = [], s =
      "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 " +
      "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1 F1 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4";
    s.split(" ").forEach(function (x) { t.push([n[x[0]], parseFloat(x.slice(1))]); });
    return t;
  })();
  var ton = null, tonTimer = null, musikKnopf = document.createElement("button");
  musikKnopf.type = "button"; musikKnopf.className = "design-musik"; musikKnopf.textContent = "♪";
  musikKnopf.title = "Musik ein/aus (Taste M)"; musikKnopf.setAttribute("aria-label", "Musik ein oder aus");
  musikKnopf.setAttribute("aria-pressed", "false");
  musikKnopf.addEventListener("click", function () { musikSchalten(); });
  document.body.appendChild(musikKnopf);
  function musikStopp() {
    clearTimeout(tonTimer); tonTimer = null;
    if (ton) { try { ton.close(); } catch (e) { /* schon zu */ } ton = null; }
    musikKnopf.setAttribute("aria-pressed", "false");
  }
  function musikSpielen() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ton = new AC();
    var gesamt = 0, beat = 0.34, t0 = ton.currentTime + 0.1;
    var master = ton.createGain(); master.gain.value = 0.09; master.connect(ton.destination);
    MELODIE.forEach(function (nz) {
      var o = ton.createOscillator(), g = ton.createGain(), von = t0 + gesamt * beat, bis = von + nz[1] * beat;
      o.type = "triangle"; o.frequency.value = nz[0];
      g.gain.setValueAtTime(0.0001, von); g.gain.exponentialRampToValueAtTime(1, von + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, bis - 0.03);
      o.connect(g); g.connect(master); o.start(von); o.stop(bis);
      gesamt += nz[1];
    });
    musikKnopf.setAttribute("aria-pressed", "true");
    tonTimer = setTimeout(function () { var an = ton; ton = null; try { an.close(); } catch (e) { /* zu */ } musikSpielen(); }, (gesamt * beat + 1.5) * 1000);
  }
  function musikSchalten() { if (ton) musikStopp(); else musikSpielen(); }
  new MutationObserver(function () { if (aktuell() !== "winter" && ton) musikStopp(); }).observe(root, { attributes: true, attributeFilter: ["data-design"] });

  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || aktuell() !== "winter" || KEINE_BEWEGUNG) return;
    if (document.body.hasAttribute("data-vollbild")) return;
    var t = ev.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || (t.closest && t.closest(".CodeMirror")))) return;
    var k = (ev.key || "").toLowerCase();
    if (k === "s") skifahrt(true);
    else if (k === "f") sofort([mann], 6200);
    else if (k === "m") musikSchalten();
  });
  anwenden(gewaehlt() || automatisch());

  // Im Kurs stehen oben rechts schon Knöpfe (Übersicht, Konzepte, ⋯): dort reiht sich der Knopf ein,
  // statt darüber zu schweben. Der Kursmodus setzt «im-kurs» erst nach dem Laden des Kurses.
  function platzieren() {
    var leiste = document.getElementById("kursLeiste");
    var imKurs = document.body.classList.contains("im-kurs") && leiste && !leiste.hidden;
    var ziel = imKurs ? leiste : document.body;
    if (knopf.parentNode !== ziel) ziel.appendChild(knopf);
    knopf.classList.toggle("in-leiste", !!imKurs);
    var mk = document.querySelector(".design-musik");
    if (mk) { if (mk.parentNode !== ziel) ziel.insertBefore(mk, knopf); mk.classList.toggle("in-leiste", !!imKurs); }
  }
  var beobachter = new MutationObserver(platzieren);
  beobachter.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  if (document.getElementById("kursLeiste")) beobachter.observe(document.getElementById("kursLeiste"), { attributes: true, attributeFilter: ["hidden"] });
  platzieren();
  window.addEventListener("storage", function (ev) { if (ev.key === SCHLUESSEL && ev.newValue) anwenden(ev.newValue); });

  /* ---------- Aufsteigende Blumen (Blüte) bzw. fallende Flocken (Winter) bei Erfolg ---------- */
  var FIGUREN = {
    bluete: { zeichen: ["🌸", "🌷", "💖", "✨", "🦋"], faellt: false },
    winter: { zeichen: ["❄", "⛄", "🎄", "✨", "❄️"], faellt: true }
  };
  function erfolg() {
    var set = FIGUREN[aktuell()];
    if (!set || KEINE_BEWEGUNG) return;
    for (var i = 0; i < 14; i++) (function (i) {
      setTimeout(function () {
        var e = document.createElement("span");
        e.className = "design-aufstieg" + (set.faellt ? " faellt" : ""); e.setAttribute("aria-hidden", "true");
        e.textContent = set.zeichen[Math.floor(Math.random() * set.zeichen.length)];
        e.style.left = (4 + Math.random() * 90) + "vw";
        e.style.fontSize = (1.6 + Math.random() * 1.8) + "rem";
        document.body.appendChild(e);
        setTimeout(function () { e.remove(); }, 3100);
      }, i * 120);
    })(i);
  }

  window.TurtleDesign = { erfolg: erfolg, aktuell: aktuell, automatisch: automatisch };
})();
