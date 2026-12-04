# Mathe-SA Differentialrechnung

Interaktive Lernseite für die Mathe-Schularbeit (Differentialrechnung, 4. Jahrgang BHS).

**Live:** https://somakorcsog.github.io/mathe-sa-differentialrechnung/

## Was drin ist
- **Bei Null anfangen:** jedes Thema ohne Vorwissen erklärt, mit kleinen Zahlen und leichten Einstiegsaufgaben
- **Buchaufgaben** mit Lösungsweg Schritt für Schritt, Ergebnis-Check und „Sanftem Einstieg“
- **Probe-SA** Gruppe A und B (mit Timer, Punkten und Auswertung)
- **Theorie**, **Lernkarten**, **Zufallstraining**, **Taschenrechner**, **Formelsammlung**
- **Plotter im GeoGebra-Stil:** Eingabezeile mit echten GeoGebra-Befehlen (Extremum, Nullstelle, Wendepunkt, Tangente, Schnittpunkt, Ableitung, Integral, Löse, Max/Min …), Befehlsvorschlägen und Spickzettel; der Mathe-Bot übersetzt SA-Fragen in den passenden Befehl und trägt ihn auf Wunsch direkt ein
- **Mathe-Bot:** läuft komplett im Browser, ohne KI-Dienst, ohne Login und ohne API-Key

## Lokal starten
Reine statische Seite, kein Build nötig:

```
npx serve .
```

Dann http://localhost:3000 öffnen. Der Lernstand wird nur im Browser (localStorage) gespeichert.

## Technik
HTML, CSS, Vanilla JS · [math.js](https://mathjs.org) · [MathJax 3](https://www.mathjax.org)
