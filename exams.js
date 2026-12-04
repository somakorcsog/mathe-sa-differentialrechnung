/* Probeschularbeiten Gruppe A und B – eigene Beispiele im Stil der Buchaufgaben. Alle Werte nachgerechnet. */
(function(){
const R=String.raw;
window.FN.qA=x=>0.25*x**3-1.5*x**2+2.25*x+1;
window.FN.rB=x=>-0.25*x**3+1.5*x**2-2.25*x+3;
window.FN.hA=t=>-0.02*t**3+0.6*t**2+5;
window.FN.vB=t=>-0.1*t**3+1.5*t**2+20;

const A=[
{id:'PA1',num:'1',t:'Einwohnerzahl einer Gemeinde',q:R`<p>Die Einwohnerzahl einer Gemeinde wurde in mehreren Jahren erhoben:</p>
<table class="mt"><tr><th>Jahr</th><td>2018</td><td>2022</td><td>2024</td></tr><tr><th>Einwohner</th><td>12 400</td><td>13 330</td><td>13 900</td></tr></table>`,parts:[
{l:'a',pt:1,q:'Berechne die absolute Änderung der Einwohnerzahl von 2018 bis 2024.',chk:[{lab:'absolute Änderung',v:1500,tol:0.5}],steps:[R`absolute Änderung \(=N(2024)-N(2018)=13\,900-12\,400\)`,R`\(=1\,500\) Einwohner. Die Gemeinde hat von 2018 bis 2024 um 1 500 Einwohner zugenommen.`]},
{l:'b',pt:1,q:'Berechne die relative Änderung von 2018 bis 2024 in Prozent.',chk:[{lab:'relative Änderung in %',v:12.10,tol:0.02}],steps:[R`relative Änderung \(=\frac{N(2024)-N(2018)}{N(2018)}=\frac{1\,500}{12\,400}\)`,R`\(\approx0{,}1210=12{,}10\,\%\). Die Einwohnerzahl ist um rund 12,10 % gestiegen.`]},
{l:'c',pt:2,q:'Berechne die mittlere Änderungsrate von 2018 bis 2022 und interpretiere das Ergebnis im Sachzusammenhang.',chk:[{lab:'Einwohner pro Jahr',v:232.5,tol:0.05}],steps:[R`\(\frac{N(2022)-N(2018)}{2022-2018}=\frac{13\,330-12\,400}{4}=\frac{930}{4}\)`,R`\(=232{,}5\) Einwohner pro Jahr`,'Interpretation: Von 2018 bis 2022 ist die Einwohnerzahl <b>im Mittel um 232,5 Einwohner pro Jahr</b> gestiegen. (Einheit und „im Mittel“ nicht vergessen!)']},
{l:'d',pt:1,q:'Zeige rechnerisch, dass die Einwohnerzahl von 2022 bis 2024 im Mittel schneller gewachsen ist als von 2018 bis 2022.',chk:[{lab:'mittlere Änderungsrate 2022–2024',v:285,tol:0.5}],steps:[R`\(\frac{13\,900-13\,330}{2024-2022}=\frac{570}{2}=285\) Einwohner pro Jahr`,R`\(285>232{,}5\), also ist die Einwohnerzahl von 2022 bis 2024 im Mittel schneller gewachsen.`]}]},

{id:'PA2',num:'2',t:'Wachstum einer Pflanze',q:R`<p>Die Höhe einer Pflanze kann näherungsweise durch die Funktion \(h\) beschrieben werden:</p>
\[h(t)=-0{,}02\cdot t^3+0{,}6\cdot t^2+5\qquad 0\le t\le20\]
<p>\(t\) … Zeit in Wochen, \(h(t)\) … Höhe zur Zeit \(t\) in cm</p>`,fig:{x:[0,20,2],y:[0,90,10],xl:'t in Wochen',yl:'h(t) in cm',c:[{f:'hA'}]},parts:[
{l:'a',pt:2,q:R`Berechne den Differenzenquotienten von \(h\) im Intervall \([0;10]\) und interpretiere das Ergebnis im Sachzusammenhang.`,chk:[{lab:'cm pro Woche',v:4,tol:0.01}],steps:[R`\(h(10)=-0{,}02\cdot1000+0{,}6\cdot100+5=-20+60+5=45\), \(h(0)=5\)`,R`\(\frac{h(10)-h(0)}{10-0}=\frac{45-5}{10}=4\) cm pro Woche`,'In den ersten 10 Wochen ist die Pflanze <b>im Mittel um 4 cm pro Woche</b> gewachsen.']},
{l:'b',pt:2,q:R`Berechne \(h'(5)\) und interpretiere das Ergebnis im Sachzusammenhang.`,chk:[{lab:'h′(t)',expr:'-0.06t^2+1.2t',var:'t'},{lab:'h′(5) in cm/Woche',v:4.5,tol:0.01}],steps:[R`Potenzregel: \(h'(t)=-0{,}06\cdot t^2+1{,}2\cdot t\) (die Konstante 5 fällt weg)`,R`\(h'(5)=-0{,}06\cdot25+1{,}2\cdot5=-1{,}5+6=4{,}5\)`,'Genau 5 Wochen nach Beobachtungsbeginn wächst die Pflanze <b>momentan um 4,5 cm pro Woche</b>.']},
{l:'c',pt:2,q:'Berechne, zu welchem Zeitpunkt die Pflanze am schnellsten wächst, und gib diese maximale Wachstumsgeschwindigkeit an.',chk:[{lab:'Zeitpunkt t in Wochen',v:10,tol:0.01},{lab:'max. Wachstum in cm/Woche',v:6,tol:0.01}],steps:[R`„Am schnellsten wachsen“ heißt: \(h'\) ist maximal. Das ist die <b>Wendestelle</b> von \(h\): \(h''(t)=0\).`,R`\(h''(t)=-0{,}12\cdot t+1{,}2=0\ \Rightarrow\ t=10\)`,R`\(h'''(t)=-0{,}12<0\), also ist \(h'\) dort maximal (bei der SA reicht meist \(h''=0\)).`,R`\(h'(10)=-0{,}06\cdot100+1{,}2\cdot10=-6+12=6\)`,'Nach 10 Wochen wächst die Pflanze am schnellsten, nämlich um 6 cm pro Woche.']},
{l:'d',pt:2,q:R`Berechne \(h'(20)\) und \(h(20)\). Beschreibe, was die Ergebnisse über die Pflanze nach 20 Wochen aussagen.`,chk:[{lab:'h′(20)',v:0,tol:0.01},{lab:'h(20) in cm',v:85,tol:0.05}],steps:[R`\(h'(20)=-0{,}06\cdot400+1{,}2\cdot20=-24+24=0\)`,R`\(h(20)=-0{,}02\cdot8000+0{,}6\cdot400+5=-160+240+5=85\)`,'Nach 20 Wochen ist die Pflanze 85 cm hoch und <b>wächst nicht mehr</b> (momentane Änderungsrate 0 cm pro Woche, waagrechte Tangente).']}]},

{id:'PA3',num:'3',t:'Ableitungsregeln',q:'<p>Bilde die Ableitungen. Schreib dein Ergebnis mit ^ für Hochzahlen, z. B. 12x^3-4x.</p>',parts:[
{l:'a',pt:1,q:R`\(f(x)=3x^4-2x^2+7\). Gib \(f'(x)\) an.`,chk:[{lab:"f′(x)",expr:'12x^3-4x',var:'x'}],steps:[R`\(f'(x)=3\cdot4x^3-2\cdot2x+0=12x^3-4x\)`]},
{l:'b',pt:1,q:R`\(g(x)=\frac{x^3}{6}-4x+2\). Gib \(g'(x)\) an.`,chk:[{lab:"g′(x)",expr:'x^2/2-4',var:'x'}],steps:[R`\(\frac{x^3}{6}=\frac16x^3\Rightarrow\frac16\cdot3x^2=\frac{x^2}{2}\)`,R`\(g'(x)=\frac{x^2}{2}-4\)`]},
{l:'c',pt:1,q:R`\(s(t)=-4{,}9t^2+20t+1{,}5\). Gib \(s'(t)\) an.`,chk:[{lab:"s′(t)",expr:'-9.8t+20',var:'t'}],steps:[R`\(s'(t)=-4{,}9\cdot2t+20=-9{,}8t+20\)`]},
{l:'d',pt:1,q:R`\(k(x)=0{,}25x^4-2x^3\). Gib die <b>zweite</b> Ableitung \(k''(x)\) an.`,chk:[{lab:"k″(x)",expr:'3x^2-12x',var:'x'}],steps:[R`\(k'(x)=x^3-6x^2\)`,R`\(k''(x)=3x^2-12x\)`]},
{l:'e',pt:2,q:R`<b>Theorie:</b> Kreuze alle richtigen Ableitungen an.<br>1) \((x^5)'=5x^4\) 2) \((7)'=7\) 3) \((3x^2+5)'=6x\) 4) \(\left(\frac{x}{4}\right)'=\frac14\) 5) \((2x^3)'=6x^3\)`,mc:{opts:['1','2','3','4','5'],sol:['1','3','4']},steps:['1) richtig (Potenzregel: Hochzahl nach vorne, Hochzahl minus 1).','2) falsch: Die Ableitung einer Konstanten ist 0.',R`3) richtig: \(3\cdot2x=6x\), die Konstante 5 fällt weg (Summenregel).`,R`4) richtig: \(\frac x4=\frac14x\), Ableitung \(\frac14\) (Faktorregel).`,R`5) falsch: \((2x^3)'=6x^2\), die Hochzahl wird um 1 kleiner.`]}]},

{id:'PA4',num:'4',t:'Kurvendiskussion',q:R`<p>Gegeben ist die Polynomfunktion \(f\) mit \(f(x)=x^3-6x^2+9x+1\).</p>`,parts:[
{l:'a',pt:2,q:R`Gib \(f'(x)\) und \(f''(x)\) an.`,chk:[{lab:"f′(x)",expr:'3x^2-12x+9',var:'x'},{lab:"f″(x)",expr:'6x-12',var:'x'}],steps:[R`\(f'(x)=3x^2-12x+9\)`,R`\(f''(x)=6x-12\)`]},
{l:'b',pt:3,q:'Berechne die Extrempunkte von f und entscheide, ob es sich um einen Hoch- oder Tiefpunkt handelt.',chk:[{lab:'x des Hochpunkts',v:1},{lab:'y des Hochpunkts',v:5},{lab:'x des Tiefpunkts',v:3},{lab:'y des Tiefpunkts',v:1}],steps:[R`Notwendige Bedingung: \(f'(x)=0\Rightarrow3x^2-12x+9=0\ \big|:3\ \Rightarrow x^2-4x+3=0\)`,R`\(x_{1,2}=2\pm\sqrt{4-3}=2\pm1\Rightarrow x_1=1,\ x_2=3\)`,R`\(f''(1)=6-12=-6<0\Rightarrow\) Hochpunkt; \(f''(3)=18-12=6>0\Rightarrow\) Tiefpunkt`,R`\(f(1)=1-6+9+1=5,\quad f(3)=27-54+27+1=1\)`,R`\(H(1\,|\,5)\), \(T(3\,|\,1)\)`]},
{l:'c',pt:2,q:'Berechne den Wendepunkt von f.',chk:[{lab:'x des Wendepunkts',v:2},{lab:'y des Wendepunkts',v:3}],steps:[R`\(f''(x)=0\Rightarrow6x-12=0\Rightarrow x=2\)`,R`\(f(2)=8-24+18+1=3\Rightarrow W(2\,|\,3)\)`,R`(Kontrolle: Die Wendestelle liegt genau in der Mitte zwischen den Extremstellen 1 und 3.)`]},
{l:'d',pt:2,q:'Gib die Monotonieintervalle von f an.',steps:[R`Zwischen den Extremstellen wechselt das Monotonieverhalten. Der Leitkoeffizient ist positiv, also kommt der Graph von unten.`,R`\(f\) ist <b>streng monoton steigend</b> in \((-\infty;1]\) und in \([3;\infty)\).`,R`\(f\) ist <b>streng monoton fallend</b> in \([1;3]\).`,R`Kontrolle: \(f'(0)=9>0\) (steigt), \(f'(2)=-3<0\) (fällt).`]},
{l:'e',pt:2,q:R`Stelle die Gleichung der Tangente an den Graphen von f an der Stelle \(x=0\) auf.`,chk:[{lab:'Steigung k',v:9},{lab:'Achsenabschnitt d',v:1}],steps:[R`Steigung: \(k=f'(0)=9\)`,R`Berührpunkt: \(f(0)=1\Rightarrow P(0\,|\,1)\)`,R`\(t(x)=k\cdot x+d\): \(1=9\cdot0+d\Rightarrow d=1\)`,R`\(t:\ y=9x+1\)`]}]},

{id:'PA5',num:'5',t:'Bremsvorgang',q:R`<p>Ein Auto bremst gleichmäßig bis zum Stillstand. Der zurückgelegte Weg ab Bremsbeginn ist</p>
\[s(t)=20t-t^2\]
<p>\(t\) … Zeit ab Bremsbeginn in Sekunden, \(s(t)\) … Weg in Metern</p>`,tech:0,parts:[
{l:'a',pt:2,q:R`Stelle die Geschwindigkeitsfunktion \(v\) auf und berechne die Geschwindigkeit zu Bremsbeginn in km/h.`,chk:[{lab:'v(t)',expr:'20-2t',var:'t'},{lab:'v(0) in km/h',v:72,tol:0.1}],steps:[R`\(v(t)=s'(t)=20-2t\)`,R`\(v(0)=20\) m/s`,R`\(20\cdot3{,}6=72\) km/h`]},
{l:'b',pt:2,q:'Berechne, nach wie vielen Sekunden das Auto steht, und wie lang der Bremsweg ist.',chk:[{lab:'Zeit in s',v:10},{lab:'Bremsweg in m',v:100,tol:0.1}],steps:[R`Stillstand: \(v(t)=0\Rightarrow20-2t=0\Rightarrow t=10\) s`,R`Bremsweg: \(s(10)=200-100=100\) m`]},
{l:'c',pt:1,q:'Berechne die Beschleunigung und erkläre, was das Vorzeichen bedeutet.',chk:[{lab:'a in m/s²',v:-2}],steps:[R`\(a(t)=v'(t)=s''(t)=-2\) m/s²`,'Das negative Vorzeichen bedeutet: Das Auto wird langsamer (es bremst). Pro Sekunde nimmt die Geschwindigkeit um 2 m/s ab.']},
{l:'d',pt:1,q:R`Interpretiere die Aussage \(s'(4)=12\) im Sachzusammenhang.`,steps:[R`\(s'\) ist die Geschwindigkeit.`,'Genau 4 Sekunden nach Bremsbeginn beträgt die (momentane) Geschwindigkeit des Autos 12 m/s.']}]},

{id:'PA6',num:'6',t:'Theorie: Ableitung und Graph',q:'',parts:[
{l:'a',pt:2,q:R`Für eine Polynomfunktion \(f\) gilt \(f'(3)=0\) und \(f''(3)<0\). Kreuze die <b>zwei</b> zutreffenden Aussagen an.<br>1) Der Graph von f hat an der Stelle 3 eine waagrechte Tangente. 2) f hat an der Stelle 3 einen Tiefpunkt. 3) f hat an der Stelle 3 einen Hochpunkt. 4) f ist an der Stelle 3 positiv gekrümmt. 5) \(f(3)=0\)`,mc:{opts:['1','2','3','4','5'],sol:['1','3']},steps:[R`1) richtig: \(f'(3)=0\) heißt Steigung 0.`,R`3) richtig, 2) falsch: \(f''<0\) heißt negativ gekrümmt, also Hochpunkt.`,R`4) falsch: \(f''(3)<0\) bedeutet negativ gekrümmt.`,R`5) falsch: Über den Funktionswert \(f(3)\) wissen wir nichts.`]},
{l:'b',pt:2,q:R`Die Abbildung zeigt den Graphen der Funktion \(q\). Kreuze alle zutreffenden Aussagen an.<br>a) \(q'(2)<0\) b) \(q''(0)>0\) c) Der Differenzenquotient von q im Intervall \([1;3]\) ist negativ. d) \(q'(4)=0\) e) q hat bei \(x=2\) eine Wendestelle.`,fig:{x:[0,5,1],y:[0,6,1],xl:'x',yl:'q(x)',c:[{f:'qA'}],pts:[[1,2,'H'],[3,1,'T'],[2,1.5,'W']]},mc:{opts:['a','b','c','d','e'],sol:['a','c','e']},steps:[R`a) richtig: Zwischen H und T fällt der Graph, die Steigung ist negativ.`,R`b) falsch: Links vom Wendepunkt ist der Graph negativ gekrümmt (Rechtskurve), also \(q''(0)<0\).`,R`c) richtig: \(\frac{q(3)-q(1)}{3-1}=\frac{1-2}{2}=-0{,}5<0\).`,R`d) falsch: Bei \(x=4\) steigt der Graph, die Tangente ist nicht waagrecht.`,'e) richtig: Bei x = 2 wechselt die Krümmung.']}]}
];

const B=[
{id:'PB1',num:'1',t:'Monatsmiete einer Wohnung',q:R`<p>Die Monatsmiete einer Wohnung hat sich so entwickelt:</p>
<table class="mt"><tr><th>Jahr</th><td>2019</td><td>2022</td><td>2025</td></tr><tr><th>Miete in €</th><td>640</td><td>712</td><td>790</td></tr></table>`,parts:[
{l:'a',pt:1,q:'Berechne die absolute Änderung der Miete von 2019 bis 2025.',chk:[{lab:'absolute Änderung in €',v:150,tol:0.01}],steps:[R`\(M(2025)-M(2019)=790-640=150\) €`,'Die Miete ist von 2019 bis 2025 um 150 € gestiegen.']},
{l:'b',pt:1,q:'Berechne die relative Änderung von 2019 bis 2025 in Prozent.',chk:[{lab:'relative Änderung in %',v:23.44,tol:0.02}],steps:[R`\(\frac{790-640}{640}=\frac{150}{640}=0{,}234375\)`,R`\(\approx23{,}44\,\%\). Die Miete ist um rund 23,44 % gestiegen.`]},
{l:'c',pt:2,q:'Berechne die mittlere Änderungsrate von 2019 bis 2022 und interpretiere das Ergebnis im Sachzusammenhang.',chk:[{lab:'€ pro Jahr',v:24,tol:0.01}],steps:[R`\(\frac{712-640}{2022-2019}=\frac{72}{3}=24\) € pro Jahr`,'Von 2019 bis 2022 ist die Miete <b>im Mittel um 24 € pro Jahr</b> gestiegen.']},
{l:'d',pt:1,q:'Zeige rechnerisch, dass die Miete von 2022 bis 2025 im Mittel stärker gestiegen ist als von 2019 bis 2022.',chk:[{lab:'mittlere Änderungsrate 2022–2025',v:26,tol:0.01}],steps:[R`\(\frac{790-712}{3}=\frac{78}{3}=26\) € pro Jahr`,R`\(26>24\), also ist die Miete von 2022 bis 2025 im Mittel stärker gestiegen.`]}]},

{id:'PB2',num:'2',t:'Wassermenge in einem Becken',q:R`<p>Die Wassermenge in einem Becken kann näherungsweise durch die Funktion \(V\) beschrieben werden:</p>
\[V(t)=-0{,}1\cdot t^3+1{,}5\cdot t^2+20\qquad 0\le t\le15\]
<p>\(t\) … Zeit in Minuten, \(V(t)\) … Wassermenge zur Zeit \(t\) in Litern</p>`,fig:{x:[0,15,1],y:[0,80,10],xl:'t in min',yl:'V(t) in L',c:[{f:'vB'}]},parts:[
{l:'a',pt:2,q:R`Berechne den Differenzenquotienten von \(V\) im Intervall \([0;10]\) und interpretiere das Ergebnis im Sachzusammenhang.`,chk:[{lab:'Liter pro Minute',v:5,tol:0.01}],steps:[R`\(V(10)=-0{,}1\cdot1000+1{,}5\cdot100+20=-100+150+20=70\), \(V(0)=20\)`,R`\(\frac{V(10)-V(0)}{10-0}=\frac{70-20}{10}=5\) L/min`,'In den ersten 10 Minuten nimmt die Wassermenge <b>im Mittel um 5 Liter pro Minute</b> zu.']},
{l:'b',pt:2,q:R`Berechne \(V'(4)\) und interpretiere das Ergebnis im Sachzusammenhang.`,chk:[{lab:'V′(t)',expr:'-0.3t^2+3t',var:'t'},{lab:'V′(4) in L/min',v:7.2,tol:0.01}],steps:[R`\(V'(t)=-0{,}3\cdot t^2+3\cdot t\)`,R`\(V'(4)=-0{,}3\cdot16+3\cdot4=-4{,}8+12=7{,}2\)`,'Genau 4 Minuten nach Beobachtungsbeginn nimmt die Wassermenge <b>momentan um 7,2 Liter pro Minute</b> zu.']},
{l:'c',pt:2,q:'Berechne, zu welchem Zeitpunkt die Wassermenge am stärksten zunimmt, und gib diese maximale Zuflussrate an.',chk:[{lab:'Zeitpunkt t in min',v:5,tol:0.01},{lab:'max. Zunahme in L/min',v:7.5,tol:0.01}],steps:[R`„Am stärksten zunehmen“ heißt: \(V'\) ist maximal, also Wendestelle von \(V\): \(V''(t)=0\).`,R`\(V''(t)=-0{,}6\cdot t+3=0\Rightarrow t=5\)`,R`\(V'(5)=-0{,}3\cdot25+3\cdot5=-7{,}5+15=7{,}5\)`,'Nach 5 Minuten nimmt die Wassermenge am stärksten zu, nämlich um 7,5 Liter pro Minute.']},
{l:'d',pt:2,q:R`Berechne, ab welchem Zeitpunkt die Wassermenge abnimmt, und wie viel Wasser nach 15 Minuten im Becken ist.`,chk:[{lab:'ab t in min',v:10,tol:0.01},{lab:'V(15) in L',v:20,tol:0.05}],steps:[R`\(V'(t)=0\Rightarrow-0{,}3t^2+3t=0\Rightarrow-0{,}3t\,(t-10)=0\Rightarrow t=0\) oder \(t=10\)`,R`Für \(t>10\) ist \(V'(t)<0\) (z. B. \(V'(12)=-43{,}2+36=-7{,}2\)), die Wassermenge nimmt also ab \(t=10\) min ab.`,R`\(V(15)=-0{,}1\cdot3375+1{,}5\cdot225+20=-337{,}5+337{,}5+20=20\) Liter`]}]},

{id:'PB3',num:'3',t:'Ableitungsregeln',q:'<p>Bilde die Ableitungen. Schreib dein Ergebnis mit ^ für Hochzahlen, z. B. 10x^4-9x^2+1.</p>',parts:[
{l:'a',pt:1,q:R`\(f(x)=2x^5-3x^3+x\). Gib \(f'(x)\) an.`,chk:[{lab:"f′(x)",expr:'10x^4-9x^2+1',var:'x'}],steps:[R`\(f'(x)=2\cdot5x^4-3\cdot3x^2+1=10x^4-9x^2+1\)`]},
{l:'b',pt:1,q:R`\(g(x)=\frac{x^4}{8}+3x-5\). Gib \(g'(x)\) an.`,chk:[{lab:"g′(x)",expr:'x^3/2+3',var:'x'}],steps:[R`\(\frac18\cdot4x^3=\frac{x^3}{2}\)`,R`\(g'(x)=\frac{x^3}{2}+3\)`]},
{l:'c',pt:1,q:R`\(h(t)=-5t^2+30t+2\). Gib \(h'(t)\) an.`,chk:[{lab:"h′(t)",expr:'-10t+30',var:'t'}],steps:[R`\(h'(t)=-10t+30\)`]},
{l:'d',pt:1,q:R`\(k(x)=\frac{x^3}{3}-4x^2\). Gib die <b>zweite</b> Ableitung \(k''(x)\) an.`,chk:[{lab:"k″(x)",expr:'2x-8',var:'x'}],steps:[R`\(k'(x)=x^2-8x\)`,R`\(k''(x)=2x-8\)`]},
{l:'e',pt:2,q:R`<b>Theorie:</b> Kreuze alle richtigen Ableitungen an.<br>1) \((x^4)'=4x^3\) 2) \((5x)'=5x\) 3) \((x^2-9)'=2x\) 4) \((0{,}5x^2)'=x\) 5) \((12)'=1\)`,mc:{opts:['1','2','3','4','5'],sol:['1','3','4']},steps:['1) richtig (Potenzregel).',R`2) falsch: \((5x)'=5\).`,R`3) richtig: Die Konstante \(-9\) fällt weg.`,R`4) richtig: \(0{,}5\cdot2x=x\).`,'5) falsch: Die Ableitung einer Konstanten ist 0.']}]},

{id:'PB4',num:'4',t:'Kurvendiskussion',q:R`<p>Gegeben ist die Polynomfunktion \(f\) mit \(f(x)=-x^3+3x^2+9x-2\).</p>`,parts:[
{l:'a',pt:2,q:R`Gib \(f'(x)\) und \(f''(x)\) an.`,chk:[{lab:"f′(x)",expr:'-3x^2+6x+9',var:'x'},{lab:"f″(x)",expr:'-6x+6',var:'x'}],steps:[R`\(f'(x)=-3x^2+6x+9\)`,R`\(f''(x)=-6x+6\)`]},
{l:'b',pt:3,q:'Berechne die Extrempunkte von f und entscheide, ob es sich um einen Hoch- oder Tiefpunkt handelt.',chk:[{lab:'x des Tiefpunkts',v:-1},{lab:'y des Tiefpunkts',v:-7},{lab:'x des Hochpunkts',v:3},{lab:'y des Hochpunkts',v:25}],steps:[R`\(f'(x)=0\Rightarrow-3x^2+6x+9=0\ \big|:(-3)\ \Rightarrow x^2-2x-3=0\)`,R`\(x_{1,2}=1\pm\sqrt{1+3}=1\pm2\Rightarrow x_1=-1,\ x_2=3\)`,R`\(f''(-1)=6+6=12>0\Rightarrow\) Tiefpunkt; \(f''(3)=-18+6=-12<0\Rightarrow\) Hochpunkt`,R`\(f(-1)=1+3-9-2=-7,\quad f(3)=-27+27+27-2=25\)`,R`\(T(-1\,|\,-7)\), \(H(3\,|\,25)\)`]},
{l:'c',pt:2,q:'Berechne den Wendepunkt von f.',chk:[{lab:'x des Wendepunkts',v:1},{lab:'y des Wendepunkts',v:9}],steps:[R`\(f''(x)=0\Rightarrow-6x+6=0\Rightarrow x=1\)`,R`\(f(1)=-1+3+9-2=9\Rightarrow W(1\,|\,9)\)`]},
{l:'d',pt:2,q:'Gib die Monotonieintervalle von f an.',steps:[R`Der Leitkoeffizient ist negativ, also kommt der Graph von oben.`,R`\(f\) ist <b>streng monoton fallend</b> in \((-\infty;-1]\) und in \([3;\infty)\).`,R`\(f\) ist <b>streng monoton steigend</b> in \([-1;3]\).`,R`Kontrolle: \(f'(0)=9>0\) (steigt), \(f'(4)=-15<0\) (fällt).`]},
{l:'e',pt:2,q:R`Stelle die Gleichung der Tangente an den Graphen von f an der Stelle \(x=0\) auf.`,chk:[{lab:'Steigung k',v:9},{lab:'Achsenabschnitt d',v:-2}],steps:[R`\(k=f'(0)=9\)`,R`\(f(0)=-2\Rightarrow P(0\,|\,-2)\)`,R`\(-2=9\cdot0+d\Rightarrow d=-2\)`,R`\(t:\ y=9x-2\)`]}]},

{id:'PB5',num:'5',t:'Senkrechter Wurf',q:R`<p>Ein Ball wird senkrecht nach oben geworfen. Seine Höhe über dem Abwurfpunkt ist</p>
\[h(t)=20t-5t^2\]
<p>\(t\) … Zeit nach dem Abwurf in Sekunden, \(h(t)\) … Höhe in Metern</p>`,parts:[
{l:'a',pt:2,q:R`Stelle die Geschwindigkeitsfunktion \(v\) auf und berechne die Abwurfgeschwindigkeit in km/h.`,chk:[{lab:'v(t)',expr:'20-10t',var:'t'},{lab:'v(0) in km/h',v:72,tol:0.1}],steps:[R`\(v(t)=h'(t)=20-10t\)`,R`\(v(0)=20\) m/s`,R`\(20\cdot3{,}6=72\) km/h`]},
{l:'b',pt:2,q:'Berechne, wann der Ball seine größte Höhe erreicht, und wie hoch er dann ist.',chk:[{lab:'Zeit in s',v:2},{lab:'max. Höhe in m',v:20,tol:0.05}],steps:[R`Im höchsten Punkt ist die Geschwindigkeit 0: \(20-10t=0\Rightarrow t=2\) s`,R`\(h(2)=40-20=20\) m`]},
{l:'c',pt:1,q:'Berechne die Beschleunigung und erkläre, was das Vorzeichen bedeutet.',chk:[{lab:'a in m/s²',v:-10}],steps:[R`\(a(t)=v'(t)=h''(t)=-10\) m/s²`,'Negativ: Der Ball wird beim Steigen langsamer (die Erdanziehung bremst ihn). Pro Sekunde nimmt die Geschwindigkeit um 10 m/s ab.']},
{l:'d',pt:1,q:R`Interpretiere die Aussage \(h'(1)=10\) im Sachzusammenhang.`,steps:[R`\(h'\) ist die Geschwindigkeit.`,'Genau 1 Sekunde nach dem Abwurf steigt der Ball mit einer (momentanen) Geschwindigkeit von 10 m/s.']}]},

{id:'PB6',num:'6',t:'Theorie: Ableitung und Graph',q:'',parts:[
{l:'a',pt:2,q:R`Für eine Polynomfunktion \(f\) gilt \(f'(-2)=0\) und \(f''(-2)>0\). Kreuze die <b>zwei</b> zutreffenden Aussagen an.<br>1) Der Graph von f hat an der Stelle −2 eine waagrechte Tangente. 2) f hat an der Stelle −2 einen Hochpunkt. 3) f hat an der Stelle −2 einen Tiefpunkt. 4) f ist an der Stelle −2 negativ gekrümmt. 5) \(f(-2)<0\)`,mc:{opts:['1','2','3','4','5'],sol:['1','3']},steps:[R`1) richtig: \(f'(-2)=0\) heißt Steigung 0.`,R`3) richtig, 2) falsch: \(f''>0\) heißt positiv gekrümmt, also Tiefpunkt.`,R`4) falsch: \(f''(-2)>0\) bedeutet positiv gekrümmt.`,R`5) falsch: Über den Funktionswert wissen wir nichts.`]},
{l:'b',pt:2,q:R`Die Abbildung zeigt den Graphen der Funktion \(r\). Kreuze alle zutreffenden Aussagen an.<br>a) \(r'(2)>0\) b) \(r''(4)>0\) c) Der Differenzenquotient von r im Intervall \([0;1]\) ist positiv. d) r hat bei \(x=3\) einen Hochpunkt. e) \(r(2)>r(3)\)`,fig:{x:[0,5,1],y:[-2,4,1],xl:'x',yl:'r(x)',c:[{f:'rB'}],pts:[[1,2,'T'],[3,3,'H'],[2,2.5,'W']]},mc:{opts:['a','b','c','d','e'],sol:['a','d']},steps:[R`a) richtig: Zwischen T und H steigt der Graph.`,R`b) falsch: Rechts vom Wendepunkt ist der Graph negativ gekrümmt, also \(r''(4)<0\).`,R`c) falsch: \(\frac{r(1)-r(0)}{1-0}=\frac{2-3}{1}=-1<0\).`,'d) richtig.',R`e) falsch: \(r(2)=2{,}5<r(3)=3\).`]}]}
];

window.EXAMS=[
 {id:'A',t:'Gruppe A',tasks:A},
 {id:'B',t:'Gruppe B',tasks:B}
];
})();
