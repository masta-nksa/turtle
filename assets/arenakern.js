/* ============================================================
   arenakern.js – Spielregeln der Arena «Kampfschneemann» (ohne DOM, mit node testbar).
   Zwei Schneemänner kämpfen in einem runden Ring. Jeder Befehl dauert eine feste Zahl Ticks;
   alles ist deterministisch (kein Zufall). Koordinaten wie in der Mathematik: y nach oben,
   Richtung 0° = nach rechts, positive Drehung = nach links.
   ============================================================ */
(function (wurzel) {
  "use strict";

  var RING = 200;          // Radius des Rings
  var KOERPER = 14;        // Radius eines Schneemanns
  var TEMPO_VOR = 4;       // Einheiten pro Tick
  var TEMPO_DREHEN = 6;    // Grad pro Tick
  var BALL_TEMPO = 10, BALL_REICHWEITE = 260, BALL_SCHADEN = 12, BALL_RADIUS = 18;
  var WURF_KOSTEN = 20, WURF_DAUER = 8, DUCK_DAUER = 10;
  var REMPEL_SCHADEN = 4, REMPEL_PAUSE = 6, RAND_SCHADEN = 2;
  var MAX_TICKS = 1800;

  // Befehle der Schneemänner: ab = Level, an = Zahl der Argumente (min, max), tupel = Ergebnis ist ein Paar.
  // Turtle-Namen (forward, left, heading …) verhalten sich wie in der Turtle; neu sind throw_snowball, duck, wait und enemy_*.
  var BEFEHLE = {
    forward: { ab: 1, an: [1, 1] }, backward: { ab: 1, an: [1, 1] }, left: { ab: 1, an: [1, 1] }, right: { ab: 1, an: [1, 1] },
    wait: { ab: 1, an: [1, 1] },
    throw_snowball: { ab: 2, an: [0, 0] },
    enemy_distance: { ab: 4, an: [0, 0] }, enemy_angle: { ab: 4, an: [0, 0] }, enemy_pos: { ab: 4, an: [0, 0], tupel: true },
    at_edge: { ab: 4, an: [0, 0] }, heading: { ab: 4, an: [0, 0] }, xcor: { ab: 4, an: [0, 0] }, ycor: { ab: 4, an: [0, 0] },
    position: { ab: 4, an: [0, 0], tupel: true }, distance: { ab: 4, an: [1, 2] }, towards: { ab: 4, an: [1, 2] },
    setheading: { ab: 4, an: [1, 1] },
    duck: { ab: 5, an: [0, 0] }, life: { ab: 5, an: [0, 0] }, energy: { ab: 5, an: [0, 0] }, enemy_life: { ab: 5, an: [0, 0] }
  };
  // Kurzformen der Turtle und die ersten deutschen Namen (laufen weiter, stehen aber nicht in der Doku)
  var ALIAS = {
    fd: "forward", back: "backward", bk: "backward", lt: "left", rt: "right", seth: "setheading", pos: "position",
    vor: "forward", drehe_links: "left", drehe_rechts: "right", warte: "wait", wirf: "throw_snowball", ducke: "duck",
    abstand: "enemy_distance", winkel_zum_gegner: "enemy_angle", am_rand: "at_edge", leben: "life", energie: "energy", gegner_leben: "enemy_life"
  };

  var LEVEL = [
    { nr: 1, name: "Erste Schritte", ziel: "Schubsen Sie den Schneemann mit «forward» und den Drehbefehlen aus dem Ring oder ausser Gefecht.",
      bot: "ruhig", botName: "Ruhiger Schneemann",
      neu: "forward(n), backward(n), left(w), right(w), wait(n)" },
    { nr: 2, name: "Schneebälle", ziel: "Drehen Sie sich zum Gegner und werfen Sie Schneebälle.",
      bot: "ruhig", botName: "Zielscheibe", neu: "throw_snowball() (kostet 20 Energie)" },
    { nr: 3, name: "Schleifen", ziel: "Der Gegner läuft Kreise. Wiederholen Sie Befehle mit for oder while.",
      bot: "kreis", botName: "Kreisläufer", neu: "Schleifen: for, while" },
    { nr: 4, name: "Sensoren", ziel: "Der Gegner weicht aus. Fragen Sie Abstand und Richtung ab und entscheiden Sie mit if.",
      bot: "ausweich", botName: "Ausweicher", neu: "enemy_distance(), enemy_angle(), at_edge(), heading(), xcor(), ycor(), position(), distance(), towards(), setheading()" },
    { nr: 5, name: "Ducken und Energie", ziel: "Der Gegner wirft zurück. Ducken Sie sich im richtigen Moment und achten Sie auf Ihre Energie.",
      bot: "werfer", botName: "Werfer", neu: "duck(), life(), energy(), enemy_life()" },
    { nr: 6, name: "Meisterkampf", ziel: "Besiegen Sie den Meister mit allem, was Sie gelernt haben.",
      bot: "meister", botName: "Meister", neu: "alle Befehle" }
  ];

  // Bot-Programme (Python); laufen genau wie Programme der Schüler
  var BOTS = {
    ruhig: "from turtle import *\n\nwhile True:\n    wait(50)\n",
    kreis: "from turtle import *\n\nwhile True:\n    forward(30)\n    left(45)\n",
    ausweich: "from turtle import *\n\nwhile True:\n    if at_edge():\n        left(150)\n    elif enemy_distance() < 90:\n        right(90)\n        forward(50)\n    else:\n        wait(5)\n",
    werfer: "from turtle import *\n\nwhile True:\n    w = enemy_angle()\n    if w > 8:\n        left(w)\n    elif w < -8:\n        right(-w)\n    else:\n        throw_snowball()\n",
    meister: "from turtle import *\n\nwhile True:\n    w = enemy_angle()\n    if at_edge():\n        left(150)\n        forward(40)\n    elif w > 6:\n        left(w)\n    elif w < -6:\n        right(-w)\n    elif enemy_distance() < 60:\n        duck()\n        left(180)\n        forward(80)\n    elif energy() >= 20:\n        throw_snowball()\n    else:\n        duck()\n"
  };

  function norm(w) { w = w % 360; if (w > 180) w -= 360; if (w <= -180) w += 360; return w; }
  function klemmen(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function zahl(a, standard) { var n = Math.round(Number(a)); return isFinite(n) ? n : standard; }
  function rad(g) { return g * Math.PI / 180; }

  function neu(opt) {
    opt = opt || {};
    var a = {
      tick: 0, maxTicks: opt.maxTicks || MAX_TICKS, baelle: [], ende: null,
      f: [
        { x: -110, y: 0, w: 0, leben: 100, energie: 100, aktion: null, duckt: false, rempel: 0, regen: 0 },
        { x: 110, y: 0, w: 180, leben: 100, energie: 100, aktion: null, duckt: false, rempel: 0, regen: 0 }
      ]
    };

    function gegner(i) { return a.f[1 - i]; }
    function abstand(i) { var p = a.f[i], q = gegner(i); return Math.hypot(q.x - p.x, q.y - p.y); }
    function winkelZum(i) {
      var p = a.f[i], q = gegner(i);
      return norm(Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI - p.w);
    }

    // Beginnt einen Befehl (nur wenn der Kämpfer frei ist). Sensoren kosten einen Tick.
    function r1(x) { return Math.round(x * 10) / 10; }
    function ziel(args) {   // Punkt als (x, y) oder als Paar
      var p = args[0];
      if (args.length === 1 && Array.isArray(p)) return [Number(p[0]), Number(p[1])];
      return [Number(args[0]), Number(args[1])];
    }

    // Beginnt einen Befehl (nur wenn der Kämpfer frei ist). Abfragen kosten einen Tick.
    // args: Liste der Argumente (Zahlen oder ein Zahlenpaar). Rückgabe false: unbekannter Befehl.
    a.start = function (i, name, args) {
      var f = a.f[i], n, z;
      args = Array.isArray(args) ? args : (args === null || args === undefined ? [] : [args]);
      name = ALIAS[name] || name;
      if (f.aktion || a.ende) return false;
      function sensor(w) { f.aktion = { typ: "sensor", rest: 1, wert: w }; }
      switch (name) {
        case "forward": case "backward":
          n = klemmen(zahl(args[0], 0), -200, 200); if (name === "backward") n = -n;
          f.aktion = { typ: "vor", rest: Math.max(1, Math.ceil(Math.abs(n) / TEMPO_VOR)), strecke: n }; break;
        case "left": case "right":
          n = klemmen(zahl(args[0], 0), -720, 720); if (name === "right") n = -n;
          f.aktion = { typ: "drehe", rest: Math.max(1, Math.ceil(Math.abs(n) / TEMPO_DREHEN)), winkel: n }; break;
        case "setheading":
          n = norm(Number(args[0]) - f.w); if (!isFinite(n)) n = 0;
          f.aktion = { typ: "drehe", rest: Math.max(1, Math.ceil(Math.abs(n) / TEMPO_DREHEN)), winkel: n }; break;
        case "wait": f.aktion = { typ: "warte", rest: klemmen(zahl(args[0], 1), 1, 100) }; break;
        case "throw_snowball":
          f.aktion = { typ: "wirf", rest: WURF_DAUER, hat: f.energie >= WURF_KOSTEN };
          if (f.aktion.hat) f.energie -= WURF_KOSTEN;
          break;
        case "duck": f.aktion = { typ: "ducke", rest: DUCK_DAUER }; f.duckt = true; break;
        case "enemy_distance": sensor(Math.round(abstand(i))); break;
        case "enemy_angle": sensor(Math.round(winkelZum(i))); break;
        case "enemy_pos": sensor([r1(gegner(i).x), r1(gegner(i).y)]); break;
        case "at_edge": sensor(Math.hypot(f.x, f.y) > RING - KOERPER - 20); break;
        case "life": sensor(Math.round(f.leben)); break;
        case "energy": sensor(Math.round(f.energie)); break;
        case "enemy_life": sensor(Math.round(gegner(i).leben)); break;
        case "heading": sensor(r1((f.w + 360) % 360)); break;
        case "xcor": sensor(r1(f.x)); break;
        case "ycor": sensor(r1(f.y)); break;
        case "position": sensor([r1(f.x), r1(f.y)]); break;
        case "distance": z = ziel(args); sensor(isFinite(z[0] + z[1]) ? r1(Math.hypot(z[0] - f.x, z[1] - f.y)) : 0); break;
        case "towards": z = ziel(args); sensor(isFinite(z[0] + z[1]) ? r1((Math.atan2(z[1] - f.y, z[0] - f.x) * 180 / Math.PI + 360) % 360) : 0); break;
        default: return false;
      }
      return true;
    };

    function schaden(f, s) { f.leben = Math.max(0, f.leben - s); }

    function ringPruefen(f) {
      var d = Math.hypot(f.x, f.y), max = RING - KOERPER;
      if (d > max) { f.x *= max / d; f.y *= max / d; schaden(f, RAND_SCHADEN); }
    }

    function aufeinander(i) {
      var p = a.f[i], q = gegner(i), d = abstand(i), min = 2 * KOERPER;
      if (d >= min) return;
      if (d < 0.001) { q.x += 1; d = 1; }
      var nx = (q.x - p.x) / d, ny = (q.y - p.y) / d, tief = min - d;
      // der Schiebende rempelt (nur in Fahrtrichtung, mit Pause)
      var vorn = Math.cos(rad(p.w)) * nx + Math.sin(rad(p.w)) * ny;
      var schiebt = p.aktion && p.aktion.typ === "vor" && p.aktion.strecke > 0 && vorn > 0.3;
      if (schiebt && p.rempel === 0) { schaden(q, REMPEL_SCHADEN); p.rempel = REMPEL_PAUSE; }
      p.x -= nx * tief / 2; p.y -= ny * tief / 2; q.x += nx * tief / 2; q.y += ny * tief / 2;
      if (schiebt) { q.x += nx * 3; q.y += ny * 3; }
    }

    a.schritt = function () {
      var fertig = [], i, f;
      if (a.ende) return { fertig: fertig, ende: a.ende };
      a.tick++;

      for (i = 0; i < 2; i++) {
        f = a.f[i]; var ak = f.aktion;
        if (f.rempel > 0) f.rempel--;
        if (++f.regen >= 3) { f.regen = 0; f.energie = Math.min(100, f.energie + 1); }
        if (!ak) continue;
        if (ak.typ === "vor") {
          var s = Math.min(TEMPO_VOR, Math.abs(ak.strecke)) * (ak.strecke < 0 ? -1 : 1);
          f.x += Math.cos(rad(f.w)) * s; f.y += Math.sin(rad(f.w)) * s; ak.strecke -= s;
        } else if (ak.typ === "drehe") {
          var d = Math.min(TEMPO_DREHEN, Math.abs(ak.winkel)) * (ak.winkel < 0 ? -1 : 1);
          f.w = norm(f.w + d); ak.winkel -= d;
        } else if (ak.typ === "wirf" && ak.rest === WURF_DAUER / 2 && ak.hat) {
          a.baelle.push({ x: f.x + Math.cos(rad(f.w)) * KOERPER, y: f.y + Math.sin(rad(f.w)) * KOERPER, w: f.w, von: i, rest: Math.ceil(BALL_REICHWEITE / BALL_TEMPO) });
        }
        ak.rest--;
        if (ak.rest <= 0) {
          if (ak.typ === "ducke") f.duckt = false;
          fertig.push({ i: i, wert: ak.typ === "sensor" ? ak.wert : null });
          f.aktion = null;
        }
      }
      aufeinander(0); aufeinander(1);
      ringPruefen(a.f[0]); ringPruefen(a.f[1]);

      // Schneebälle
      a.baelle = a.baelle.filter(function (b) {
        b.x += Math.cos(rad(b.w)) * BALL_TEMPO; b.y += Math.sin(rad(b.w)) * BALL_TEMPO; b.rest--;
        var z = a.f[1 - b.von];
        if (Math.hypot(z.x - b.x, z.y - b.y) <= BALL_RADIUS) { if (!z.duckt) schaden(z, BALL_SCHADEN); return false; }
        return b.rest > 0 && Math.hypot(b.x, b.y) < RING + 30;
      });

      var l0 = a.f[0].leben, l1 = a.f[1].leben;
      if (l0 <= 0 || l1 <= 0) a.ende = { sieger: l0 > 0 ? 0 : l1 > 0 ? 1 : -1, grund: "ko" };
      else if (a.tick >= a.maxTicks) a.ende = { sieger: l0 > l1 ? 0 : l1 > l0 ? 1 : -1, grund: "zeit" };
      return { fertig: fertig, ende: a.ende };
    };
    return a;
  }

  var kern = { neu: neu, BEFEHLE: BEFEHLE, ALIAS: ALIAS, LEVEL: LEVEL, BOTS: BOTS, RING: RING, KOERPER: KOERPER, MAX_TICKS: MAX_TICKS };
  if (typeof module !== "undefined" && module.exports) module.exports = kern; else wurzel.ArenaKern = kern;
})(typeof window !== "undefined" ? window : this);
