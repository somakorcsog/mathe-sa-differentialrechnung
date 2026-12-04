# Mathe-SA Differentialrechnung

Interaktive Lernseite für die Mathe-Schularbeit (Differentialrechnung, 4. Jahrgang BHS).

**Live:** https://somakorcsog.github.io/mathe-sa-differentialrechnung/

## Was drin ist
- **Bei Null anfangen:** jedes Thema ohne Vorwissen erklärt, mit kleinen Zahlen und leichten Einstiegsaufgaben
- **Buchaufgaben** mit Lösungsweg Schritt für Schritt, Ergebnis-Check und „Sanftem Einstieg“
- **Probe-SA** Gruppe A und B (mit Timer, Punkten und Auswertung)
- **Theorie**, **Lernkarten**, **Zufallstraining**, **Taschenrechner & Plotter**, **Formelsammlung**
- **Mathe-Bot:** läuft komplett im Browser, ohne KI-Dienst, ohne Login und ohne API-Key

## Lokal starten
Reine statische Seite, kein Build nötig:

```
npx serve .
```

Dann http://localhost:3000 öffnen. Der Lernstand wird nur im Browser (localStorage) gespeichert.

## Technik
HTML, CSS, Vanilla JS · [math.js](https://mathjs.org) · [MathJax 3](https://www.mathjax.org)
