# Mathe-SA Differentialrechnung

Interaktive Lernseite für die Mathe-Schularbeit (Differentialrechnung, 4. Jahrgang BHS).

**Live:** https://somakorcsog.github.io/mathe-sa-differentialrechnung/

## Was drin ist
- **Bei Null anfangen:** jedes Thema ohne Vorwissen erklärt, mit kleinen Zahlen und leichten Einstiegsaufgaben
- **Buchaufgaben** mit Lösungsweg Schritt für Schritt, Ergebnis-Check und „Sanftem Einstieg“
- **Probe-SA** Gruppe A und B: mit 50-Minuten-Timer oder als **Selbsttest ohne Zeit**, danach Auswertung pro Aufgabe mit Lösungsweg, „Wo ist mein Fehler?“ und den Themen zum Nachüben
- **Selbsttest bei den Buchaufgaben:** Lösungswege und Bot sind ausgeblendet, am Ende gibt es eine Auswertung
- **Theorie**, **Lernkarten**, **Zufallstraining**, **Taschenrechner**, **Formelsammlung**
- **Plotter im GeoGebra-Stil:** Eingabezeile mit echten GeoGebra-Befehlen (Extremum, Nullstelle, Wendepunkt, Tangente, Schnittpunkt, Ableitung, Integral, Löse, Max/Min …), Befehlsvorschlägen und Spickzettel; der Mathe-Bot übersetzt SA-Fragen in den passenden Befehl und trägt ihn auf Wunsch direkt ein
- **Mathe-Bot:** läuft komplett im Browser, ohne KI-Dienst, ohne Login und ohne API-Key
  - Übungsaufgaben in drei Stufen (🟢 leicht, 🟡 mittel, 🔴 schwer) zum direkten Ausfüllen und Prüfen
  - typische Fehler und Fallen (Vorzeichen, Runden, Einheiten, DEG/RAD, GeoGebra-Eingabe), passend zur Frage
  - persönlicher Lernplan („Was lerne ich heute?“) aus dem eigenen Fortschritt
  - erklärt GeoGebra-Ergebnisse („Was bedeutet das?“) und vergleicht eigene Ergebnisse mit der Lösung
- **Fortschritt** (Markierungen, Eingaben, Probe-SA, Lernkarten, Chat) bleibt nach einem Reload erhalten, mit „Alles zurücksetzen“ auf der Startseite

## Lokal starten
Reine statische Seite, kein Build nötig:

```
npx serve .
```

Dann http://localhost:3000 öffnen. Der Lernstand wird nur im Browser (localStorage) gespeichert.

## Technik
HTML, CSS, Vanilla JS · [math.js](https://mathjs.org) · [MathJax 3](https://www.mathjax.org)
