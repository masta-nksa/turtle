# Hinweise für die Arbeit an diesem Repo

Fachliche Doku (Aufbau, Bedienung, Speichern, Teilen): siehe `README.md`.

## Projekt

- Turtle: Python-Programme im Browser schreiben, die Turtle zeichnet (Skulpt).
- Schwesterprojekt von `masta-nksa/kara`. Vorerst unabhängig; später vielleicht auf einer Seite
  umschaltbar. Darum Layout, Farben, Begriffe und Bedienung wie in Kara halten
  (`assets/basis.css` unverändert aus Kara, Klassen `bk-…` in `oberflaeche.css` wie dort).
- Statisch: HTML/CSS/JS ohne Build. Bibliotheken nur lokal in `vendor/`, unverändert.
  GitHub Pages aus `main`, Root; `.nojekyll` muss bleiben.
  Pages-Einstellungen und neue Repos richtet die Lehrperson selbst ein.
- Git: direkt auf `main` committen und pushen, ohne Branch und ohne PR. Nur wenn der Prompt
  ausdrücklich einen Branch verlangt, dort arbeiten (dann nichts in `main`).

## Konventionen

- Oberfläche auf Deutsch (Schweiz, «ss» statt «ß»), Anrede «Sie», Anführungszeichen «…».
- Code-Namen ebenfalls deutsch, Kommentare knapp.
- `localStorage`-Schlüssel beginnen mit `turtle.`; bei Formatwechsel Version hochzählen.
- Schülercode läuft nur im Sandbox-iframe (`laufzeit/`), nie in der Seite selbst.
  Geteilte Programme werden nie automatisch gestartet.
- Beispiele und «Neu» mit `from turtle import *` (Befehle ohne Objekt). Fehlerhilfe muss beide
  Schreibweisen (`from turtle import *` und `t = turtle.Turtle()`) richtig beraten.
- Keine Nutzungsstatistik (GoatCounter nur in Kara).
- Kursmodus (`?kurs=…`): Aufgaben liegen in eigenen Repos (z. B. `masta-nksa/turtle-aufgaben`),
  das Tool bleibt kursunabhängig. Ohne `?kurs=` muss alles exakt wie vorher laufen. Kursdaten nur
  als Text (textContent), streng prüfen (`kurs.js`). Geprüft wird nur die Zeichnung (`pruefung.js`),
  nie der Code; keine Lösungen in Kurs-Repos. Neue Felder im Format: in `kurs.js` prüfen und im
  README («Aufgabenformat») dokumentieren.
- Doku (`befehle.js`, `doku.js`): zwei Bereiche, «Befehle» (Kurzreferenz, Aufruf in
  Python-Schreibweise, freiwillige Parameter mit `=`) und «Konzepte» (Erklärung, Beispiel,
  Stolpersteine). Beispiele kopierbar, aber nie automatisch einfügen. In der Kurzreferenz nur
  Beispiele ohne Vorbedingung (keine Tasten, Klicks, Eingaben); die erklären die Konzepte. Jeder
  Codeblock muss mit `from turtle import *` davor im Tool fehlerfrei laufen. Konzepte liegen im
  Tool; Kurse verlinken per id und ergänzen nur.
- Nichts darf beim Tippen oder Ausführen das Layout darüber verschieben (feste Höhen für
  wechselnde Statuszeilen).
- Designs: ohne gespeicherte Wahl (`turtle.design.v1`) gilt Winter vom 1.12. bis 6.1., sonst Klassisch; eine Wahl gilt immer.
  Dekoration nur CSS/SVG, hinter dem Inhalt, `pointer-events:none`, Animation über `transform`.
- Arena (`arena.html`, `assets/arena*.js`): Regeln nur in `arenakern.js` (ohne DOM, deterministisch, kein Zufall);
  Schülercode nur in `laufzeit/arena.html`; in der Arena meint `from turtle import *` die Kampfbefehle (Turtle-Namen zuerst, neue Namen englisch); Doku-Beispiele (`arenabefehle.js`) laufen dort mit `from turtle import *` davor; Duell-Link nie automatisch starten; Plätze im Ring nach Code-Reihenfolge.
- Offline: neue Dateien in `DATEIEN` in `sw.js` eintragen; `vendor/` geändert → `VERSION` hochzählen.

## Testen

```
python3 -m http.server 8123          # im Repo-Root
fuser -k 8123/tcp                    # Server beenden (nicht pkill -f)
```

Playwright mit Chromium unter `/opt/pw-browsers/chromium`; Testskripte nur im Scratchpad.
Bewährt: Start/Pause/Weiter, laufende Zeile (folgt eigenen Befehlen, bleibt bei Pause, weg bei
Turbo, am Ende und nach Änderung), Tempo während des Laufs umstellen, Endlosschleife pausieren,
`input()`, Fehlerzeile, Neuladen (Programm und Tempo bleiben), Teilen-Link in zweitem Kontext,
kaputter Link, Kursmodus (Server im Ordner über `turtle/` und `turtle-aufgaben/`, z. B. ein
Scratchpad-Ordner mit Symlinks auf beide Repos; Lernpfad, Weiter/Zurück, Übersicht, Einklappen,
Vorhersage mit «Ohne Vorhersage starten», Fragen `vorher`/`nachher` (Bild, Text, Zahl; falsch, dann richtig;
Neuladen), Ideenkarten, `?werkzeug=frage`, Freigabe weich und mit `freigabe`, Prüfung,
Selbst-Abhaken, `weiterVon`, Neuladen, kaputter oder fehlender Kurs, Kurs offline), Spiel mit `onkey`/`ontimer` (Tasten ohne Klick,
Pause), Doku (alle Beispiele aus Befehlen und Konzepten im Tool ausführen, Reiter, Kurs-Etiketten → Konzept, Suche mit node über `befehle.js`, Sprung aus
Kurzhilfe und Fehlerhilfe, Vorschläge beim Tippen (`fo`, `color`, in Klammern, nicht in Texten; Höhe fest), Esc vor Vollbild), `pruefung.js` und `kurs.js` direkt mit node, Handy-Breite (kein horizontales Scrollen), Hell/Dunkel, Arena (alle Doku-Beispiele im Duell, Fehlerhilfe mit node und im Browser, alle 6 Level mit Lösungsprogrammen im Turbo, Duell mit zwei Kontexten und Teilen-Link, kaputter Link, Kernregeln mit node), Designs Klassisch/Blüte/Winter (Datum auf 15. Dezember und 15. Juni setzen, Wahl bleibt nach Neuladen; auch bei dunklem System hell, Knopf weg im Vollbild, Dekoration weg im Vollbild, Reduced Motion), Einrückungslinien im Editor, Zoom beim Verlassen des
Feldes, Koordinatensystem, Zeiger-Koordinaten (gezoomt mit `onscreenclick` vergleichen), Vollbild Programm/Feld
(Desktop, iPad quer/hoch, Handy: Feld ganz sichtbar, kein Scrollen der Seite), Fehlermeldungen (`fehlerhilfe.js` direkt mit node prüfen), offline
(`context.setOffline(true)`: Seite offen ohne Service Worker, und mit Service Worker neu laden).
