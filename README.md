# Mathe-SA Differentialrechnung

Interaktive Lernseite für die Mathe-Schularbeit (Differentialrechnung, 4. Jahrgang BHS).

**Live:** https://somakorcsog.github.io/mathe-sa-differentialrechnung/

## Was drin ist
- **Bei Null anfangen:** jedes Thema ohne Vorwissen erklärt, mit kleinen Zahlen und leichten Einstiegsaufgaben
- **Buchaufgaben** mit Lösungsweg Schritt für Schritt (kurz dabei: warum man den Schritt macht), Ergebnis-Check, „Sanftem Einstieg“ und eingeklappt „So kontrollierst du es im echten GeoGebra“
- **Probe-SA** Gruppe A und B: mit 50-Minuten-Timer oder als **Selbsttest ohne Zeit**, danach Auswertung pro Aufgabe mit Lösungsweg, „Wo ist mein Fehler?“ und den Themen zum Nachüben
- **Selbsttest bei den Buchaufgaben:** Lösungswege und Bot sind ausgeblendet, am Ende gibt es eine Auswertung
- **Theorie**, **Lernkarten**, **Zufallstraining**, **Taschenrechner**, **Formelsammlung**
- **Plotter im GeoGebra-Stil:** Eingabezeile mit echten GeoGebra-Befehlen (Extremum, Nullstelle, Wendepunkt, Tangente, Schnittpunkt, Ableitung, Integral, Löse, Max/Min …), Befehlsvorschlägen und Spickzettel; f′(x), f″(x), x₀ der Tangente und a, b der Sekante lassen sich selbst eintippen, eine eigene Ableitung wird sofort geprüft; der Mathe-Bot übersetzt SA-Fragen in den passenden Befehl und trägt ihn auf Wunsch direkt ein
- **Mathe-Bot:** läuft komplett im Browser, ohne KI-Dienst, ohne Login und ohne API-Key
  - „Frag den Bot“ bei Aufgabe, Theorie-Kasten, Lernkarte oder Training: Der Bot weiß sofort, wo du bist, zeigt die Angabe und gibt einen ersten Tipp ohne Lösung
  - zeigt bei Rechenfragen mehrere Lösungswege (händisch, GeoGebra, Graph), weitere Wege eingeklappt
  - kennt auch Kosten, Grenzkosten, Kostenkehre, Gewinn, Break-even, Stückkosten (rechnet mit eigener Funktion), Steigungswinkel, Nullstellen, Schnittpunkte
  - hilft bei der Lernstrategie: Reihenfolge, Prioritäten, wenig Zeit, wenig Vorwissen, Motivation
  - reagiert auf Zeitdruck und Prüfungsangst: erst beruhigen, dann Reihenfolge und ein Mini-Schritt, auf Wunsch ein Tagesplan bis zur SA
  - hilft beim Prüfen: Zwischenergebnisse, Runden, Einheiten, Antwortsatz, Signalwörter in Textaufgaben
  - erklärt Vorzeichen, warum ein Schritt nötig ist und wann welche Methode passt
  - fragt bei sehr kurzen oder vagen Nachrichten nach und bietet 2–4 Auswahlknöpfe an
  - GeoGebra-Hilfe bei Fehlern, abweichenden Ergebnissen und für die SA, dazu Selbst-Check, Merkzettel und Checkliste
  - erklärt auf „Was kannst du?“, wobei er hilft
  - Wissensdatenbank in `bot-wissen.js`: Warum/Wann/Wie erkenne ich/Was wenn, Fehler-Checks, Rechenbeispiele, Dialekt- und Tippfehler-Erkennung (neue Einträge einfach in `BW_KB` ergänzen)
  - prüft eigene Ableitungen („f(x)=x^3 f′(x)=3x^2 stimmt das?“), löst Gleichungen mit Lösungsweg, Schnittpunkte, Krümmung, globale Extremwerte, mittlere Änderungsrate aus zwei Werten, Musterbeispiele zum Vorrechnen
  - „Wie mache ich weiter?“, Stoffübersicht, Folgefragen zum aktuellen Thema (Beispiel, Graph, Formel, kürzer, Fehler, Eselsbrücke …)
  - **rät nicht:** Bei Fragen ohne Bezug zu Mathe oder Lernen sagt er ehrlich, dass er es noch nicht weiß (und die Frage wird anonym gesammelt)
  - versteht Rückfragen („und warum?“, „noch einfacher“, „wie in GeoGebra?“), formuliert Antwortsätze mit Einheiten, rechnet Weg-Zeit-Aufgaben und einfache Rechnungen
  - Übungsaufgaben in drei Stufen (🟢 leicht, 🟡 mittel, 🔴 schwer) zum direkten Ausfüllen und Prüfen
  - typische Fehler und Fallen (Vorzeichen, Runden, Einheiten, DEG/RAD, GeoGebra-Eingabe), passend zur Frage
  - persönlicher Lernplan („Was lerne ich heute?“) aus dem eigenen Fortschritt
  - erklärt GeoGebra-Ergebnisse („Was bedeutet das?“) und vergleicht eigene Ergebnisse mit der Lösung
- **Fortschritt** (Markierungen, Eingaben, Probe-SA, Lernkarten, Chat) bleibt nach einem Reload erhalten, mit „Alles zurücksetzen“ auf der Startseite

## Gestaltungsregel: übersichtlich bleiben
Neue Hilfen kommen nur dazu, wenn sie wirklich weiterhelfen, und dann ruhig:
- **keine neuen Knöpfe**, wenn es auch ohne geht; lieber in bestehende Bereiche einbauen
- Zusatzinfos **eingeklappt** (aufklappbar) oder als **kurze graue Zeile**, nicht als neuer Block
- pro Stelle **eine** klare Hilfe statt vieler gleichzeitig; Erklärungen kurz: was, warum, wie deuten
- lieber eine Sache gut als vieles halb; vor jedem Update am Handy prüfen, ob es noch ruhig wirkt

## Unbeantwortete Fragen
Findet der Bot keine Antwort, kann er die Frage anonym weiterleiten, damit neue Antworten dazukommen (mit Zustimmung der Klasse).
- gesendet werden nur: der Text der Frage, Datum und Uhrzeit, die Seite und der Bezug (z. B. "Aufgabe 1.14 a)"); kein Name, kein Konto
- im Bot steht dazu ein kurzer grauer Hinweis
- Versand als Push-Nachricht über [ntfy.sh](https://ntfy.sh) in den Kanal `NTFY_TOPIC` (in `app.js`); keine E-Mail-Adresse und kein Schlüssel im Code
- Nachrichten liegen bei ntfy.sh 12 Stunden und sind für alle lesbar, die den Kanalnamen kennen
- ausschalten: `NTFY_TOPIC` leer setzen, dann wird nichts gesendet und kein Hinweis angezeigt

## Lokal starten
Reine statische Seite, kein Build nötig:

```
npx serve .
```

Dann http://localhost:3000 öffnen. Der Lernstand wird nur im Browser (localStorage) gespeichert.

## Technik
HTML, CSS, Vanilla JS · [math.js](https://mathjs.org) · [MathJax 3](https://www.mathjax.org)
