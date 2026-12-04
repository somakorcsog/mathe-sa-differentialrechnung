/* Lernkarten zum SA-Stoff. Inhalt wie im Theorieteil (Buch 3./4. Klasse). */
(function(){
const R=String.raw;
window.DECKS=[
 {id:'aen',t:'Änderungsmaße'},
 {id:'mom',t:'Differentialquotient'},
 {id:'int',t:'Interpretieren'},
 {id:'abl',t:'Ableitungsregeln'},
 {id:'weg',t:'Weg – Geschwindigkeit'},
 {id:'kurv',t:'Monotonie, Krümmung, Extrema'},
 {id:'tech',t:'Technologie'},
 {id:'fehl',t:'Typische Fehler'}
];
const C=[
['aen',R`Wie berechnest du die <b>absolute Änderung</b> von \(f\) im Intervall \([a;b]\)?`,R`\[f(b)-f(a)\]Das ist die <b>Differenz</b>. Einheit: dieselbe wie \(f\) (z. B. €).`],
['aen',R`Wie berechnest du die <b>mittlere Änderungsrate</b> (den Differenzenquotienten) von \(f\) in \([a;b]\)?`,R`\[\frac{f(b)-f(a)}{b-a}\]Einheit: Einheit von \(f\) pro Einheit von \(x\) (z. B. €/Jahr).`],
['aen',R`Wie berechnest du die <b>relative Änderung</b> (prozentuelle Änderung) von \(f\) in \([a;b]\)?`,R`\[\frac{f(b)-f(a)}{f(a)}\quad\left(=\frac{f(b)}{f(a)}-1\right)\]Meist in Prozent angegeben. Man teilt durch den <b>Anfangswert</b> \(f(a)\).`],
['aen','„Der Preis stieg um € 140.“ Welches Änderungsmaß ist das?',R`<b>absolute Änderung</b> \(f(z)-f(x)\)`],
['aen','„Die Zahl der Unfälle ist um 12 % gesunken.“ Welches Änderungsmaß ist das?',R`<b>relative Änderung</b> \(\frac{f(z)-f(x)}{f(x)}\)`],
['aen','„Die Temperatur stieg im Mittel pro Stunde um 2 °C.“ Welches Änderungsmaß ist das?',R`<b>mittlere Änderungsrate</b> \(\frac{f(z)-f(x)}{z-x}\)`],
['aen','Was bedeutet der Differenzenquotient geometrisch?',R`Er ist die <b>Steigung der Sekante</b> durch die Punkte \((a\,|\,f(a))\) und \((b\,|\,f(b))\).`],
['aen',R`\(f(2)=10\), \(f(6)=22\). Berechne die mittlere Änderungsrate in \([2;6]\).`,R`\[\frac{22-10}{6-2}=\frac{12}{4}=3\]`],
['aen','Ein Wert steigt von 80 auf 92. Wie groß ist die relative Änderung?',R`\[\frac{92-80}{80}=0{,}15=15\,\%\]`],
['aen','Mischbrot (Buch S. 8): Warum kann man mit verschiedenen Änderungsmaßen zu unterschiedlichen Urteilen kommen?','Je nachdem, welches Änderungsmaß man heranzieht, kann die Beurteilung unterschiedlich ausfallen. Die relative Änderung hängt vom Anfangswert ab, und die Zeiträume sind unterschiedlich lang. Die mittlere Änderungsrate vergleicht „pro Jahr“.'],

['mom','Wie lautet die Definition des <b>Differentialquotienten</b>?',R`\[f'(x)=\lim_{z\to x}\frac{f(z)-f(x)}{z-x}\]Sprich: „f Strich von x ist der Grenzwert von … für z gegen x.“`],
['mom','Welche anderen Namen gibt es für den Differentialquotienten?',R`<b>Änderungsrate</b>, <b>momentane Änderungsrate</b> (vor allem bei zeitabhängigen Größen) oder <b>lokale Änderungsrate</b>.`],
['mom','Ergänze: „Der Differentialquotient ist der Grenzwert von …“','… <b>Differenzenquotienten</b>. Oder: Die Änderungsrate ist der Grenzwert von mittleren Änderungsraten.'],
['mom',R`Was bedeutet \(f'(x_0)\) geometrisch?`,R`Die <b>Steigung der Tangente</b> an den Graphen von \(f\) an der Stelle \(x_0\).`],
['mom',R`Wie spricht man \(\frac{df}{dx}\), und was bedeutet es?`,R`„df nach dx“. Es ist dasselbe wie \(f'(x)\). Ebenso ist \(\frac{ds}{dt}=s'(t)\).`],
['mom','Was passiert mit der Sekante, wenn das Intervall immer kleiner wird?','Die Sekante dreht sich und wird zur <b>Tangente</b>. Aus der mittleren Änderungsrate wird die momentane Änderungsrate.'],
['mom',R`\(s(t)=5t^2\) (s in m, t in s). Wie groß ist die Momentangeschwindigkeit nach 2 Sekunden?`,R`\(s'(t)=10t\Rightarrow s'(2)=20\) m/s`],
['mom',R`Wie stellst du die Gleichung der Tangente an der Stelle \(x_0\) auf?`,R`1) Steigung \(k=f'(x_0)\)<br>2) Berührpunkt \((x_0\,|\,f(x_0))\)<br>3) In \(y=k\cdot x+d\) einsetzen und \(d\) ausrechnen.`],

['int','Was gehört in einen guten Interpretationssatz?','<b>Zeitpunkt oder Zeitraum</b>, <b>was sich ändert</b>, <b>wie stark (Zahl mit Einheit)</b> und das Wort <b>„im Mittel“</b> oder <b>„momentan“</b>.'],
['int',R`Interpretiere \(T'(10)=-1{,}5\) (\(T\) in °C, \(t\) in min).`,'10 Minuten nach Beginn sinkt die Temperatur <b>momentan</b> mit 1,5 °C pro Minute.'],
['int',R`Interpretiere \(\frac{T(10)-T(4)}{6}=-2\) (\(T\) in °C, \(t\) in min).`,'Von Minute 4 bis Minute 10 sinkt die Temperatur <b>im Mittel</b> um 2 °C pro Minute.'],
['int',R`Interpretiere \(T(10)-T(4)=-12\).`,'Von Minute 4 bis Minute 10 sinkt die Temperatur um 12 °C (absolute Änderung).'],
['int',R`Welche Einheit hat \(f'\)?`,R`Einheit von \(f\) <b>pro</b> Einheit von \(x\). Beispiele: \(K'(x)\) in GE/ME, \(T'(t)\) in °C/min, \(V'(t)\) in m³/s.`],
['int',R`Interpretiere \(T''(10)>0\).`,R`10 Minuten nach Beginn nimmt die momentane Änderungsrate \(T'\) zu (der Graph ist positiv gekrümmt).`],
['int',R`Was bedeutet \(f'(x)=0\) im Sachzusammenhang?`,'Die Größe bleibt <b>momentan gleich</b> (waagrechte Tangente).'],
['int','„Die Zunahme der Inflation geht zurück.“ Was gilt für π′ und π″?',R`Die Inflation steigt noch, also \(\pi'>0\), aber immer langsamer, also \(\pi''<0\).`],

['abl',R`Was ist die Ableitung einer Konstanten \(f(x)=c\)?`,R`\(f'(x)=0\)`],
['abl','Wie lautet die <b>Potenzregel</b>?',R`\[f(x)=x^n\Rightarrow f'(x)=n\cdot x^{n-1}\]Hochzahl nach vorne multiplizieren, dann Hochzahl um 1 kleiner machen.`],
['abl','Wie lauten <b>Summenregel</b> und <b>Faktorregel</b>?',R`Summenregel: \((g\pm h)'=g'\pm h'\), insbesondere \((g\pm c)'=g'\)<br>Faktorregel: \((c\cdot g)'=c\cdot g'\)`],
['abl',R`\(f(x)=\frac1x\). Was ist \(f'(x)\)?`,R`\(f'(x)=-\frac{1}{x^2}\)`],
['abl',R`\(f(x)=\sqrt x\). Was ist \(f'(x)\)?`,R`\(f'(x)=\frac{1}{2\sqrt x}\)`],
['abl',R`\(f(x)=e^x\). Was ist \(f'(x)\)?`,R`\(f'(x)=e^x\)`],
['abl',R`\(f(x)=4x^3\). Was ist \(f'(x)\)?`,R`\(f'(x)=4\cdot3x^2=12x^2\)`],
['abl',R`\(f(x)=0{,}2x^3-1{,}4x^2+45{,}2x+6{,}5\). Was ist \(f'(x)\)?`,R`\(f'(x)=0{,}6x^2-2{,}8x+45{,}2\)<br>Die Konstante 6,5 fällt weg, \(45{,}2x\) wird zu \(45{,}2\).`],
['abl',R`\(f(x)=\frac{6}{x^2}\). Was ist \(f'(x)\)?`,R`\(\frac{6}{x^2}=6x^{-2}\Rightarrow f'(x)=-12x^{-3}=-\frac{12}{x^3}\)`],
['abl',R`\(f(x)=\frac{x^3}{3}\). Was ist \(f'(x)\)?`,R`\(\frac13x^3\Rightarrow f'(x)=x^2\)`],
['abl',R`\(f(x)=x^4\). Was ist \(f'''(x)\)?`,R`\(f'=4x^3,\ f''=12x^2,\ f'''=24x\)`],
['abl',R`Wie viele Ableitungen, die nicht 0 sind, hat eine Polynomfunktion vom Grad \(n\)?`,R`Genau \(n\) (Aufgabe 2.26).`],

['weg','Wie hängen Weg, Geschwindigkeit und Beschleunigung zusammen?',R`\[v(t)=s'(t)\qquad a(t)=v'(t)=s''(t)\]`],
['weg','Wie rechnest du m/s in km/h um?',R`Mal 3,6. Umgekehrt: km/h durch 3,6 ergibt m/s. Beispiel: \(20\ \text{m/s}=72\ \text{km/h}\).`],
['weg',R`Wie berechnest du die mittlere Geschwindigkeit in \([t_1;t_2]\)?`,R`\[\bar v=\frac{s(t_2)-s(t_1)}{t_2-t_1}\]Das ist ein Differenzenquotient.`],
['weg','Was ist die Bedingung für Stillstand?',R`\(v(t)=0\)`],
['weg',R`Was bedeutet \(a(t)<0\), wenn sich der Körper vorwärts bewegt?`,'Er wird <b>langsamer</b> (bremst).'],
['weg',R`\(s(t)=-0{,}25t^2+15t\). Gib \(v(t)\), \(a(t)\) und die Anfangsgeschwindigkeit an.`,R`\(v(t)=-0{,}5t+15\), \(a(t)=-0{,}5\) m/s², \(v(0)=15\) m/s`],
['weg','Wo ist im Weg-Zeit-Diagramm die Geschwindigkeit am größten oder kleinsten?','Am <b>Wendepunkt</b>, denn dort ist die Steigung des Graphen am größten oder kleinsten.'],

['kurv',R`\(f'(x)>0\) für alle x eines Intervalls. Was folgt?`,R`\(f\) ist dort <b>streng monoton steigend</b>.`],
['kurv',R`Was bedeutet \(f''(x)>0\)?`,R`\(f'\) steigt, \(f\) ist <b>positiv gekrümmt</b> (linksgekrümmt) ☺. Die Tangenten werden steiler.`],
['kurv',R`Was bedeutet \(f''(x)<0\)?`,R`\(f\) ist <b>negativ gekrümmt</b> (rechtsgekrümmt) ☹.`],
['kurv','Welche Bedingungen gelten für einen <b>Hochpunkt</b> (lokale Maximumstelle)?',R`\(f'(x)=0\) und \(f''(x)<0\)`],
['kurv','Welche Bedingungen gelten für einen <b>Tiefpunkt</b> (lokale Minimumstelle)?',R`\(f'(x)=0\) und \(f''(x)>0\)`],
['kurv','Welche Bedingung gilt für eine <b>Wendestelle</b>?',R`\(f''(x)=0\). Die Prüfung mit \(f'''\) lasst ihr laut Lehrkraft weg.`],
['kurv','Was ist eine Wendestelle (Definition)?','Eine Stelle, an der eine stetige Funktion ihr <b>Krümmungsverhalten ändert</b>. Der Punkt auf dem Graphen heißt Wendepunkt.'],
['kurv','Wie findest du <b>globale</b> Extremstellen?','Zuerst die lokalen Extremstellen berechnen, dann zusätzlich die <b>Ränder</b> der Definitionsmenge einsetzen und alle Funktionswerte vergleichen.'],
['kurv','„Wann ist die Temperatur am größten?“ und „Wann nimmt die Temperatur am stärksten zu?“: Welche Gleichung löst du jeweils?',R`Temperatur am größten: \(T'(t)=0\)<br>Zunahme am größten: \(T''(t)=0\)`],
['kurv',R`Die Wendestellen von \(f\) sind die … von \(f'\).`,R`<b>Extremstellen</b>. An einer Wendestelle ist die Steigung (lokal) am größten oder am kleinsten.`],
['kurv',R`Wie löst du \(ax^2+bx+c=0\)?`,R`\[x_{1,2}=\frac{-b\pm\sqrt{b^2-4ac}}{2a}\]`],

['tech','Welche GeoGebra-Befehle gibt es für Nullstellen, Hoch-/Tiefpunkte und Wendepunkte?',R`<code>Nullstelle(f)</code>, <code>Extremum(f)</code>, <code>Wendepunkt(f)</code>`],
['tech',R`Wie berechnest du \(f'(2)\) mit Technologie?`,R`GeoGebra: <code>f'(2)</code><br>TI: <code>nDeriv(Y1,X,2)</code>`],
['tech','Wie gibst du die Tangente an der Stelle 2 in GeoGebra ein?',R`<code>Tangente(2,f)</code>`],
['tech','Worauf musst du bei Dezimalzahlen in GeoGebra und am TI achten?','Dezimalpunkt statt Komma: <code>0.08</code>, nicht 0,08.'],

['fehl',R`Was ist falsch: \((x^2+6)'=2x+6\)?`,R`Die Konstante fällt weg: \((x^2+6)'=2x\).`],
['fehl',R`Was ist falsch: \((5x)'=5x\)?`,R`\((5x)'=5\), denn \(x=x^1\) und \(1\cdot x^0=1\).`],
['fehl',R`Bei \(T'(t)\) wird die Einheit „°C“ angegeben. Was ist falsch?`,R`Die Einheit von \(T'\) ist <b>°C pro Minute</b> (Einheit von \(T\) pro Einheit von \(t\)).`],
['fehl','Für den y-Wert eines Hochpunkts wird die x-Stelle in f′ eingesetzt. Was ist falsch?',R`Der y-Wert kommt aus \(f\): Die Stelle in \(f(x)\) einsetzen. In \(f'\) kommt immer 0 heraus.`],
['fehl','Bei der Interpretation einer mittleren Änderungsrate fehlt etwas Wichtiges. Was?','Das Wort <b>„im Mittel“</b> und der <b>Zeitraum</b> (von … bis …).']
];
window.CARDS=C.map((c,i)=>({id:'k'+i,d:c[0],f:c[1],b:c[2]}));
})();
