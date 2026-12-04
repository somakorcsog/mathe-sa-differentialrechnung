/* Theorie-Kapitel. Mathe in \( \) bzw. \[ \]; Dezimalkomma wird automatisch gesetzt. */
const R = String.raw;
window.THEORY = [
{ id:'t-aenderung', t:'Änderungsmaße', sub:'absolut, relativ, mittlere Änderungsrate', book:'Buch S. 8', html:R`
<p>Wenn sich eine Größe ändert, kannst du diese Änderung auf drei Arten beschreiben. Alle drei vergleichen den Funktionswert am <b>Ende</b> des Intervalls \([x;z]\) mit dem am <b>Anfang</b>.</p>
<div class="def"><h4>Definition (Buch 3. Klasse, S. 8)</h4>
<p>Änderungsmaße einer reellen Funktion \(f\) in einem Intervall \([a;b]\):</p>
<table class="mt"><tr><td><b>absolute Änderung</b> (Differenz)</td><td>\(f(b)-f(a)\)</td></tr>
<tr><td><b>mittlere Änderungsrate</b> (Differenzenquotient)</td><td>\(\dfrac{f(b)-f(a)}{b-a}\)</td></tr>
<tr><td><b>relative Änderung</b> (prozentuelle Änderung)</td><td>\(\dfrac{f(b)-f(a)}{f(a)}\quad\left(=\dfrac{f(b)}{f(a)}-1\right)\)</td></tr></table></div>
<div class="def"><h4>Definition (Buch 4. Klasse, S. 8)</h4>
<p>Ist \(f\) eine reelle Funktion, dann heißt die Zahl …</p>
<table class="mt"><tr><td>\(f(z)-f(x)\)</td><td><b>absolute Änderung</b> von \(f\) im Intervall \([x;z]\)</td></tr>
<tr><td>\(\dfrac{f(z)-f(x)}{z-x}\)</td><td><b>mittlere Änderungsrate</b> oder <b>Differenzenquotient</b> von \(f\) im Intervall \([x;z]\)</td></tr></table>
<p>Es ist dieselbe Formel wie oben, nur heißen die Intervallgrenzen \(x\) und \(z\) statt \(a\) und \(b\).</p></div>
<div class="ex"><h4>Beispiel aus dem Buch: Preis für 1 kg Mischbrot</h4>
<table class="mt nums"><tr><th>Jahr t</th><td>1990</td><td>1995</td><td>2001</td><td>2002</td><td>2008</td><td>2011</td></tr><tr><th>p(t) in €</th><td>1,42</td><td>1,65</td><td>2,03</td><td>2,09</td><td>2,66</td><td>2,80</td></tr></table>
<table class="mt stack"><thead><tr><th></th><th>1990 bis 2001</th><th>2001 bis 2011</th></tr></thead>
<tr><td>absolut</td><td>\(2{,}03-1{,}42=0{,}61\) €</td><td>\(2{,}80-2{,}03=0{,}77\) €</td></tr>
<tr><td>mittlere Änderungsrate</td><td>\(\frac{0{,}61}{11}\approx0{,}06\) €/Jahr</td><td>\(\frac{0{,}77}{10}\approx0{,}08\) €/Jahr</td></tr>
<tr><td>relativ</td><td>\(\frac{0{,}61}{1{,}42}\approx43\,\%\)</td><td>\(\frac{0{,}77}{2{,}03}\approx38\,\%\)</td></tr></table>
<p><b>So formuliert es das Buch:</b> Von 1990 bis 2001 stieg der Preis um € 0,61, von 2001 bis 2011 um € 0,77. Von 1990 bis 2001 sind die Preise durchschnittlich um ca. 0,06 €/Jahr gestiegen, von 2001 bis 2011 um ca. 0,08 €/Jahr. Von 1990 bis 2001 sind die Preise um ca. 43 % gestiegen, von 2001 bis 2011 um ca. 38 %.</p>
<p><b>Beachte:</b> Je nachdem, welches Änderungsmaß man heranzieht, kann die Beurteilung unterschiedlich ausfallen. Die relativen Änderungen legen nahe, dass die Preissteigerung bis 2001 höher war (die unterschiedlich langen Zeiträume sind aber nicht berücksichtigt). Die mittleren Änderungsraten deuten auf das Gegenteil hin (die unterschiedlichen Ausgangspreise sind aber nicht berücksichtigt).</p></div>
<p>Kurzschreibweise mit dem griechischen Delta: \(\dfrac{f(z)-f(x)}{z-x}=\dfrac{\Delta f}{\Delta x}\). Oben steht die Differenz der Funktionswerte, unten die Differenz der x-Werte (Argumente).</p>
<h4>So gehst du vor</h4>
<ol class="steps"><li>Intervall ablesen: Anfang \(x\), Ende \(z\).</li><li>Beide Funktionswerte ausrechnen oder ablesen: \(f(x)\) und \(f(z)\).</li><li>Immer <b>Ende minus Anfang</b> rechnen. Bei der Änderungsrate durch die Intervalllänge \(z-x\) dividieren.</li><li>Einheit dazuschreiben: Einheit von \(f\) <b>pro</b> Einheit von \(x\).</li></ol>
<div class="ex"><h4>Beispiel</h4><p>Weltbevölkerung (Mrd.): \(N(1900)=1{,}65\), \(N(2015)=7{,}35\).</p>
<p>absolut: \(7{,}35-1{,}65=5{,}7\) Mrd. Menschen mehr<br>relativ: \(\frac{5{,}7}{1{,}65}\approx 3{,}45 = 345\,\%\) Zunahme<br>mittlere Änderungsrate: \(\frac{5{,}7}{2015-1900}\approx0{,}05\) Mrd. Menschen pro Jahr</p></div>
<h4>Geometrische Deutung: die Sekante</h4>
<p>Für jede lineare Funktion \(f\) mit \(f(x)=k\cdot x+d\) ist der Differenzenquotient in einem Intervall \([x;z]\) gleich der Steigung \(k\):</p>
\[\frac{f(z)-f(x)}{z-x}=\frac{k\cdot z+d-(k\cdot x+d)}{z-x}=\frac{k\cdot z-k\cdot x}{z-x}=\frac{k\cdot(z-x)}{z-x}=k\]
<p>Daher ist folgende geometrische Deutung möglich: Für eine Funktion \(f\) gibt der Differenzenquotient in \([x;z]\) die Steigung der Geraden durch die Punkte \((x|f(x))\) und \((z|f(z))\) an. Diese Gerade heißt <b>Sekante</b> (lateinisch secare, schneiden).</p>
<div class="def"><h4>Merke (Buch S. 8)</h4><p>Der <b>Differenzenquotient</b> einer reellen Funktion \(f\) in einem Intervall \([x;z]\) …</p><ul><li>… ist gleich der <b>Steigung</b> der entsprechenden <b>Sekante</b>.</li><li>… kann als <b>mittlere Steigung</b> der Funktion \(f\) im Intervall \([x;z]\) gedeutet werden.</li></ul></div>
<div data-demo="sekante"></div>
<div class="warn"><h4>Typische Fehler</h4><ul>
<li>Anfang minus Ende gerechnet: dann stimmt das Vorzeichen nicht.</li>
<li>Bei der Änderungsrate nicht durch die Intervalllänge dividiert (das ist dann nur die absolute Änderung).</li>
<li>Relative Änderung durch den <b>End</b>wert dividiert. Richtig ist: durch den <b>Anfangs</b>wert \(f(x)\).</li>
<li>Einheit vergessen oder falsch: Zuerst kommt die Einheit von \(f\), dann „pro“ die Einheit von \(x\).</li>
<li>„Im Mittel steigend“ heißt nicht „überall steigend“: Dazwischen kann die Funktion auch fallen (Aufgabe 1.06).</li></ul></div>`},

{ id:'t-momentan', t:'Momentane Änderungsrate', sub:'Differentialquotient, Tangente, f′(x)', book:'Buch S. 10–12', html:R`
<p>Die mittlere Änderungsrate sagt nur, was <b>im Durchschnitt</b> passiert. Oft willst du aber wissen, wie schnell sich etwas <b>genau jetzt</b> ändert (Tacho statt Durchschnittsgeschwindigkeit). Dafür macht man das Intervall „unendlich schmal“.</p>
<div class="ex"><h4>Idee am freien Fall \(s(t)=5\cdot t^2\)</h4>
<table class="mt"><tr><th>Intervall</th><th>mittlere Geschwindigkeit</th></tr>
<tr><td>\([2;3]\)</td><td>\(\frac{45-20}{1}=25\) m/s</td></tr>
<tr><td>\([2;2{,}1]\)</td><td>\(20{,}5\) m/s</td></tr><tr><td>\([2;2{,}01]\)</td><td>\(20{,}05\) m/s</td></tr><tr><td>\([2;2{,}001]\)</td><td>\(20{,}005\) m/s</td></tr></table>
<p>Die Werte nähern sich 20. Rechnerisch mit dem Grenzwert (Limes):</p>
\[\lim_{z\to2}\frac{s(z)-s(2)}{z-2}=\lim_{z\to2}\frac{5\cdot(z^2-4)}{z-2}=\lim_{z\to2}\frac{5\cdot(z-2)(z+2)}{z-2}=\lim_{z\to2}5\cdot(z+2)=20\]
<p>Momentangeschwindigkeit nach 2 Sekunden: \(s'(2)=20\) m/s (sprich: „s Strich von 2“).</p></div>
<div class="def"><h4>Definition</h4>
<p>Ist \(f\) eine reelle Funktion, dann heißt der Grenzwert \[f'(x)=\lim_{z\to x}\frac{f(z)-f(x)}{z-x}\] <b>Änderungsrate</b> oder <b>Differentialquotient</b> von \(f\) an der Stelle \(x\).</p>
<p>Sprich: „f Strich von x ist der Grenzwert von \(\frac{f(z)-f(x)}{z-x}\) für z gegen x.“</p>
<p>Üblich sind auch die Bezeichnungen <b>momentane Änderungsrate</b> (vor allem bei zeitabhängigen Größen) oder <b>lokale Änderungsrate</b>.</p></div>
<p>Man kann also sagen: <i>Die Änderungsrate ist der Grenzwert von mittleren Änderungsraten.</i><br>Oder: <i>Der Differentialquotient ist der Grenzwert von Differenzenquotienten.</i></p>
<h4>Schreibweisen</h4>
<table class="mt"><tr><td>Differenzenquotient</td><td>\(\dfrac{f(z)-f(x)}{z-x}=\dfrac{\Delta f}{\Delta x}\)</td><td>mittlere Änderung im Intervall</td></tr>
<tr><td>Differentialquotient</td><td>\(f'(x)=\dfrac{df}{dx}=\displaystyle\lim_{\Delta x\to0}\dfrac{\Delta f}{\Delta x}\)</td><td>Änderung an einer Stelle</td></tr></table>
<p>„\(\frac{df}{dx}\)“ spricht man „df nach dx“. \(\frac{ds}{dt}\) ist also dasselbe wie \(s'(t)\) (Aufgabe 1.13).</p>
<h4>Geometrische Deutung: die Tangente</h4>
<p>Wird das Intervall immer kleiner, dreht sich die Sekante und wird zur <b>Tangente</b>. Der Differentialquotient \(f'(x_0)\) ist die <b>Steigung der Tangente</b> an der Stelle \(x_0\), also die Steigung des Graphen in diesem Punkt.</p>
<div data-demo="tangente"></div>
<p>Steigungswinkel der Tangente: \(\tan(\alpha)=k=f'(x_0)\), also \(\alpha=\arctan(f'(x_0))\). Eine Steigung von \(0{,}3\) bedeutet \(30\,\%\) Steigung.</p>
<h4>Mit Technologie</h4>
<ul><li><b>GeoGebra:</b> Funktion als <code>f(x)=…</code> eingeben, dann <code>f'(2)</code> liefert den Differentialquotienten an der Stelle 2.</li>
<li><b>TI-8x:</b> MATH → <code>nDeriv(5X²,X,2)</code></li>
<li>Hier auf der Seite: Werkzeuge → Taschenrechner → „f′(a)“.</li></ul>
<div class="warn"><h4>Typische Fehler</h4><ul><li>Differenzenquotient (Intervall) und Differentialquotient (Stelle) verwechselt. Bei „im Intervall [1;4]“ ist immer der Differenzenquotient gemeint.</li><li>Beim Ablesen aus dem Graphen die Sekante statt der Tangente eingezeichnet.</li></ul></div>`},

{ id:'t-interpret', t:'Interpretieren im Sachzusammenhang', sub:'Einheiten und Mustersätze', book:'Buch S. 15, 19', html:R`
<p>Bei Schularbeiten gibt es fast immer Punkte fürs Interpretieren. Ein guter Satz enthält: <b>Zeitpunkt oder Zeitraum</b>, <b>was sich ändert</b>, <b>wie stark</b> (Zahl mit Einheit) und das Wort <b>„im Mittel“</b> oder <b>„momentan“</b>.</p>
<table class="mt stack"><thead><tr><th>Ausdruck</th><th>Bedeutung</th><th>Mustersatz (z. B. \(T\) = Temperatur in °C, \(t\) in min)</th></tr></thead>
<tr><td>\(T(10)=60\)</td><td>Funktionswert</td><td>10 Minuten nach Beginn beträgt die Temperatur 60 °C.</td></tr>
<tr><td>\(T(10)-T(4)=-12\)</td><td>absolute Änderung</td><td>Von Minute 4 bis Minute 10 sinkt die Temperatur um 12 °C.</td></tr>
<tr><td>\(\frac{T(10)-T(4)}{6}=-2\)</td><td>mittlere Änderungsrate</td><td>Von Minute 4 bis 10 sinkt die Temperatur <b>im Mittel</b> um 2 °C pro Minute.</td></tr>
<tr><td>\(T'(10)=-1{,}5\)</td><td>momentane Änderungsrate</td><td>10 Minuten nach Beginn sinkt die Temperatur <b>momentan</b> mit 1,5 °C pro Minute.</td></tr>
<tr><td>\(T''(10)>0\)</td><td>Krümmung</td><td>10 Minuten nach Beginn nimmt die momentane Änderungsrate \(T'\) zu (der Graph ist positiv gekrümmt).</td></tr></table>
<h4>Einheit der Ableitung</h4><p>Einheit von \(f'\) = Einheit von \(f\) <b>pro</b> Einheit von \(x\). Beispiele: \(K'(x)\) in GE/ME, \(T'(t)\) in °C/min, \(V'(t)\) in m³/s (Volumenstrom), \(N'(t)\) in Kinder pro Tag, \(m'(t)\) in Gramm pro Woche.</p>
<h4>Vorzeichen deuten</h4><ul><li>\(f'(x)>0\): die Größe nimmt (momentan) zu.</li><li>\(f'(x)<0\): sie nimmt ab. Bei der Interpretation sagst du „sinkt um … pro …“ und lässt das Minus weg.</li><li>\(f'(x)=0\): sie bleibt momentan gleich (waagrechte Tangente).</li></ul>
<h4>Welches Änderungsmaß ist gemeint? (Aufgabe 1.44)</h4>
<table class="mt"><tr><td>„um 12 % gesunken“</td><td>relative Änderung \(\frac{f(z)-f(x)}{f(x)}\)</td></tr><tr><td>„stieg um € 140“</td><td>absolute Änderung \(f(z)-f(x)\)</td></tr><tr><td>„im Mittel pro Stunde um 2 °C“</td><td>mittlere Änderungsrate \(\frac{f(z)-f(x)}{z-x}\)</td></tr><tr><td>„zum Zeitpunkt … betrug der Durchfluss …“</td><td>momentane Änderungsrate \(\lim_{z\to x}\frac{f(z)-f(x)}{z-x}\)</td></tr></table>
<div class="warn"><h4>Typische Fehler</h4><ul><li>„im Mittel“ bzw. „momentan“ weggelassen.</li><li>Einheit von \(f\) statt Einheit von \(f'\) angegeben (z. B. „°C“ statt „°C pro Minute“).</li><li>Bei \(\frac{f(b)-f(a)}{b-a}\) den Zeitraum nicht genannt.</li></ul></div>`},

{ id:'t-weg', t:'Weg – Geschwindigkeit – Beschleunigung', sub:'s, v = s′, a = v′ = s″', book:'Buch S. 14, 30', html:R`
<div class="def"><h4>Merke</h4>
\[v(t)=s'(t)\qquad a(t)=v'(t)=s''(t)\]
<table class="mt"><tr><td>\(s(t)\)</td><td>zurückgelegter Weg</td><td>m</td></tr><tr><td>\(v(t)=s'(t)\)</td><td>Momentangeschwindigkeit</td><td>m/s</td></tr><tr><td>\(a(t)=s''(t)\)</td><td>Beschleunigung</td><td>m/s²</td></tr></table></div>
<ul><li><b>Mittlere</b> Geschwindigkeit in \([t_1;t_2]\): \(\bar v=\frac{s(t_2)-s(t_1)}{t_2-t_1}\) (Differenzenquotient).</li>
<li><b>Momentan</b>geschwindigkeit zum Zeitpunkt \(t\): \(v(t)=s'(t)\) (Differentialquotient).</li>
<li>Im Weg-Zeit-Diagramm ist die Geschwindigkeit die <b>Steigung</b> des Graphen. Am Wendepunkt ist sie am größten oder kleinsten.</li>
<li>Stillstand: \(v(t)=0\). Bremsen: \(a(t)<0\) (bei positiver Geschwindigkeit).</li></ul>
<div class="ex"><h4>Umrechnen</h4><p>\(1\ \text{m/s}=3{,}6\ \text{km/h}\). Also: m/s <b>mal</b> 3,6 ergibt km/h, km/h <b>durch</b> 3,6 ergibt m/s.<br>Beispiel: \(14{,}14\ \text{m/s}\cdot3{,}6\approx50{,}9\ \text{km/h}\).</p></div>
<div class="ex"><h4>Beispiel</h4><p>\(s(t)=-0{,}25t^2+15t\) (Bremsweg einer U-Bahn)<br>\(v(t)=s'(t)=-0{,}5t+15\), \(a(t)=v'(t)=-0{,}5\)<br>Die Anfangsgeschwindigkeit ist \(v(0)=15\) m/s, die Bahn bremst mit \(0{,}5\) m/s².</p></div>`},

{ id:'t-regeln', t:'Ableitungsregeln', sub:'Potenzregel, Summen- und Faktorregel', book:'Buch S. 28', html:R`
<div class="def"><h4>Zusammenfassung</h4>
<table class="mt"><thead><tr><th>Funktion</th><th>Ableitung</th></tr></thead>
<tr><td>\(f(x)=c\quad(c\in\mathbb R)\)</td><td>\(f'(x)=0\)</td></tr>
<tr><td>\(f(x)=x^n\quad(n\in\mathbb R)\)</td><td>\(f'(x)=n\cdot x^{n-1}\)</td></tr>
<tr><td>\(f(x)=x\)</td><td>\(f'(x)=1\)</td></tr>
<tr><td>\(f(x)=\frac1x\)</td><td>\(f'(x)=-\frac1{x^2}\)</td></tr>
<tr><td>\(f(x)=\sqrt x\)</td><td>\(f'(x)=\frac1{2\sqrt x}\)</td></tr>
<tr><td>\(f(x)=e^x\)</td><td>\(f'(x)=e^x\)</td></tr></table>
<p>Sind \(g\) und \(h\) differenzierbare Funktionen, dann gilt:</p>
<table class="mt"><tr><td><b>Summenregel:</b></td><td>\((g\pm h)'=g'\pm h'\)</td><td></td></tr>
<tr><td>insbesondere:</td><td>\((g\pm c)'=g'\)</td><td>\((c\in\mathbb R)\)</td></tr>
<tr><td><b>Faktorregel:</b></td><td>\((c\cdot g)'=c\cdot g'\)</td><td>\((c\in\mathbb R)\)</td></tr></table>
<p>In Worten: Jeden Summanden einzeln ableiten, eine addierte Konstante fällt weg, ein Faktor vor dem x bleibt stehen.</p></div>
<h4>Potenzregel in zwei Schritten</h4><p>Hochzahl nach vorne multiplizieren, dann Hochzahl um 1 kleiner machen:</p>
\[f(x)=4\cdot x^{3}\;\Rightarrow\;f'(x)=4\cdot3\cdot x^{2}=12x^2\]
<div class="ex"><h4>Musterbeispiel</h4>
\[f(x)=0{,}2x^3-1{,}4x^2+45{,}2x+6{,}5\]
\[f'(x)=0{,}2\cdot3x^2-1{,}4\cdot2x+45{,}2\cdot1+0=0{,}6x^2-2{,}8x+45{,}2\]
<p>Die Konstante \(6{,}5\) fällt weg, \(45{,}2x\) wird zu \(45{,}2\).</p></div>
<h4>Brüche und Wurzeln zuerst als Potenz schreiben</h4>
\[\frac{6}{x^2}=6x^{-2}\Rightarrow-12x^{-3}=-\frac{12}{x^3}\qquad\sqrt[3]{x}=x^{\frac13}\Rightarrow\tfrac13x^{-\frac23}\qquad\frac{x^3}{3}=\tfrac13x^3\Rightarrow x^2\]
<p>Klammern mit Faktor davor: Faktor stehen lassen, Klammer gliedweise ableiten: \(0{,}75(x^4+1{,}5x^2-3)\Rightarrow0{,}75(4x^3+3x)=3x^3+2{,}25x\).</p>
<h4>Höhere Ableitungen</h4><p>Leitet man \(f'\) nochmal ab, entsteht die 2. Ableitung \(f''\), dann \(f'''\) usw. Eine Polynomfunktion vom Grad \(n\) hat genau \(n\) Ableitungen, die nicht 0 sind (Aufgabe 2.26).</p>
\[f(x)=x^4\;\to\;f'=4x^3\;\to\;f''=12x^2\;\to\;f'''=24x\;\to\;f^{(4)}=24\;\to\;0\]
<p>Andere Variablen: Ist die Variable \(t\) oder \(r\), leitest du genauso ab. Buchstaben wie \(a,b,k,\pi\) sind Konstanten.</p>
<div class="warn"><h4>Typische Fehler</h4><ul><li>Konstante abgeleitet und stehen gelassen (\(6\) wird zu \(0\), nicht zu \(6\)).</li><li>\(5x\) zu \(5x\) statt zu \(5\) abgeleitet.</li><li>Bei negativer Hochzahl: \(x^{-2}\) wird zu \(-2x^{-3}\), nicht zu \(-2x^{-1}\).</li><li>\(\frac1x\) als \(x^1\) behandelt. Es ist \(x^{-1}\).</li></ul></div>`},

{ id:'t-monotonie', t:'Monotonie und Krümmung', sub:'Was f′ und f″ über den Graphen sagen', book:'Buch S. 32', html:R`
<div class="two"><div class="def"><h4>Monotonie (1. Ableitung)</h4>
<p>\(f'(x)>0\) für alle x aus einem Intervall \(\Rightarrow\) \(f\) ist dort <b>streng monoton steigend</b>.</p><p>\(f'(x)<0\) \(\Rightarrow\) \(f\) ist <b>streng monoton fallend</b>.</p><div data-mini="steigt"></div></div>
<div class="def"><h4>Krümmung (2. Ableitung)</h4>
<p>\(f''(x)>0\) \(\Rightarrow\) \(f'\) steigt, \(f\) ist <b>positiv gekrümmt</b> (linksgekrümmt) ☺ — Tangenten werden steiler.</p><p>\(f''(x)<0\) \(\Rightarrow\) \(f\) ist <b>negativ gekrümmt</b> (rechtsgekrümmt) ☹.</p><div data-mini="kruemmung"></div></div></div>
<p>Eselsbrücke: Fährst du mit dem Auto den Graphen entlang, lenkst du bei positiver Krümmung nach <b>links</b>, bei negativer nach <b>rechts</b>.</p>
<div class="def"><h4>Definition Wendestelle</h4><p>Eine Stelle, an der eine stetige Funktion ihr Krümmungsverhalten ändert, heißt <b>Wendestelle</b>. Der zugehörige Punkt auf dem Graphen heißt <b>Wendepunkt</b>.</p></div>
<h4>Vorzeichen aus dem Graphen ablesen (Aufgabe 2.31)</h4>
<ul><li><b>f:</b> Liegt der Punkt über (+), auf (0) oder unter (−) der x-Achse?</li><li><b>f′:</b> Steigt (+), fällt (−) oder ist die Tangente waagrecht (0)?</li><li><b>f″:</b> Ist der Graph wie ein lachender Mund (+) oder wie ein trauriger Mund (−) gebogen? Am Wendepunkt 0.</li></ul>
<div class="ex"><h4>Sätze aus dem Sachzusammenhang (Aufgabe 2.35)</h4><p>„Die <b>Zunahme</b> der Inflation geht zurück“: Die Inflation steigt noch (\(\pi'>0\)), aber immer langsamer (\(\pi''<0\)).</p></div>`},

{ id:'t-extrem', t:'Extrem- und Wendestellen berechnen', sub:'Hoch-, Tief-, Wendepunkt', book:'Buch S. 34, 36', html:R`
<table class="mt stack"><thead><tr><th>Stelle</th><th>Bedingung</th><th>Bedeutung</th></tr></thead>
<tr><td>Nullstelle</td><td>\(f(x)=0\)</td><td>Graph schneidet die x-Achse</td></tr>
<tr><td>lokale Maximumstelle</td><td>\(f'(x)=0\) und \(f''(x)<0\)</td><td>waagrechte Tangente, negativ gekrümmt (Hochpunkt)</td></tr>
<tr><td>lokale Minimumstelle</td><td>\(f'(x)=0\) und \(f''(x)>0\)</td><td>waagrechte Tangente, positiv gekrümmt (Tiefpunkt)</td></tr>
<tr><td>Wendestelle</td><td>\(f''(x)=0\)</td><td>Krümmung ändert sich</td></tr></table>
<p class="note">Laut eurer Lehrkraft: Das Überprüfen der Wendestelle mit \(f'''\) lasst ihr vorerst weg. Bei der Schularbeit reicht \(f''(x)=0\).</p>
<div class="ex"><h4>Musterbeispiel (Buch S. 34)</h4>
<p>Berechne die lokalen Extremstellen und die Wendestelle von \(f(x)=0{,}08x^3-0{,}96x^2+3{,}3x\).</p>
<ol class="steps"><li>Ableitungen: \(f'(x)=0{,}24x^2-1{,}92x+3{,}3\), \(f''(x)=0{,}48x-1{,}92\)</li>
<li>\(f'(x)=0\): \(0{,}24x^2-1{,}92x+3{,}3=0\Rightarrow x_1=2{,}5;\ x_2=5{,}5\) (große Lösungsformel oder Technologie)</li>
<li>In \(f''\) einsetzen: \(f''(2{,}5)=-0{,}72<0\Rightarrow\) 2,5 ist lokale <b>Maximum</b>stelle; \(f''(5{,}5)=0{,}72>0\Rightarrow\) 5,5 ist lokale <b>Minimum</b>stelle.</li>
<li>y-Werte: \(H(2{,}5|3{,}5)\), \(T(5{,}5|2{,}42)\)</li>
<li>Wendestelle: \(f''(x)=0\Rightarrow0{,}48x-1{,}92=0\Rightarrow x=4\); \(W(4|2{,}96)\)</li></ol></div>
<h4>Quadratische Gleichung lösen</h4>
\[ax^2+bx+c=0\;\Rightarrow\;x_{1,2}=\frac{-b\pm\sqrt{b^2-4ac}}{2a}\]
<div class="def"><h4>Hinweise (Buch S. 36)</h4><ul>
<li>Mit der Differentialrechnung findest du <b>lokale</b> Extremstellen. Für <b>globale</b> Extremstellen musst du zusätzlich die <b>Ränder</b> der Definitionsmenge einsetzen und vergleichen.</li>
<li>Die Wendestellen von \(f\) sind die lokalen Extremstellen der Ableitung \(f'\). An einer Wendestelle ist die Steigung (lokal) <b>am größten oder am kleinsten</b>.</li>
<li>Lies genau, was gesucht ist:<br>Zeitpunkt, zu dem die <b>Temperatur</b> am größten ist \(\to\) \(T'(t)=0\) lösen.<br>Zeitpunkt, zu dem die <b>Temperaturzunahme</b> am größten ist \(\to\) \(T''(t)=0\) lösen.</li>
<li>GeoGebra-Befehle: <code>Nullstelle(f)</code>, <code>Extremum(f)</code>, <code>Wendepunkt(f)</code></li></ul></div>
<div class="warn"><h4>Typische Fehler</h4><ul><li>x-Wert in \(f'\) statt in \(f\) eingesetzt, um die Höhe (y-Wert) zu bekommen.</li><li>Nur \(f'(x)=0\) gelöst und nicht geprüft, ob Hoch- oder Tiefpunkt.</li><li>Lösungen außerhalb der Definitionsmenge (z. B. negative Zeit) nicht weggestrichen.</li><li>„Wann steigt es am schnellsten?“ mit \(f'=0\) statt \(f''=0\) gelöst.</li></ul></div>`},

{ id:'t-tech', t:'Technologie: GeoGebra und TI', sub:'Befehle, die du brauchst', book:'Buch S. 11, 36', html:R`
<table class="mt stack"><thead><tr><th>Aufgabe</th><th>GeoGebra</th><th>TI-8x</th></tr></thead>
<tr><td>Funktion eingeben</td><td><code>f(x)=0.08x^3-0.96x^2+3.3x</code></td><td>Y= …</td></tr>
<tr><td>Funktionswert</td><td><code>f(2)</code></td><td><code>Y1(2)</code></td></tr>
<tr><td>Ableitungsfunktion</td><td><code>f'(x)</code> oder <code>Ableitung(f)</code></td><td>–</td></tr>
<tr><td>Differentialquotient an der Stelle 2</td><td><code>f'(2)</code></td><td><code>nDeriv(Y1,X,2)</code></td></tr>
<tr><td>Nullstellen</td><td><code>Nullstelle(f)</code> bzw. <code>NLöse(f(x)=0)</code></td><td>2nd CALC zero</td></tr>
<tr><td>Hoch-/Tiefpunkte</td><td><code>Extremum(f)</code></td><td>2nd CALC max/min</td></tr>
<tr><td>Wendepunkt</td><td><code>Wendepunkt(f)</code></td><td>Nullstelle von f″</td></tr>
<tr><td>Tangente</td><td><code>Tangente(2,f)</code></td><td>2nd DRAW Tangent</td></tr>
<tr><td>Funktion in Intervall zeichnen</td><td><code>Funktion(f,0,10)</code></td><td>WINDOW</td></tr></table>
<p>Beachte: In GeoGebra und am TI schreibst du Dezimalzahlen mit <b>Punkt</b> (0.08), nicht mit Komma. Winkelfunktionen wie \(\sin(x^2/10)\) rechnen im <b>Bogenmaß</b>.</p>
<p>Hier auf der Seite gibt es unter <b>Werkzeuge</b> einen Funktionsplotter, der Nullstellen, Extrem- und Wendepunkte, Tangente und Sekante automatisch anzeigt, und einen Taschenrechner mit f′(a) und Gleichungslöser.</p>`}
];
