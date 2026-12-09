/* ============================================================
   befehle.js – Kurzreferenz (Befehle) und Konzepte für die Kurzhilfe unter dem Editor und die Doku.
   Nur Befehle, die im Tool (Skulpt mit den Anpassungen in laufzeit/skulpt.html) gehen.
   Ohne DOM, auch mit node testbar. Beispiele laufen mit «from turtle import *» davor.
   ============================================================ */
(function (global) {
  "use strict";

  // «# …» = Ebene, anderer Text = Gruppe; sonst [Namen (erster = Hauptname, weitere = Kurzformen), Aufruf, Erklärung, Zusatz]
  // Aufruf in Python-Schreibweise: Parameter mit «=» sind freiwillig (die Doku zeigt sie grau).
  // Zusatz (freiwillig): bsp = Beispiel (nur, wenn es ohne Tasten, Klicks oder Eingaben läuft),
  // such = Stichwörter für die Suche, siehe = verwandte Befehle, ab = Level, ab dem ein Arena-Befehl gilt
  var LISTE = [
    "# Turtle",
    "Bewegen",
    [["forward", "fd"], "forward(distance)", "Bewegt die Turtle um «distance» vorwärts, in die Richtung, in die sie schaut.",
      { bsp: "forward(100)", such: "vorwärts gehen laufen strecke linie strich zeichnen", siehe: ["backward", "left", "goto"] }],
    [["backward", "back", "bk"], "backward(distance)", "Bewegt die Turtle rückwärts, ohne sich zu drehen.",
      { bsp: "backward(50)", such: "rückwärts zurück", siehe: ["forward"] }],
    [["goto", "setpos", "setposition"], "goto(x, y)", "Geht direkt zum Punkt (x, y), egal wohin die Turtle schaut; mit gesenktem Stift entsteht eine Linie.",
      { bsp: "goto(100, 50)\ngoto(0, 0)", such: "punkt koordinaten position springen hingehen verschieben linie", siehe: ["penup", "setx", "home", "pos"] }],
    [["setx"], "setx(x)", "Ändert nur die x-Koordinate; y bleibt.", { bsp: "setx(-100)", such: "waagrecht horizontal koordinate", siehe: ["sety", "goto"] }],
    [["sety"], "sety(y)", "Ändert nur die y-Koordinate; x bleibt.", { bsp: "sety(80)", such: "senkrecht vertikal koordinate", siehe: ["setx", "goto"] }],
    [["home"], "home()", "Zurück zur Mitte (0, 0), Blick nach rechts.", { bsp: "forward(100)\nhome()", such: "mitte zurück ursprung anfang", siehe: ["goto", "reset"] }],

    "Drehen",
    [["left", "lt"], "left(angle)", "Dreht die Turtle um «angle» Grad nach links, von ihrer aktuellen Richtung aus.",
      { bsp: "left(90)\nforward(50)", such: "links drehen winkel grad abbiegen ecke", siehe: ["right", "setheading"] }],
    [["right", "rt"], "right(angle)", "Dreht die Turtle um «angle» Grad nach rechts, von ihrer aktuellen Richtung aus.",
      { bsp: "right(45)\nforward(50)", such: "rechts drehen winkel grad abbiegen ecke", siehe: ["left", "setheading"] }],
    [["setheading", "seth"], "setheading(angle)", "Setzt die Richtung fest, egal wohin die Turtle vorher schaute: 0 = rechts, 90 = oben, 180 = links, 270 = unten.",
      { bsp: "setheading(90)\nforward(50)", such: "richtung ausrichten norden oben unten blick", siehe: ["heading", "left", "towards"] }],

    "Stift",
    [["penup", "pu", "up"], "penup()", "Stift hoch: Die Turtle bewegt sich ohne Spur.",
      { bsp: "penup()\nforward(50)\npendown()\nforward(50)", such: "stift hoch heben ohne linie spur springen lücke", siehe: ["pendown", "goto"] }],
    [["pendown", "pd", "down"], "pendown()", "Stift wieder unten: Die Turtle zeichnet.",
      { bsp: "penup()\ngoto(-100, 0)\npendown()\nforward(200)", such: "stift senken zeichnen spur", siehe: ["penup"] }],
    [["pensize", "width"], "pensize(width)", "Strichdicke; gilt für alle folgenden Linien.",
      { bsp: "pensize(8)\nforward(100)", such: "dicke dick dünn breite strich linie", siehe: ["pencolor"] }],
    [["isdown"], "isdown()", "True, wenn der Stift unten ist.", { bsp: "print(isdown())", such: "stift abfragen", siehe: ["penup"] }],

    "Farben und Füllen",
    [["color"], "color(color, fill=None)", "Stiftfarbe; ohne «fill» auch die Füllfarbe. Farben als Name (\"red\"), Hex-Code (\"#ff8800\") oder Rot, Grün, Blau (255, 136, 0).",
      { bsp: "color(\"red\")\nforward(80)\ncolor(\"blue\", \"yellow\")", such: "farbe farbig rot blau grün gelb", siehe: ["pencolor", "fillcolor", "begin_fill", "bgcolor"] }],
    [["pencolor"], "pencolor(color)", "Nur die Stiftfarbe.", { bsp: "pencolor(\"green\")\nforward(80)", such: "farbe linie strich", siehe: ["color", "fillcolor"] }],
    [["fillcolor"], "fillcolor(color)", "Nur die Füllfarbe für begin_fill / end_fill.",
      { bsp: "fillcolor(\"orange\")\nbegin_fill()\ncircle(40)\nend_fill()", such: "farbe füllen fläche", siehe: ["begin_fill", "color"] }],
    [["begin_fill"], "begin_fill()", "Beginnt eine Fläche; alles bis end_fill() wird gefüllt.",
      { bsp: "color(\"black\", \"yellow\")\nbegin_fill()\ncircle(50)\nend_fill()", such: "füllen ausmalen fläche gefüllt farbig", siehe: ["end_fill", "fillcolor"] }],
    [["end_fill"], "end_fill()", "Schliesst die Fläche und füllt sie mit der Füllfarbe.",
      { bsp: "begin_fill()\nfor i in range(3):\n    forward(80)\n    left(120)\nend_fill()", such: "füllen ausmalen fläche", siehe: ["begin_fill"] }],
    [["bgcolor"], "bgcolor(color)", "Hintergrundfarbe des Feldes.", { bsp: "bgcolor(\"black\")\ncolor(\"white\")\ncircle(50)", such: "hintergrund farbe feld schwarz", siehe: ["color"] }],

    "Kreise und Punkte",
    [["circle"], "circle(radius, extent=None, steps=None)", "Kreis mit der Mitte links der Turtle im Abstand «radius». Mit «extent» nur ein Bogen von so vielen Grad, mit «steps» ein Vieleck mit so vielen Ecken.",
      { bsp: "circle(50)\ncircle(80, 180)\ncircle(60, 360, 6)", such: "kreis rund bogen halbkreis radius vieleck", siehe: ["dot", "begin_fill"] }],
    [["dot"], "dot(size=None, color=None)", "Gefüllter Punkt an der Stelle der Turtle, auch bei Stift oben; «size» ist der Durchmesser.",
      { bsp: "dot(30, \"red\")\npenup()\nforward(60)\ndot(15)", such: "punkt kreis gefüllt tupfen", siehe: ["circle", "stamp"] }],

    "Wo ist die Turtle?",
    [["xcor"], "xcor()", "x-Koordinate der Turtle.", { bsp: "forward(70)\nprint(xcor())", such: "koordinate position abfragen", siehe: ["ycor", "pos"] }],
    [["ycor"], "ycor()", "y-Koordinate der Turtle.", { bsp: "left(90)\nforward(40)\nprint(ycor())", such: "koordinate position abfragen", siehe: ["xcor", "pos"] }],
    [["pos", "position"], "pos()", "Ort der Turtle als (x, y).", { bsp: "goto(30, 40)\nprint(pos())", such: "position ort koordinaten abfragen", siehe: ["xcor", "goto"] }],
    [["heading"], "heading()", "Aktuelle Richtung in Grad (0 = rechts, 90 = oben).", { bsp: "left(30)\nprint(heading())", such: "richtung winkel abfragen", siehe: ["setheading"] }],
    [["distance"], "distance(x, y=None)", "Abstand zum Punkt (x, y); mit einer anderen Turtle als einzigem Wert der Abstand zu ihr.",
      { bsp: "print(distance(30, 40))", such: "abstand entfernung weit nah", siehe: ["towards", "pos"] }],
    [["towards"], "towards(x, y=None)", "Richtung in Grad, in die die Turtle zum Punkt (x, y) schauen müsste.",
      { bsp: "setheading(towards(100, 100))\nforward(50)", such: "richtung ziel zeigen", siehe: ["setheading", "distance"] }],

    "Text",
    [["write"], "write(text, move=False, align=\"left\", font=(\"Arial\", 8, \"normal\"))", "Schreibt Text ins Feld, dort wo die Turtle steht. «align» ist \"left\", \"center\" oder \"right\", «font» ist (Schrift, Grösse, Stil).",
      { bsp: "write(\"Hallo\", align=\"center\", font=(\"Arial\", 24, \"bold\"))", such: "text schreiben schrift beschriften wort zahl anzeigen", siehe: ["print", "goto"] }],

    "# Turtle erweitert",
    "Aussehen und Tempo",
    [["shape"], "shape(name)", "Form der Turtle: \"arrow\", \"turtle\", \"circle\", \"square\", \"triangle\" oder \"classic\".",
      { bsp: "shape(\"turtle\")\nforward(50)", such: "form aussehen schildkröte pfeil", siehe: ["stamp", "hideturtle"] }],
    [["hideturtle", "ht"], "hideturtle()", "Turtle ausblenden (zeichnet schneller und schöner).",
      { bsp: "hideturtle()\ncircle(50)", such: "verstecken ausblenden unsichtbar", siehe: ["showturtle", "speed"] }],
    [["showturtle", "st"], "showturtle()", "Turtle wieder zeigen.", { bsp: "hideturtle()\nforward(50)\nshowturtle()", such: "zeigen einblenden sichtbar", siehe: ["hideturtle"] }],
    [["isvisible"], "isvisible()", "True, wenn die Turtle sichtbar ist.", { bsp: "print(isvisible())", such: "sichtbar abfragen", siehe: ["hideturtle"] }],
    [["speed"], "speed(speed)", "1 = langsam … 10 = schnell, 0 = sofort; der Tempo-Regler wirkt zusätzlich.",
      { bsp: "speed(0)\nfor i in range(36):\n    circle(60)\n    left(10)", such: "tempo schnell schneller langsam geschwindigkeit", siehe: ["tracer", "hideturtle"] }],
    [["stamp"], "stamp()", "Druckt die Form der Turtle als Stempel ins Feld.", { bsp: "shape(\"turtle\")\nstamp()\nforward(50)\nstamp()", such: "stempel abdruck form", siehe: ["shape", "dot"] }],
    [["colormode"], "colormode(cmode)", "colormode(255): Farbwerte von 0 bis 255 statt 0 bis 1 (im Tool gelten Werte über 1 ohnehin als 0 … 255).",
      { bsp: "colormode(255)\ncolor(255, 136, 0)\nforward(80)", such: "farbe rgb zahlen", siehe: ["color"] }],

    "Feld und Zeichnung",
    [["clear"], "clear()", "Löscht die Zeichnung dieser Turtle; sie bleibt, wo sie ist.", { bsp: "circle(50)\nclear()", such: "löschen leeren weg", siehe: ["reset", "clearscreen"] }],
    [["reset"], "reset()", "Löscht die Zeichnung und setzt die Turtle zurück in die Mitte.", { bsp: "forward(80)\nreset()", such: "löschen zurücksetzen neu anfang", siehe: ["clear", "home"] }],
    [["clearscreen", "resetscreen"], "clearscreen()", "Löscht alles im Feld, auch die anderen Turtles.", { such: "löschen alles leeren", siehe: ["clear"] }],
    [["undo"], "undo()", "Macht den letzten Schritt der Turtle rückgängig.", { bsp: "forward(50)\nleft(90)\nforward(50)\nundo()", such: "rückgängig zurück", siehe: ["clear"] }],
    [["tracer"], "tracer(n)", "tracer(0): zeichnet ohne Zwischenbilder; erst update() zeigt alles auf einmal.",
      { bsp: "tracer(0)\nfor i in range(100):\n    forward(i * 2)\n    left(91)\nupdate()", such: "schnell sofort tempo animation", siehe: ["update", "speed"] }],
    [["update"], "update()", "Zeigt alles, was seit tracer(0) gezeichnet wurde.", { such: "anzeigen aktualisieren", siehe: ["tracer"] }],
    [["window_width"], "window_width()", "Breite der Leinwand (im Tool 1500).", { bsp: "print(window_width())", such: "breite feld grösse", siehe: ["window_height"] }],
    [["window_height"], "window_height()", "Höhe der Leinwand (im Tool 1500).", { bsp: "print(window_height())", such: "höhe feld grösse", siehe: ["window_width"] }],
    [["Screen", "getscreen"], "Screen()", "Das Feld als Objekt, z. B. Screen().bgcolor(\"black\").",
      { bsp: "feld = Screen()\nfeld.bgcolor(\"lightblue\")", such: "feld bildschirm fenster", siehe: ["bgcolor"] }],
    [["done", "mainloop", "exitonclick"], "done()", "In Python am Ende nötig, damit das Fenster offen bleibt; im Tool ohne Wirkung.",
      { such: "ende fertig fenster", siehe: [] }],

    "Tasten, Klicks, Timer",
    [["onkey"], "onkey(fun, key)", "Meldet den eigenen Befehl «fun» (ohne Klammern) für die Taste «key» an, z. B. \"Left\"; danach listen(). Beispiel im Konzept.",
      { such: "taste tastatur pfeiltaste drücken steuern spiel", siehe: ["listen", "def", "ontimer"] }],
    [["listen"], "listen()", "Ab jetzt auf Tasten achten (nach onkey).", { such: "taste tastatur", siehe: ["onkey"] }],
    [["onscreenclick"], "onscreenclick(fun)", "Ruft fun(x, y) bei einem Klick ins Feld auf; x und y sind die Koordinaten des Klicks.",
      { such: "klick maus klicken feld", siehe: ["onclick", "goto"] }],
    [["onclick"], "onclick(fun)", "Ruft fun(x, y) bei einem Klick auf die Turtle auf.", { such: "klick maus klicken turtle", siehe: ["onscreenclick"] }],
    [["ontimer"], "ontimer(fun, t)", "Ruft «fun» einmal nach «t» Millisekunden auf; für einen Takt ruft fun selbst wieder ontimer auf.",
      { such: "zeit timer takt warten später animation", siehe: ["onkey", "def"] }],

    "Mehrere Turtles",
    [["Turtle"], "Turtle()", "Neue Turtle, z. B. anna = Turtle(); dann anna.forward(50).",
      { bsp: "anna = Turtle()\nbert = Turtle()\nanna.color(\"red\")\nanna.forward(80)\nbert.left(90)\nbert.forward(80)", such: "mehrere turtle neue objekt zweite", siehe: ["clone"] }],
    [["clone"], "clone()", "Kopie der Turtle an derselben Stelle.", { bsp: "anna = Turtle()\nbert = anna.clone()\nbert.left(90)\nbert.forward(50)", such: "kopie kopieren zweite", siehe: ["Turtle"] }],

    "# Python",
    "Grundbefehle",
    [["print"], "print(wert, …, sep=\" \", end=\"\\n\")", "Schreibt in die Ausgabe unter dem Feld; mehrere Werte durch Kommas getrennt, dazwischen «sep».",
      { bsp: "print(\"Hallo\")\nprint(\"Ecken:\", 6)\nprint(1, 2, 3, sep=\" - \")", such: "ausgabe ausgeben anzeigen text zahl", siehe: ["input", "write", "str"] }],
    [["input"], "input(prompt=\"\")", "Zeigt die Frage «prompt» und wartet auf eine Eingabe; die Antwort ist immer Text.",
      { such: "eingabe frage fragen eintippen benutzer", siehe: ["int", "print"] }],
    [["range"], "range(stop) oder range(start, stop, step=1)", "Zahlen von «start» (sonst 0) bis vor «stop», in Schritten von «step»: range(4) → 0, 1, 2, 3.",
      { bsp: "for i in range(1, 6):\n    print(i)", such: "zahlen bereich zählen", siehe: ["for"] }],
    [["len"], "len(s)", "Anzahl Elemente einer Liste oder Zeichen eines Texts.", { bsp: "farben = [\"red\", \"blue\"]\nprint(len(farben))", such: "länge anzahl", siehe: ["append"] }],
    [["int"], "int(x)", "Ganze Zahl, z. B. aus einer Eingabe: int(\"12\") → 12; int(3.9) → 3.", { bsp: "print(int(\"12\") + 1)", such: "zahl ganze umwandeln eingabe", siehe: ["input", "float", "str"] }],
    [["float"], "float(x)", "Kommazahl, z. B. float(\"2.5\") → 2.5.", { bsp: "print(float(\"2.5\") * 2)", such: "kommazahl dezimal umwandeln", siehe: ["int"] }],
    [["str"], "str(x)", "Text, z. B. um eine Zahl anzuhängen: \"Punkte: \" + str(5).", { bsp: "punkte = 5\nprint(\"Punkte: \" + str(punkte))", such: "text umwandeln zahl", siehe: ["int", "print"] }],
    [["abs"], "abs(x)", "Betrag: abs(-7) → 7.", { bsp: "print(abs(-7))", such: "betrag positiv", siehe: [] }],
    [["round"], "round(number, ndigits=None)", "Rundet auf eine ganze Zahl, mit «ndigits» auf so viele Stellen: round(2.567, 1) → 2.6.", { bsp: "print(round(2.567))\nprint(round(2.567, 1))", such: "runden", siehe: ["int"] }],
    [["min"], "min(a, b, …)", "Kleinster Wert.", { bsp: "print(min(4, 9, 2))", such: "kleinste minimum", siehe: ["max"] }],
    [["max"], "max(a, b, …)", "Grösster Wert.", { bsp: "print(max(4, 9, 2))", such: "grösste maximum", siehe: ["min"] }],
    [["type"], "type(x)", "Datentyp, z. B. <class 'int'>.", { bsp: "print(type(3.5))", such: "datentyp art", siehe: [] }],
    [["format"], "\"… {} …\".format(wert, …)", "Setzt Werte an die Stellen {} im Text.", { bsp: "print(\"{} Ecken, Seite {}\".format(6, 80))", such: "text platzhalter einsetzen", siehe: ["str"] }],
    [["import", "from"], "from modul import *", "Holt alle Befehle eines Moduls, sodass sie ohne Vorsatz gehen, z. B. from random import *.",
      { bsp: "from turtle import *\nfrom random import *", such: "importieren modul laden", siehe: ["randint"] }],

    "Schleifen und Bedingungen",
    [["for"], "for i in range(n):", "Wiederholt die eingerückten Zeilen n-mal; i zählt 0, 1, 2, …",
      { bsp: "for i in range(4):\n    forward(80)\n    left(90)", such: "schleife wiederholen mal wiederholung zählen", siehe: ["range", "while", "in"] }],
    [["while"], "while bedingung:", "Wiederholt, solange die Bedingung gilt.",
      { bsp: "laenge = 10\nwhile laenge < 200:\n    forward(laenge)\n    left(90)\n    laenge = laenge + 10", such: "schleife solange wiederholen bedingung", siehe: ["for", "break", "if"] }],
    [["if"], "if bedingung:", "Die eingerückten Zeilen laufen nur, wenn die Bedingung wahr ist.",
      { bsp: "for i in range(10):\n    if i % 2 == 0:\n        color(\"red\")\n    else:\n        color(\"blue\")\n    forward(20)", such: "wenn bedingung falls entscheiden vergleich", siehe: ["elif", "else", "and"] }],
    [["elif"], "elif bedingung:", "«sonst wenn»: weitere Bedingung, falls die vorigen falsch waren.",
      { bsp: "x = 5\nif x < 3:\n    print(\"klein\")\nelif x < 8:\n    print(\"mittel\")\nelse:\n    print(\"gross\")", such: "sonst wenn bedingung", siehe: ["if", "else"] }],
    [["else"], "else:", "«sonst»: läuft, wenn keine Bedingung davor wahr war; hat selbst keine Bedingung.", { such: "sonst andernfalls bedingung", siehe: ["if", "elif"] }],
    [["break"], "break", "Beendet die Schleife sofort.",
      { bsp: "for i in range(100):\n    forward(5)\n    if xcor() > 100:\n        break", such: "abbrechen beenden schleife stopp", siehe: ["continue", "while"] }],
    [["continue"], "continue", "Springt zum nächsten Durchlauf der Schleife.", { such: "überspringen schleife weiter", siehe: ["break"] }],
    [["and"], "a and b", "Wahr, wenn beides wahr ist.", { bsp: "x = 5\nprint(x > 0 and x < 10)", such: "und bedingung beides", siehe: ["or", "not", "if"] }],
    [["or"], "a or b", "Wahr, wenn mindestens eines wahr ist.", { bsp: "x = 12\nprint(x < 0 or x > 10)", such: "oder bedingung", siehe: ["and", "not"] }],
    [["not"], "not a", "Das Gegenteil.", { bsp: "print(not isdown())", such: "nicht gegenteil", siehe: ["and", "or"] }],
    [["in"], "x in liste", "Wahr, wenn x in der Liste vorkommt; in for: der Reihe nach jedes Element.",
      { bsp: "for farbe in [\"red\", \"green\", \"blue\"]:\n    color(farbe)\n    forward(50)", such: "enthalten liste durchlaufen jedes", siehe: ["for"] }],
    [["True", "False"], "True / False", "Wahrheitswerte: wahr und falsch.", { bsp: "fertig = False\nprint(fertig)", such: "wahr falsch wahrheitswert", siehe: ["if"] }],
    [["None"], "None", "«nichts»: kein Wert.", { such: "nichts leer", siehe: [] }],

    "Eigene Befehle",
    [["def"], "def name(parameter):", "Neuer eigener Befehl; die eingerückten Zeilen laufen erst beim Aufruf name(…).",
      { bsp: "def quadrat(seite):\n    for i in range(4):\n        forward(seite)\n        left(90)\n\nquadrat(50)\nquadrat(100)", such: "funktion eigener befehl definieren parameter wiederverwenden", siehe: ["return", "for"] }],
    [["return"], "return wert", "Beendet den eigenen Befehl und gibt «wert» zurück.",
      { bsp: "def doppelt(x):\n    return 2 * x\n\nforward(doppelt(40))", such: "rückgabe zurückgeben ergebnis funktion", siehe: ["def"] }],
    [["global"], "global name", "Erlaubt einem eigenen Befehl, eine Variable von aussen zu ändern.",
      { bsp: "punkte = 0\n\ndef treffer():\n    global punkte\n    punkte = punkte + 1\n\ntreffer()\nprint(punkte)", such: "variable aussen ändern", siehe: ["def"] }],

    "Listen",
    [["append"], "liste.append(x)", "Hängt «x» hinten an die Liste.", { bsp: "farben = [\"red\"]\nfarben.append(\"blue\")\nprint(farben)", such: "liste anhängen hinzufügen", siehe: ["len", "pop", "for"] }],
    [["pop"], "liste.pop(index=-1)", "Nimmt ein Element aus der Liste und gibt es zurück: ohne «index» das letzte.",
      { bsp: "zahlen = [1, 2, 3]\nletzte = zahlen.pop()\nprint(letzte, zahlen)", such: "liste entfernen nehmen", siehe: ["append", "remove"] }],
    [["insert"], "liste.insert(index, x)", "Fügt «x» an der Stelle «index» ein.", { bsp: "zahlen = [1, 3]\nzahlen.insert(1, 2)\nprint(zahlen)", such: "liste einfügen", siehe: ["append"] }],
    [["remove"], "liste.remove(x)", "Entfernt das erste Vorkommen von «x».", { bsp: "farben = [\"red\", \"blue\"]\nfarben.remove(\"red\")\nprint(farben)", such: "liste entfernen löschen", siehe: ["pop"] }],

    "# Zufall",
    "Zufall (random)",
    [["randint"], "randint(a, b)", "Zufällige ganze Zahl von a bis und mit b. Braucht from random import *.",
      { bsp: "from random import *\nforward(randint(20, 150))", such: "zufall zufällig würfel zahl", siehe: ["random", "choice", "randrange"] }],
    [["randrange"], "randrange(start, stop=None, step=1)", "Zufällige Zahl wie aus range(start, stop, step); «stop» selbst nie.",
      { bsp: "from random import *\nprint(randrange(0, 100, 10))", such: "zufall zufällig", siehe: ["randint", "range"] }],
    [["random"], "random()", "Zufällige Kommazahl zwischen 0 und 1.", { bsp: "from random import *\ncolor(random(), random(), random())\ncircle(50)", such: "zufall zufällig kommazahl farbe", siehe: ["randint"] }],
    [["choice"], "choice(seq)", "Zufälliges Element einer Liste.",
      { bsp: "from random import *\ncolor(choice([\"red\", \"green\", \"blue\"]))\ncircle(50)", such: "zufall zufällig auswählen liste", siehe: ["randint", "shuffle"] }],
    [["shuffle"], "shuffle(liste)", "Mischt die Liste.", { bsp: "from random import *\nzahlen = [1, 2, 3, 4]\nshuffle(zahlen)\nprint(zahlen)", such: "mischen zufall reihenfolge", siehe: ["choice"] }]
  ];

  // Konzepte: Erklärungen mit ausführlichem Beispiel und Stolpersteinen (Kurstext-Format, siehe kurs.js
  // bloecke). Nach oinf.hexcode.ch (Nicolas Ruh). Jeder Codeblock läuft mit «from turtle import *» davor.
  // befehle: Einträge der Kurzreferenz, die dazugehören (dort erscheint ein Verweis aufs Konzept).

  /* ---------- Verzeichnis --------------------------------------- */

  // Einträge: art «befehl» (Kurzreferenz) oder «konzept». Gruppen: [{ebene, gruppe}] in Reihenfolge.
  function erzeuge(LISTE, KONZEPTE) {
  var NACH_NAME = {}, EINTRAEGE = [], GRUPPEN = [], KONZEPT = {}, TOOL_KONZEPTE = {};
  var ebene = "", gruppe = "";
  LISTE.forEach(function (e) {
    if (typeof e === "string") {
      if (e.indexOf("# ") === 0) ebene = e.slice(2);
      else { gruppe = e; GRUPPEN.push({ ebene: ebene, gruppe: e }); }
      return;
    }
    var z = e[3] || {};
    var eintrag = { art: "befehl", id: e[0][0], name: e[0][0], namen: e[0], aufruf: e[1], text: e[2],
      bsp: z.bsp || "", such: z.such || "", siehe: z.siehe || [], ab: z.ab || 0, ebene: ebene, gruppe: gruppe, konzepte: [] };
    e[0].forEach(function (n) { NACH_NAME[n] = eintrag; });
    EINTRAEGE.push(eintrag);
  });
  function konzeptAufnehmen(k, imKurs) {
    var eintrag = { art: "konzept", id: k.id, titel: k.titel, kurz: k.kurz || "", text: k.text, befehle: k.befehle || [],
      such: k.such || "", namen: [], siehe: [], imKurs: !!imKurs };
    KONZEPT[k.id] = eintrag;
    EINTRAEGE.push(eintrag);
    eintrag.befehle.forEach(function (n) { if (NACH_NAME[n] && NACH_NAME[n].konzepte.indexOf(k.id) < 0) NACH_NAME[n].konzepte.push(k.id); });
    return eintrag;
  }
  KONZEPTE.forEach(function (k) { konzeptAufnehmen(k, false); TOOL_KONZEPTE[k.id] = true; });

  // Konzepte eines Kurses ergänzen (ersetzt frühere Kurs-Konzepte). Ids, die das Tool schon hat, bleiben
  // beim Tool-Konzept (kurs.js warnt). k: {id, titel, text}
  function kursKonzepte(liste) {
    EINTRAEGE = EINTRAEGE.filter(function (e) {
      if (e.art === "konzept" && e.imKurs) { delete KONZEPT[e.id]; return false; }
      return true;
    });
    (liste || []).forEach(function (k) { if (!TOOL_KONZEPTE[k.id] && !KONZEPT[k.id]) konzeptAufnehmen(k, true); });
    api.eintraege = EINTRAEGE;
  }
  function konzepte() { return EINTRAEGE.filter(function (e) { return e.art === "konzept"; }); }
  // Welcher Befehl gehört zur Cursorstelle? Zuerst das Wort unter dem Cursor, sonst der Aufruf,
  // in dessen Klammern der Cursor steht (z. B. beim Tippen der Argumente). Kommentare und Texte
  // in Anführungszeichen zählen nicht.
  function beiCursor(zeile, ch) {
    var code = ohneTexte(zeile), m, re = /[A-Za-z_][A-Za-z0-9_]*/g;
    while ((m = re.exec(code))) {
      if (m.index <= ch && ch <= m.index + m[0].length && NACH_NAME[m[0]]) return NACH_NAME[m[0]];
    }
    var tiefe = 0;
    for (var i = Math.min(ch, code.length) - 1; i >= 0; i--) {
      var c = code.charAt(i);
      if (c === ")") tiefe++;
      else if (c === "(") {
        if (tiefe) { tiefe--; continue; }
        var vor = /([A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(code.slice(0, i));
        if (vor && NACH_NAME[vor[1]]) return NACH_NAME[vor[1]];
      }
    }
    return null;
  }
  // Vorschläge beim Tippen: Der Cursor steht am Ende eines Worts (mindestens 2 Zeichen), dahinter
  // nur noch Leerzeichen oder «)», «]», «,»; nicht in Text oder Kommentar. Kandidaten: Namen, die
  // mit dem Wort beginnen, ab 4 Zeichen auch solche, in denen es vorkommt. Exakter Treffer zuerst,
  // dann Wortanfang, dann «kommt vor», sonst Reihenfolge der Kurzreferenz (gängige zuerst).
  // Ergebnis: null oder { wort, liste (höchstens VORSCHLAEGE), mehr, bester }.
  var VORSCHLAEGE = 6;
  function vorschlaege(zeile, ch) {
    var code = ohneTexte(zeile);
    var m = /[A-Za-z_][A-Za-z0-9_]*$/.exec(code.slice(0, ch));
    // Getippt wird am Zeilenende oder vor «)», «]», «,» (z. B. in den Klammern eines Aufrufs)
    if (!m || m[0].length < 2 || !/^\s*$|^[)\],]/.test(code.slice(ch))) return null;
    var wort = m[0].toLowerCase(), treffer = [];
    EINTRAEGE.forEach(function (e, i) {
      if (e.art !== "befehl") return;
      var rang = 9;
      e.namen.forEach(function (n) {
        n = n.toLowerCase();
        if (n === wort) rang = Math.min(rang, 0);
        else if (n.indexOf(wort) === 0) rang = Math.min(rang, 1);
        else if (wort.length >= 4 && n.indexOf(wort) > 0) rang = Math.min(rang, 2);
      });
      if (rang < 9) treffer.push({ e: e, rang: rang, i: i });
    });
    if (!treffer.length) return null;
    treffer.sort(function (a, b) { return a.rang - b.rang || a.i - b.i; });
    var liste = treffer.slice(0, VORSCHLAEGE).map(function (t) { return t.e; });
    return { wort: m[0], liste: liste, mehr: treffer.length - liste.length, bester: liste[0] };
  }
  // Texte und Kommentare durch Leerzeichen ersetzen (Länge bleibt, damit ch passt)
  function ohneTexte(z) {
    var aus = "", in_ = null;
    for (var i = 0; i < z.length; i++) {
      var c = z.charAt(i);
      if (in_) { aus += " "; if (c === "\\") { aus += " "; i++; } else if (c === in_) in_ = null; }
      else if (c === "#") { aus += new Array(z.length - i + 1).join(" "); break; }
      else if (c === "\"" || c === "'") { in_ = c; aus += " "; }
      else aus += c;
    }
    return aus;
  }

  /* ---------- Suche für die Doku -------------------------------- */

  // Klein, Umlaute als ae/oe/ue, ohne Akzente
  function normal(s) {
    s = String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
    return s.normalize ? s.normalize("NFD").replace(/[̀-ͯ]/g, "") : s;
  }
  function woerter(s) { return normal(s).split(/[^a-z0-9_]+/).filter(Boolean); }
  function abstand(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  // Ein Tippfehler, zwei bei langen Wörtern; auch am Wortanfang («foward» → forward)
  function tippfehler(w, t) {
    if (w.length < 4) return false;
    var grenze = w.length >= 9 ? 2 : 1;
    return abstand(w, t) <= grenze || (t.length > w.length && abstand(w, t.slice(0, w.length)) <= grenze);
  }

  function felder(e) {
    return e._felder || (e._felder = {
      namen: e.namen.map(normal), titel: woerter(e.titel || ""), such: woerter(e.such + " " + (e.kurz || "")),
      aufruf: woerter(e.aufruf || ""), text: woerter(e.text)
    });
  }
  // Punkte für ein Suchwort in einem Eintrag (0 = kein Treffer)
  function punkte(w, f) {
    var p = 0;
    function liste(ws, genau, anfang, drin, fehler) {
      ws.forEach(function (t) {
        if (t === w) p = Math.max(p, genau);
        else if (t.indexOf(w) === 0) p = Math.max(p, anfang);
        else if (w.length >= 3 && t.indexOf(w) > 0) p = Math.max(p, drin);
        else if (fehler && tippfehler(w, t)) p = Math.max(p, fehler);
      });
    }
    liste(f.namen, 100, 70, 30, 35);
    liste(f.titel, 80, 60, 45, 30);
    liste(f.such, 60, 45, 35, 25);
    liste(f.aufruf, 20, 15, 0, 0);
    liste(f.text, 12, 8, 4, 0);
    return p;
  }
  // Alle Suchwörter müssen treffen; Befehle und Konzepte gemischt, beste zuerst
  function suche(text) {
    var ws = woerter(text);
    if (!ws.length) return [];
    var treffer = [];
    EINTRAEGE.forEach(function (e, i) {
      var summe = 0;
      for (var k = 0; k < ws.length; k++) {
        var p = punkte(ws[k], felder(e));
        if (!p) return;
        summe += p;
      }
      treffer.push({ eintrag: e, punkte: summe, i: i });
    });
    // bei gleichen Punkten das Konzept zuerst (es erklärt mehr)
    treffer.sort(function (a, b) {
      return b.punkte - a.punkte || (b.eintrag.art === "konzept") - (a.eintrag.art === "konzept") || a.i - b.i;
    });
    return treffer.map(function (t) { return t.eintrag; });
  }

  var api = { liste: LISTE, nachName: NACH_NAME, beiCursor: beiCursor, vorschlaege: vorschlaege, eintraege: EINTRAEGE, gruppen: GRUPPEN,
    suche: suche, konzept: KONZEPT, konzepte: konzepte, toolKonzepte: TOOL_KONZEPTE, kursKonzepte: kursKonzepte };
  return api;
  }

  function KONZEPTE_DATEN() {
    return [
      { id: "befehle", titel: "Befehle und Koordinaten", kurz: "Wie die Turtle Befehle ausführt: Reihenfolge, Richtung, Koordinaten.",
        befehle: ["forward", "left", "right", "goto", "setheading", "penup", "pendown"], such: "programm reihenfolge koordinaten winkel grad richtung achse start mitte",
        text: "Ein Programm ist eine Folge von Befehlen. Python führt sie von oben nach unten aus, einen nach dem anderen. Die Turtle startet in der Mitte bei (0, 0), schaut nach rechts, und ihr Stift ist unten.\n\n## Richtung: drehen und gehen\n\n`left` und `right` drehen die Turtle von ihrer aktuellen Richtung aus; `forward` geht in die Richtung, in die sie gerade schaut.\n\n```\nforward(150)     # nach rechts\nleft(90)         # jetzt schaut sie nach oben\nforward(80)\nleft(90)         # jetzt nach links\nforward(150)\nleft(90)\nforward(80)      # zurück am Anfang: ein Rechteck\n```\n\n## Koordinaten\n\nJeder Punkt hat eine x-Koordinate (links und rechts) und eine y-Koordinate (unten und oben). Die Mitte ist (0, 0); das Feld reicht von −250 bis 250. Mit «Koordinatensystem einblenden» sehen Sie die Achsen, und über dem Feld zeigt ein Schild die Koordinaten beim Zeiger.\n\n```\npenup()          # ohne Spur hingehen\ngoto(-200, 100)\npendown()\ngoto(200, 100)   # Linie nach rechts\ngoto(0, -150)    # schräg nach unten\ngoto(-200, 100)  # zurück zum Start: ein Dreieck\n```\n\n`goto` kümmert sich nicht um die Richtung der Turtle. `setheading` setzt die Richtung fest: 0 = rechts, 90 = oben, 180 = links, 270 = unten.\n\n## Stolpersteine\n\n- Auch ohne Wert braucht ein Befehl Klammern: `penup()`, nicht `penup`.\n- `left(90)` dreht um 90 Grad weiter; `setheading(90)` schaut immer nach oben.\n- Einstellungen wie `pensize(5)` oder `color(\"red\")` gelten, bis Sie sie wieder ändern.\n- Python unterscheidet Gross- und Kleinschreibung: `Forward(100)` gibt es nicht." },
      { id: "variablen", titel: "Variablen", kurz: "Ein Name für einen Wert; den Wert verändern; Datentypen.",
        befehle: ["print", "int", "float", "str", "type"], such: "variable name wert speichern zuweisung gleich datentyp zahl text",
        text: "Eine Variable ist ein Name für einen Wert. Mit `=` bekommt der Name einen Wert; danach steht der Name für diesen Wert.\n\n```\nseite = 120\necken = 5\nfor i in range(ecken):\n    forward(seite)\n    left(360 / ecken)\n```\n\nSoll das Fünfeck grösser werden, ändern Sie nur eine Zahl. Und der Name sagt, wofür die Zahl steht.\n\n## Den Wert ändern\n\n`=` heisst «bekommt den Wert»: Zuerst wird rechts gerechnet, dann links gespeichert. So kann eine Variable mit ihrem eigenen Wert weiterrechnen.\n\n```\nlaenge = 10\nfor i in range(30):\n    forward(laenge)\n    left(90)\n    laenge = laenge + 8   # jedes Mal 8 länger: eine eckige Spirale\nprint(laenge)             # 250\n```\n\n`laenge += 8` ist die Kurzform von `laenge = laenge + 8`.\n\n## Datentypen\n\n- ganze Zahl (`int`): `12`\n- Kommazahl (`float`): `2.5`, mit Punkt statt Komma\n- Text (`str`): `\"Hallo\"`, in Anführungszeichen\n- Wahrheitswert (`bool`): `True` oder `False`\n\n## Stolpersteine\n\n- Der Name steht links: `seite = 120`, nicht `120 = seite`.\n- Namen ohne Leerzeichen und Umlaute, nicht mit einer Ziffer am Anfang: `laenge_1`, nicht `länge 1`.\n- Eine Variable muss ihren Wert bekommen, bevor sie gebraucht wird; sonst meldet Python «NameError».\n- `\"seite\"` mit Anführungszeichen ist ein Text; `seite` ohne ist die Variable.\n- Wenn Sie nicht sicher sind, welchen Wert eine Variable hat: `print(laenge)` zeigt es." },
      { id: "schleifen", titel: "Schleifen", kurz: "Befehle wiederholen mit for und while; die Zählvariable.",
        befehle: ["for", "range", "while", "break", "in"], such: "schleife wiederholen wiederholung zählvariable zählen mal einrücken verschachtelt vieleck",
        text: "Eine Schleife wiederholt Befehle. Was wiederholt wird, steht eingerückt (4 Leerzeichen, Tab-Taste) unter der Zeile mit dem Doppelpunkt.\n\n```\nfor i in range(4):\n    forward(100)       # eingerückt: läuft 4-mal\n    left(90)\nprint(\"fertig\")        # nicht eingerückt: erst nach der Schleife\n```\n\n## Die Zählvariable\n\n`i` zählt mit. `range(4)` liefert 0, 1, 2, 3: Das sind 4 Durchläufe; der Endwert 4 selbst ist nicht dabei. Mit `i` lässt sich in jedem Durchlauf etwas anderes tun:\n\n```\nfor i in range(4):\n    print(i)               # 0, 1, 2, 3\n    forward(20 + 10 * i)   # 20, 30, 40, 50\n    left(90)\n```\n\n`range` kann auch anders zählen: `range(start, ende, schritt)`.\n\n```\nfor laenge in range(30, 80, 10):   # 30, 40, 50, 60, 70 (80 nicht)\n    forward(laenge)\n    left(90)\n```\n\n## Vielecke\n\nWer ein Vieleck abfährt, dreht sich insgesamt einmal ganz herum. Bei n Ecken ist jede Drehung 360 / n Grad.\n\n```\nn = 6\nfor i in range(n):\n    forward(80)\n    left(360 / n)\n```\n\n## Schleife in der Schleife\n\n```\nfor reihe in range(3):\n    for i in range(4):     # innen: ein Quadrat\n        forward(40)\n        left(90)\n    penup()\n    forward(60)            # aussen: weiterrücken\n    pendown()\n```\n\n## while: wiederholen, solange\n\nDie while-Schleife läuft, solange ihre Bedingung wahr ist. Wie oft, steht nicht von Anfang an fest.\n\n```\nlaenge = 10\nwhile laenge < 200:\n    forward(laenge)\n    left(90)\n    laenge = laenge + 10\n```\n\n## Stolpersteine\n\n- Der Doppelpunkt am Ende der `for`-Zeile fehlt schnell.\n- Alles, was wiederholt werden soll, muss gleich weit eingerückt sein.\n- `range(4)` endet bei 3, nicht bei 4.\n- Ändert sich in einer while-Schleife nichts an der Bedingung, läuft sie endlos. Dann hilft «Pause» oder «Zurücksetzen»." },
      { id: "verzweigungen", titel: "Verzweigungen", kurz: "Mit if, elif und else entscheiden; vergleichen und Bedingungen verbinden.",
        befehle: ["if", "elif", "else", "and", "or", "not"], such: "wenn sonst bedingung entscheiden vergleich gleich ungleich grösser kleiner",
        text: "Mit `if` entscheidet das Programm: Die eingerückten Zeilen laufen nur, wenn die Bedingung wahr ist.\n\n```\npenup()\ngoto(-200, 0)\npendown()\npensize(6)\nfor i in range(16):\n    x = xcor()\n    if x < -60:\n        color(\"red\")\n    elif x < 60:\n        color(\"orange\")\n    else:\n        color(\"green\")\n    forward(25)\n```\n\n- `if` prüft die erste Bedingung.\n- `elif` («sonst wenn») prüft die nächste, falls die vorigen falsch waren.\n- `else` («sonst») gilt, wenn keine Bedingung wahr war; es hat keine eigene Bedingung.\n\nEs läuft höchstens ein Zweig: der erste, dessen Bedingung wahr ist.\n\n## Vergleichen\n\n- `==` gleich, `!=` ungleich\n- `<` kleiner, `<=` kleiner oder gleich\n- `>` grösser, `>=` grösser oder gleich\n\n## Bedingungen verbinden\n\n```\nfor i in range(20):\n    if i > 5 and i < 10:\n        color(\"red\")       # nur bei 6, 7, 8, 9\n    elif i == 0 or i == 19:\n        color(\"blue\")      # erster und letzter Strich\n    else:\n        color(\"black\")\n    forward(15)\n    left(18)\n```\n\n`not` dreht eine Bedingung um: `not isdown()` ist wahr, wenn der Stift oben ist.\n\n## Stolpersteine\n\n- Zum Vergleichen braucht es `==`; ein einzelnes `=` speichert einen Wert.\n- Nach `if`, `elif` und `else` steht ein Doppelpunkt, darunter wird eingerückt.\n- `else` hat keine Bedingung: `else:`, nicht `else x > 5:`.\n- `x > 5 and < 10` geht nicht; beide Seiten ausschreiben: `x > 5 and x < 10`." },
      { id: "funktionen", titel: "Eigene Befehle (Funktionen)", kurz: "Mit def neue Befehle definieren, mit Parametern und Rückgabewert.",
        befehle: ["def", "return", "global"], such: "funktion eigener befehl definieren parameter argument rückgabe aufruf",
        text: "Mit `def` bringen Sie Python einen neuen Befehl bei. Die eingerückten Zeilen laufen erst, wenn Sie den Befehl aufrufen.\n\n```\ndef quadrat():\n    for i in range(4):\n        forward(50)\n        left(90)\n\nquadrat()          # erst jetzt wird gezeichnet\npenup()\nforward(80)\npendown()\nquadrat()          # und noch einmal\n```\n\n## Parameter\n\nParameter machen einen Befehl flexibel: Beim Aufruf bekommen sie ihren Wert.\n\n```\ndef vieleck(ecken, seite):\n    for i in range(ecken):\n        forward(seite)\n        left(360 / ecken)\n\nvieleck(3, 100)    # ecken = 3, seite = 100\nvieleck(6, 50)\nvieleck(8, 30)\n```\n\n## Rückgabewert\n\n`return` gibt ein Ergebnis zurück. Der Aufruf steht dann für dieses Ergebnis.\n\n```\ndef umfang(ecken, seite):\n    return ecken * seite\n\nprint(umfang(6, 50))      # 300\nforward(umfang(4, 25))    # 100\n```\n\n## Stolpersteine\n\n- Die Definition muss vor dem ersten Aufruf stehen.\n- `def` allein zeichnet nichts: Erst der Aufruf `quadrat()` führt den Befehl aus.\n- Beim Aufruf die Klammern nicht vergessen: `quadrat()`, nicht `quadrat`.\n- Die Reihenfolge der Werte zählt: `vieleck(6, 50)` ist etwas anderes als `vieleck(50, 6)`.\n- Eine Variable, die im Befehl einen Wert bekommt, gilt nur dort. Um eine Variable von aussen zu ändern, braucht es `global` (Konzept «Tasten, Klicks, Timer»)." },
      { id: "modulo", titel: "Modulo: Rest der Division", kurz: "% gibt den Rest, // das ganzzahlige Ergebnis; damit in Schleifen abwechseln.",
        befehle: [], such: "modulo rest division teilen gerade ungerade abwechseln prozent",
        text: "`//` teilt ganzzahlig, `%` (Modulo) gibt den Rest:\n\n```\nprint(17 // 5)   # 3, denn 5 passt 3-mal in 17\nprint(17 % 5)    # 2, denn 17 = 3 · 5 + 2\n```\n\n## Abwechseln\n\nDer Rest wiederholt sich: `i % 2` ist abwechselnd 0, 1, 0, 1 …, `i % 3` ist 0, 1, 2, 0, 1, 2 … So lässt sich in einer Schleife abwechseln.\n\n```\npensize(5)\nfor i in range(12):\n    if i % 2 == 0:       # gerade: 0, 2, 4 …\n        color(\"red\")\n    else:                # ungerade: 1, 3, 5 …\n        color(\"blue\")\n    forward(30)\n    left(30)\n```\n\n## Jedes dritte Mal\n\n```\nfor i in range(12):\n    if i % 3 == 0:       # 0, 3, 6, 9\n        dot(20)\n    forward(30)\n```\n\nEine Zahl ist gerade, wenn der Rest bei der Division durch 2 null ist: `zahl % 2 == 0`.\n\n## Stolpersteine\n\n- `/` gibt immer eine Kommazahl (`7 / 2` ist `3.5`), `//` eine ganze Zahl (`3`).\n- `range` braucht ganze Zahlen: `range(360 // 7)`, nicht `range(360 / 7)`." },
      { id: "zufall", titel: "Zufall", kurz: "Zufallszahlen und zufällige Auswahl mit dem Modul random.",
        befehle: ["randint", "randrange", "random", "choice", "shuffle"], such: "zufall zufällig würfel random zufallszahl",
        text: "Zufallszahlen liefert das Modul `random`. Holen Sie seine Befehle am Anfang des Programms, wie die Turtle-Befehle:\n\n```\nfrom random import *\n\nprint(randint(1, 6))           # ganze Zahl von 1 bis und mit 6\nprint(randrange(0, 100, 10))   # 0, 10, 20 … 90\nprint(random())                # Kommazahl zwischen 0 und 1\nprint(choice([\"rot\", \"blau\", \"gelb\"]))   # ein Element der Liste\n```\n\nJeder Start gibt andere Zahlen.\n\n## Zufällige Punkte\n\n```\nfrom random import *\n\nspeed(0)\npenup()\nfor i in range(30):\n    goto(randint(-220, 220), randint(-220, 220))\n    dot(randint(10, 40), choice([\"red\", \"gold\", \"teal\", \"purple\"]))\n```\n\n## Zufällige Farben\n\n```\nfrom random import *\n\npensize(4)\nfor i in range(36):\n    color(random(), random(), random())   # Rot, Grün, Blau je von 0 bis 1\n    forward(100)\n    backward(100)\n    left(10)\n```\n\n## Stolpersteine\n\n- Ohne `from random import *` kennt Python `randint` nicht («NameError»).\n- `randint(1, 6)` kann auch 6 liefern; `randrange(1, 6)` nicht.\n- Weil jeder Lauf anders ist, lohnt es sich, ein Programm mehrmals zu starten." },
      { id: "farben", titel: "Farben und Flächen", kurz: "Farbnamen, Rot-Grün-Blau, Hintergrund und gefüllte Flächen.",
        befehle: ["color", "pencolor", "fillcolor", "begin_fill", "end_fill", "bgcolor", "colormode"], such: "farbe farben rgb hex füllen fläche hintergrund",
        text: "```\npensize(8)\ncolor(\"red\")             # Stift (und Füllung)\nforward(80)\npencolor(\"blue\")         # nur der Stift\nforward(80)\nbgcolor(\"lightyellow\")   # Hintergrund des Feldes\n```\n\nÜbliche Farbnamen: \"black\", \"white\", \"gray\", \"red\", \"orange\", \"yellow\", \"green\", \"blue\", \"purple\", \"pink\", \"brown\", \"gold\", \"teal\", \"skyblue\".\n\n## Eigene Farben: Rot, Grün, Blau\n\nJede Farbe mischt sich aus Rot, Grün und Blau, je von 0 (nichts) bis 255 (voll).\n\n```\ncolormode(255)\npensize(20)\ncolor(255, 136, 0)       # viel Rot, etwas Grün, kein Blau: Orange\nforward(100)\ncolor(\"#0088ff\")         # Hex-Code: 00 Rot, 88 Grün, ff Blau\nforward(100)\n```\n\n## Flächen füllen\n\nAlles zwischen `begin_fill()` und `end_fill()` wird zu einer Fläche, gefüllt mit der Füllfarbe.\n\n```\ncolor(\"black\", \"gold\")   # Stift schwarz, Füllung gold\nbegin_fill()\nfor i in range(5):\n    forward(150)\n    right(144)\nend_fill()\n```\n\n## Stolpersteine\n\n- Farbnamen sind englisch und stehen in Anführungszeichen: `\"red\"`, nicht `red` oder `\"rot\"`.\n- `color` setzt Stift und Füllung, `pencolor` nur den Stift, `fillcolor` nur die Füllung.\n- Die Füllung erscheint erst bei `end_fill()`." },
      { id: "text", titel: "Text und Ausgabe", kurz: "print schreibt in die Ausgabe, write ins Feld; Text und Zahlen verbinden; Kommentare.",
        befehle: ["print", "write", "str", "format"], such: "text ausgabe ausgeben schreiben kommentar print write zahl verbinden",
        text: "## print: in die Ausgabe\n\n`print` schreibt in die Ausgabe unter dem Feld. Mehrere Werte trennen Sie mit Kommas; print setzt dazwischen ein Leerzeichen.\n\n```\nprint(\"Hallo\")\nprint(\"Ecken:\", 6)\nseite = 80\nprint(\"Umfang:\", 6 * seite)\n```\n\n## Text und Zahlen verbinden\n\n`+` hängt Texte aneinander. Eine Zahl muss dafür zuerst mit `str()` zu Text werden.\n\n```\npunkte = 12\nprint(\"Punkte: \" + str(punkte))\nprint(\"{} Punkte\".format(punkte))\n```\n\n## write: ins Turtle-Feld\n\n`write` schreibt ins Feld, dort wo die Turtle steht.\n\n```\npenup()\ngoto(0, 100)\nwrite(\"Hallo!\", align=\"center\", font=(\"Arial\", 28, \"bold\"))\ngoto(0, 60)\nwrite(\"klein darunter\", align=\"center\")\n```\n\n## Kommentare\n\nWas nach `#` steht, ist ein Kommentar: Python überspringt es. Kommentare erklären, was das Programm tut.\n\n```\n# Ein Quadrat mit der Seite 100\nfor i in range(4):\n    forward(100)   # eine Seite\n    left(90)\n```\n\n## Stolpersteine\n\n- Texte brauchen Anführungszeichen: `print(\"Hallo\")`. Ohne meint Python eine Variable namens Hallo.\n- `\"Punkte: \" + 12` geht nicht (Text plus Zahl); richtig ist `\"Punkte: \" + str(12)` oder `print(\"Punkte:\", 12)`.\n- `print` schreibt unter das Feld, `write` ins Feld." },
      { id: "eingaben", titel: "Eingaben", kurz: "Mit input nachfragen und die Antwort in eine Zahl umwandeln.",
        befehle: ["input", "int", "float"], such: "eingabe eingeben frage fragen benutzer antwort zahl",
        text: "`input` stellt eine Frage und wartet auf die Antwort. Im Tool erscheint dafür ein Eingabefeld unter der Ausgabe.\n\n```\nname = input(\"Wie heissen Sie? \")\nprint(\"Hallo \" + name)\n```\n\n## Zahlen eingeben\n\nDie Antwort von `input` ist immer Text, auch wenn jemand «6» eintippt. Zum Rechnen macht `int()` daraus eine ganze Zahl (`float()` eine Kommazahl).\n\n```\necken = int(input(\"Wie viele Ecken? \"))\nseite = int(input(\"Wie lang ist eine Seite? \"))\nfor i in range(ecken):\n    forward(seite)\n    left(360 / ecken)\n```\n\n## Stolpersteine\n\n- Ohne `int()` meldet Python bei `range(ecken)` einen Fehler, weil `ecken` dann ein Text ist.\n- Gibt jemand «sechs» oder «6.5» ein, kann `int()` das nicht umwandeln («ValueError»).\n- Ein Leerzeichen am Ende der Frage trennt sie von der Antwort." },
      { id: "listen", titel: "Listen", kurz: "Mehrere Werte in einer Reihenfolge speichern, durchlaufen und ändern.",
        befehle: ["append", "pop", "insert", "remove", "len", "in"], such: "liste listen element index sammeln durchlaufen",
        text: "Eine Liste speichert mehrere Werte in einer Reihenfolge, in eckigen Klammern.\n\n```\nfarben = [\"red\", \"orange\", \"gold\", \"green\"]\nprint(farben[0])      # red: Das erste Element hat den Index 0\nprint(farben[3])      # green: das letzte, Index 3\nprint(len(farben))    # 4 Elemente\n```\n\n## Eine Liste durchlaufen\n\n```\nfarben = [\"red\", \"orange\", \"gold\", \"green\"]\npensize(10)\nfor farbe in farben:      # farbe ist der Reihe nach jedes Element\n    color(farbe)\n    forward(50)\n```\n\nMit dem Index:\n\n```\nlaengen = [40, 80, 120, 160]\nfor i in range(len(laengen)):   # i ist 0, 1, 2, 3\n    print(i, laengen[i])\n    forward(laengen[i])\n    left(90)\n```\n\n## Ändern\n\n```\nzahlen = [3, 5]\nzahlen.append(7)        # hinten anfügen: [3, 5, 7]\nzahlen.insert(0, 1)     # an Index 0 einfügen: [1, 3, 5, 7]\nzahlen[1] = 4           # Element 1 ersetzen: [1, 4, 5, 7]\nletzte = zahlen.pop()   # letztes herausnehmen: 7\nzahlen.remove(4)        # die erste 4 entfernen: [1, 5]\nprint(zahlen, letzte)\n```\n\n## Stolpersteine\n\n- Der erste Index ist 0; bei 4 Elementen ist der letzte Index 3. `farben[4]` gibt «IndexError».\n- `neu = farben` macht keine Kopie, sondern gibt derselben Liste einen zweiten Namen. Eine Kopie gibt `farben.copy()`." },
      { id: "objekte", titel: "Mehrere Turtles (Objekte)", kurz: "Mit Turtle() weitere Turtles erzeugen; jede ist ein Objekt mit eigenen Befehlen.",
        befehle: ["Turtle", "clone", "distance", "towards"], such: "mehrere turtles objekt objekte zweite neue punkt",
        text: "Mit `Turtle()` entsteht eine neue Turtle. Jede hat ihren eigenen Ort, ihre Richtung und ihre Farbe. Ihre Befehle schreiben Sie mit einem Punkt hinter ihren Namen.\n\n```\nanna = Turtle()\nben = Turtle()\nanna.color(\"red\")\nben.color(\"blue\")\nben.left(90)\nanna.forward(100)\nben.forward(100)\n```\n\nJede Turtle ist ein Objekt: Sie kennt ihren Zustand (`anna.xcor()`, `anna.heading()`) und hat ihre eigenen Befehle (`anna.forward(…)`).\n\n```\nanna = Turtle()\nben = Turtle()\nben.penup()\nben.goto(100, 100)\nprint(anna.distance(ben))            # Abstand der beiden: 141.42…\nanna.setheading(anna.towards(100, 100))\nanna.forward(anna.distance(ben))     # Anna geht zu Ben\n```\n\n## Viele Turtles in einer Liste\n\n```\nalle = []\nfor i in range(5):\n    t = Turtle()\n    t.penup()\n    t.goto(-200, -100 + 50 * i)\n    t.pendown()\n    alle.append(t)\nfor schritt in range(10):\n    for t in alle:\n        t.forward(20)\n```\n\n## Stolpersteine\n\n- `forward(50)` ohne Namen davor bewegt nicht `anna`, sondern die Turtle, mit der das Programm begonnen hat.\n- `Turtle()` schreibt sich mit grossem T.\n- Jede neue Turtle startet in der Mitte und schaut nach rechts." },
      { id: "ereignisse", titel: "Tasten, Klicks, Timer (Ereignisse)", kurz: "Eigene Befehle anmelden, die später bei einer Taste, einem Klick oder nach einer Zeit laufen.",
        befehle: ["onkey", "listen", "onscreenclick", "onclick", "ontimer", "global"], such: "taste tastatur pfeiltasten klick maus timer takt spiel ereignis steuern",
        text: "Bisher lief ein Programm von oben nach unten und war dann fertig. In einem Spiel soll aber etwas geschehen, wenn eine Taste gedrückt wird oder Zeit vergeht. Dafür schreiben Sie einen eigenen Befehl und melden ihn an; aufgerufen wird er später. Das Programm läuft weiter, bis Sie «Zurücksetzen» drücken.\n\n## Tasten\n\n```\ndef vor():\n    forward(20)\n\ndef links():\n    left(30)\n\ndef rechts():\n    right(30)\n\nonkey(vor, \"Up\")         # ohne Klammern: nur anmelden\nonkey(links, \"Left\")\nonkey(rechts, \"Right\")\nlisten()                 # ab jetzt auf Tasten achten\n```\n\nDrücken Sie nach «Start» die Pfeiltasten. Tastennamen: \"Up\", \"Down\", \"Left\", \"Right\", \"space\", \"a\" … \"z\".\n\n## Klicks\n\n```\ndef hin(x, y):           # x und y: wo geklickt wurde\n    goto(x, y)\n\nonscreenclick(hin)\n```\n\nKlicken Sie nach «Start» ins Feld.\n\n## Timer\n\n```\ndef schritt():\n    forward(5)\n    left(5)\n    ontimer(schritt, 50)   # in 50 Millisekunden wieder\n\nschritt()\n```\n\n## Variablen ändern: global\n\nEin Befehl darf eine Variable von aussen nur ändern, wenn er sie mit `global` ankündigt:\n\n```\npunkte = 0\n\ndef treffer(x, y):\n    global punkte\n    punkte = punkte + 1\n    print(\"Punkte:\", punkte)\n\nonscreenclick(treffer)\n```\n\n## Stolpersteine\n\n- Beim Anmelden keine Klammern: `onkey(vor, \"Up\")`, nicht `onkey(vor(), \"Up\")`.\n- Ohne `listen()` reagiert das Programm nicht auf Tasten.\n- Befehle für Klicks brauchen zwei Parameter (x, y), auch wenn Sie sie nicht brauchen.\n- Ohne `global` meldet Python einen Fehler («UnboundLocalError»), sobald der Befehl die Variable ändert." },
      { id: "animation", titel: "Bewegung (Animation)", kurz: "Bewegung entsteht, wenn sich ein Bild schnell ändert: Bild für Bild zeichnen.",
        befehle: ["tracer", "update", "clear", "speed", "shape", "hideturtle"], such: "animation bewegung bewegen flüssig bild film",
        text: "## Die Turtle als Figur\n\nDie Turtle selbst kann die Figur sein, die sich bewegt:\n\n```\nshape(\"circle\")\npenup()            # keine Spur\ngoto(-200, 0)\nfor i in range(40):\n    forward(10)\n```\n\nDas Tempo stellen Sie mit dem Regler oder mit `speed()` ein.\n\n## Bild für Bild\n\nFür eine gezeichnete Figur löscht man bei jedem Schritt das alte Bild und zeichnet das neue. Mit `tracer(0)` erscheint jedes Bild erst bei `update()`, und zwar auf einmal; so flackert nichts.\n\n```\ntracer(0)\nhideturtle()\nfor y in range(200, -200, -4):\n    clear()          # altes Bild weg\n    penup()\n    goto(0, y)\n    pendown()\n    circle(20)       # neues Bild\n    update()         # jetzt zeigen\n```\n\nJe kleiner der Schritt (hier −4), desto langsamer und flüssiger die Bewegung.\n\nSoll die Figur auf Tasten reagieren, läuft die Bewegung mit `ontimer` (Konzept «Tasten, Klicks, Timer»).\n\n## Stolpersteine\n\n- Nach `tracer(0)` bleibt das Feld leer, bis `update()` kommt.\n- `clear()` löscht nur die Zeichnung dieser einen Turtle." }
    ];
  }

  // Turtle-Daten; die Arena baut mit erzeuge() ihr eigenes Verzeichnis (assets/arenabefehle.js)
  var api = erzeuge(LISTE, KONZEPTE_DATEN());
  api.erzeuge = erzeuge;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.TurtleBefehle = api;
})(this);
