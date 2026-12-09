/* ============================================================
   arenabefehle.js – Doku der Arena «Kampfschneemann»: Kurzreferenz (Befehle) und Konzepte.
   Gleiches Format wie befehle.js (erzeuge baut Verzeichnis und Suche); Beispiele laufen in der Arena
   mit «from turtle import *» davor. Ohne DOM, auch mit node testbar. Setzt window.TurtleBefehle neu
   (die Arena hat nur diese Doku); doku.js und die Kurzhilfe in arena.js benutzen sie.
   ============================================================ */
(function (global) {
  "use strict";

  var LISTE = [
    "# Arena",
    "Bewegen",
    [["forward", "fd"], "forward(distance)", "Der Schneemann geht «distance» Schritte vorwärts, 4 Schritte pro Tick. Wer dabei den Gegner anschiebt, verletzt ihn.",
      { bsp: "forward(100)", ab: 1, such: "vorwärts gehen laufen schubsen rempeln angreifen", siehe: ["backward", "left", "wait"] }],
    [["backward", "back", "bk"], "backward(distance)", "Geht rückwärts, ohne sich zu drehen.",
      { bsp: "backward(50)", ab: 1, such: "rückwärts zurück ausweichen", siehe: ["forward"] }],
    [["left", "lt"], "left(angle)", "Dreht um «angle» Grad nach links, 6 Grad pro Tick.",
      { bsp: "left(90)\nforward(50)", ab: 1, such: "links drehen winkel grad", siehe: ["right", "setheading"] }],
    [["right", "rt"], "right(angle)", "Dreht um «angle» Grad nach rechts.",
      { bsp: "right(45)\nforward(50)", ab: 1, such: "rechts drehen winkel grad", siehe: ["left", "setheading"] }],
    [["setheading", "seth"], "setheading(angle)", "Dreht auf eine feste Richtung, egal wohin der Schneemann vorher schaute: 0 = rechts, 90 = oben, 180 = links, 270 = unten.",
      { bsp: "setheading(90)\nforward(50)", ab: 4, such: "richtung ausrichten norden oben unten", siehe: ["heading", "left", "towards"] }],
    [["wait"], "wait(ticks)", "Wartet «ticks» Ticks, höchstens 100. Nützlich, um Energie zu sammeln oder dem Gegner zuzuschauen.",
      { bsp: "forward(40)\nwait(10)\nforward(40)", ab: 1, such: "warten pause abwarten energie", siehe: ["energy", "duck"] }],

    "Werfen und Ducken",
    [["throw_snowball"], "throw_snowball()", "Wirft einen Schneeball in Blickrichtung. Das dauert 8 Ticks und kostet 20 Energie; ohne genug Energie fliegt nichts. Ein Treffer macht 12 Schaden.",
      { bsp: "throw_snowball()\nthrow_snowball()", ab: 2, such: "werfen schneeball schiessen angreifen treffen schaden energie", siehe: ["energy", "enemy_angle", "duck"] }],
    [["duck"], "duck()", "Der Schneemann duckt sich 10 Ticks lang: Schneebälle treffen nicht. Er kann in dieser Zeit nichts anderes tun.",
      { bsp: "duck()\nforward(20)", ab: 5, such: "ducken schützen ausweichen verteidigen", siehe: ["throw_snowball", "wait"] }],

    "Abfragen",
    [["enemy_distance"], "enemy_distance()", "Abstand zum Gegner in Schritten (Mitte zu Mitte). Jede Abfrage kostet einen Tick.",
      { bsp: "print(enemy_distance())", ab: 4, such: "abstand entfernung nah fern gegner", siehe: ["enemy_angle", "enemy_pos", "distance"] }],
    [["enemy_angle"], "enemy_angle()", "Winkel zum Gegner, von der Blickrichtung aus: positiv = der Gegner ist links, negativ = rechts, 0 = genau voraus.",
      { bsp: "print(enemy_angle())", ab: 4, such: "winkel richtung gegner zielen ausrichten drehen", siehe: ["left", "right", "enemy_pos", "towards"] }],
    [["enemy_pos"], "enemy_pos()", "Ort des Gegners als Paar (x, y).",
      { bsp: "x, y = enemy_pos()\nprint(x, y)", ab: 4, such: "position ort koordinaten gegner", siehe: ["position", "towards", "distance"] }],
    [["at_edge"], "at_edge()", "True, wenn der Schneemann nahe am Rand des Rings steht. Am Rand verliert man Leben.",
      { bsp: "print(at_edge())", ab: 4, such: "rand ring grenze wand", siehe: ["xcor", "ycor"] }],
    [["life"], "life()", "Eigene Lebenspunkte, 100 am Anfang.",
      { bsp: "print(life())", ab: 5, such: "leben lebenspunkte gesundheit", siehe: ["enemy_life", "energy"] }],
    [["energy"], "energy()", "Eigene Energie (0 bis 100). Würfe kosten 20; alle 3 Ticks kommt 1 dazu.",
      { bsp: "print(energy())", ab: 5, such: "energie kraft werfen laden", siehe: ["throw_snowball", "wait"] }],
    [["enemy_life"], "enemy_life()", "Lebenspunkte des Gegners.",
      { bsp: "print(enemy_life())", ab: 5, such: "leben gegner lebenspunkte", siehe: ["life"] }],

    "Ort und Richtung (wie die Turtle)",
    [["heading"], "heading()", "Blickrichtung in Grad: 0 = rechts, 90 = oben.",
      { bsp: "left(90)\nprint(heading())", ab: 4, such: "richtung blick winkel", siehe: ["setheading", "enemy_angle"] }],
    [["xcor"], "xcor()", "x-Koordinate des Schneemanns. Die Mitte des Rings ist (0, 0), der Ring reicht etwa von −200 bis 200.",
      { bsp: "print(xcor())", ab: 4, such: "koordinate x ort waagrecht", siehe: ["ycor", "position"] }],
    [["ycor"], "ycor()", "y-Koordinate des Schneemanns.",
      { bsp: "print(ycor())", ab: 4, such: "koordinate y ort senkrecht", siehe: ["xcor", "position"] }],
    [["position", "pos"], "position()", "Ort des Schneemanns als Paar (x, y).",
      { bsp: "x, y = position()\nprint(x, y)", ab: 4, such: "ort koordinaten standort", siehe: ["xcor", "ycor", "enemy_pos"] }],
    [["distance"], "distance(x, y=None)", "Abstand vom Schneemann zum Punkt (x, y). Statt zwei Zahlen geht auch ein Paar, zum Beispiel enemy_pos().",
      { bsp: "print(distance(0, 0))\nprint(distance(enemy_pos()))", ab: 4, such: "abstand entfernung punkt mitte", siehe: ["enemy_distance", "towards"] }],
    [["towards"], "towards(x, y=None)", "Richtung vom Schneemann zum Punkt (x, y) in Grad (0 bis 360, wie heading). Auch mit einem Paar.",
      { bsp: "print(towards(0, 0))\nsetheading(towards(0, 0))", ab: 4, such: "richtung zielen punkt mitte", siehe: ["heading", "setheading", "enemy_angle"] }],

    "Python für den Kampf",
    [["for"], "for i in range(n):", "Wiederholt die eingerückten Befehle genau n-mal.",
      { bsp: "for i in range(4):\n    forward(30)\n    left(90)", such: "schleife wiederholen mal zählen", siehe: ["while", "range"] }],
    [["range"], "range(stop)", "Zählt von 0 bis stop − 1; wird mit «for» benutzt.",
      { bsp: "for i in range(3):\n    throw_snowball()", such: "zählen schleife anzahl", siehe: ["for"] }],
    [["while"], "while condition:", "Wiederholt die eingerückten Befehle, solange die Bedingung stimmt. «while True:» wiederholt bis zum Ende des Kampfs.",
      { bsp: "while True:\n    throw_snowball()\n    wait(5)", such: "schleife endlos immer solange wiederholen", siehe: ["for", "if"] }],
    [["if", "elif", "else"], "if condition:", "Führt die eingerückten Befehle nur aus, wenn die Bedingung stimmt; mit elif und else gibt es weitere Möglichkeiten.",
      { bsp: "if enemy_distance() < 100:\n    throw_snowball()\nelse:\n    forward(50)", such: "wenn sonst bedingung entscheiden vergleich", siehe: ["while", "enemy_distance"] }]
  ];

  var KONZEPTE = [
    { id: "arena-regeln", titel: "Regeln der Arena", kurz: "Ticks, Leben, Energie, Rand und wer gewinnt.",
      befehle: ["forward", "throw_snowball", "duck", "wait"], such: "regeln tick leben energie rand schaden sieg gewinnen schubsen ring zeit",
      text: "Zwei Schneemänner kämpfen in einem runden Ring. Jeder Befehl dauert eine feste Zahl Ticks; beide Programme laufen im Gleichschritt, darum ist der Kampf fair.\n\n```\nforward(100)       # 25 Ticks: 4 Schritte pro Tick\nleft(90)           # 15 Ticks: 6 Grad pro Tick\nthrow_snowball()   # 8 Ticks, kostet 20 Energie\nduck()             # 10 Ticks, Schneebälle treffen nicht\n```\n\n## Leben und Energie\n\nJeder Schneemann startet mit 100 Leben und 100 Energie. Ein Schneeball, der trifft, macht 12 Schaden. Würfe kosten 20 Energie; alle 3 Ticks kommt 1 Energie dazu.\n\n## Schubsen und Rand\n\nWer mit `forward` gegen den Gegner fährt, verletzt ihn (4 Schaden, danach kurz Pause) und schiebt ihn weg. Wer an den Rand des Rings gedrängt wird, verliert dort jeden Tick 2 Leben.\n\n## Wer gewinnt\n\nGewonnen hat, wer den Gegner auf 0 Leben bringt. Nach 1800 Ticks gewinnt, wer mehr Leben hat; sonst ist es unentschieden.\n\n## Stolpersteine\n\n- Wer mehr wirft, als die Energie hergibt, wirft ins Leere: Prüfen Sie `energy()` oder warten Sie.\n- Jede Abfrage wie `enemy_angle()` kostet einen Tick; eine Schleife nur mit Abfragen und ohne Bewegung bringt nichts.\n- Ein Programm, das keine Befehle mehr abgibt, bleibt stehen; nach 6 Sekunden wird es angehalten." },
    { id: "arena-schleifen", titel: "Wiederholen im Kampf", kurz: "for und while: Befehle wiederholen, bis der Kampf zu Ende ist.",
      befehle: ["for", "while", "range"], such: "schleife wiederholen endlos solange mal for while",
      text: "Ein Kampf dauert lange, ein Programm ohne Schleife ist aber schnell zu Ende, dann bleibt der Schneemann stehen. Mit einer Schleife wiederholen Sie Befehle.\n\n```\nfor i in range(10):\n    throw_snowball()      # genau 10 Würfe\n```\n\nFür «immer, bis der Kampf zu Ende ist» eignet sich `while True`:\n\n```\nwhile True:\n    throw_snowball()\n    wait(10)\n```\n\n## Stolpersteine\n\n- Der Doppelpunkt am Ende der `for`- und `while`-Zeile darf nicht fehlen; die Befehle darunter sind eingerückt.\n- Eine `while True`-Schleife braucht mindestens einen Kampfbefehl (zum Beispiel `wait(1)`), sonst steht der Schneemann nur da und wartet auf nichts." },
    { id: "arena-sensoren", titel: "Abfragen und Entscheiden", kurz: "Mit if auf den Gegner reagieren: Winkel, Abstand, Energie.",
      befehle: ["enemy_angle", "enemy_distance", "at_edge", "energy", "if"], such: "sensor abfrage reagieren entscheiden zielen winkel abstand energie bedingung",
      text: "Ein guter Schneemann schaut nicht blind drauflos, er fragt ab und entscheidet. `enemy_angle()` sagt, wie viele Grad der Gegner neben Ihrer Blickrichtung liegt: positiv links, negativ rechts.\n\n```\nwhile True:\n    w = enemy_angle()\n    if w > 8:\n        left(w)            # Gegner links: dorthin drehen\n    elif w < -8:\n        right(-w)          # Gegner rechts: dorthin drehen\n    else:\n        throw_snowball()   # Gegner voraus: werfen\n```\n\n## Mehr Entscheidungen\n\n```\nwhile True:\n    if at_edge():\n        left(150)          # weg vom Rand\n        forward(40)\n    elif energy() >= 20:\n        throw_snowball()\n    else:\n        duck()             # Energie sammeln und dabei geschützt sein\n```\n\n## Stolpersteine\n\n- Winkel mit Vorzeichen: Für `right` brauchen Sie die positive Zahl, also `right(-w)`, wenn `w` negativ ist.\n- Jede Abfrage kostet einen Tick; speichern Sie das Ergebnis in einer Variablen (`w = enemy_angle()`), statt es mehrmals abzufragen.\n- Mit `==` vergleichen, nicht mit `=`." },
    { id: "arena-koordinaten", titel: "Ort und Richtung", kurz: "Koordinaten im Ring, Blickrichtung und Zielen mit towards.",
      befehle: ["position", "heading", "towards", "distance", "setheading", "enemy_pos"], such: "koordinaten ort richtung heading towards zielen mitte ring",
      text: "Der Ring ist ein Koordinatensystem wie in der Turtle: Die Mitte ist (0, 0), x wächst nach rechts, y nach oben, der Rand liegt bei etwa 200. Blickrichtung 0 ist rechts, 90 oben.\n\n```\nx, y = position()\nprint(x, y)\nx, y = enemy_pos()\nsetheading(towards(x, y))      # genau auf den Gegner schauen\nforward(distance(x, y) - 40)   # fast hinfahren\n```\n\n`towards` gibt einen Winkel von 0 bis 360 zurück, `enemy_angle()` dagegen einen relativen Winkel von −180 bis 180.\n\n## Stolpersteine\n\n- `setheading` dreht auf eine feste Richtung, `left` und `right` drehen von der aktuellen aus.\n- Der Gegner bewegt sich: Fragen Sie `enemy_pos()` immer neu ab." },
    { id: "arena-duell", titel: "Duell gegen Kollegen", kurz: "Link teilen, Gegner laden, derselbe Ausgang auf beiden Seiten.",
      befehle: [], such: "duell link teilen gegner kollege laden kampf",
      text: "Im Duell kämpft Ihr Schneemann gegen den Schneemann einer Kollegin oder eines Kollegen. Alle Befehle sind frei.\n\n## So geht es\n\n- Klicken Sie «Link zu meinem Schneemann kopieren» und schicken Sie den Link.\n- Wer den Link öffnet, sieht Ihren Code und kann ihn «als Gegner laden». Gestartet wird nie von selbst.\n- Dann schreibt er seinen Schneemann und startet den Kampf im eigenen Browser.\n\n## Warum beide dasselbe sehen\n\nDer Kampf enthält keinen Zufall, und die Plätze im Ring ergeben sich aus den beiden Programmen, nicht aus dem Absender. Wenn Sie zum Vergleich auch Ihren Link zurückschicken, sehen beide denselben Ausgang.\n\n## Stolpersteine\n\n- Ändert eine Seite ihr Programm, ist es ein neuer Kampf; schicken Sie dann einen neuen Link.\n- Sehr lange Programme ergeben sehr lange Links; manche Chatprogramme kürzen sie." }
  ];

  var api = global.TurtleBefehle.erzeuge(LISTE, KONZEPTE);
  api.erzeuge = global.TurtleBefehle.erzeuge;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.TurtleBefehle = api;
})(typeof window !== "undefined" ? window : global);
