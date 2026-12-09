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
  var spur = hinten.appendChild(gast("winter-spur", ""));
  document.body.appendChild(vorne); document.body.appendChild(hinten);
  // Taste S: Skifahrer, Taste F: Schneemann sofort (nur im Winter, nicht beim Tippen, nicht im Vollbild)
  function sofort(teile, ms) {
    teile.forEach(function (e) { e.classList.remove("sofort"); });
    void document.body.offsetWidth;
    teile.forEach(function (e) { e.classList.add("sofort"); });
    setTimeout(function () { teile.forEach(function (e) { e.classList.remove("sofort"); }); }, ms);
  }
  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || aktuell() !== "winter" || KEINE_BEWEGUNG) return;
    if (document.body.hasAttribute("data-vollbild")) return;
    var t = ev.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || (t.closest && t.closest(".CodeMirror")))) return;
    var k = (ev.key || "").toLowerCase();
    if (k === "s") sofort([ski, spur], 20500);
    else if (k === "f") sofort([mann], 6200);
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
