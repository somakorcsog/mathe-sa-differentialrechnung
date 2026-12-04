/* Buchaufgaben, Musterbeispiele und Aufgabenpool. Graphen sind nachgezeichnet. */
(function(){
const R = String.raw;
// monotone kubische Interpolation (für nachgezeichnete Graphen)
function fc(pts){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),n=xs.length,d=[],m=new Array(n).fill(0);
 for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));m[0]=d[0];m[n-1]=d[n-2];
 for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
 for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue}const a=m[i]/d[i],b=m[i+1]/d[i],s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}}
 return x=>{let i=0;while(i<n-2&&x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h;
  return ys[i]*(2*t**3-3*t**2+1)+h*m[i]*(t**3-2*t**2+t)+ys[i+1]*(-2*t**3+3*t**2)+h*m[i+1]*(t**3-t**2)}}
const poly=c=>x=>c.reduce((s,a)=>s*x+a,0);
const F={
 welt:fc([[1900,1.65],[1950,2.53],[1980,4.44],[2000,6.13],[2015,7.35]]),
 g106:fc([[0.5,1],[1,1.9],[1.5,2.6],[2,3.1],[2.6,3.3],[3,2.6],[3.35,1.35],[4,2.4],[5,3.6],[6,4.1],[6.6,4.05],[7,3.8],[8,3.0]]),
 s106b:fc([[1,4],[2,2.5],[3,3.2],[4,1.5],[5,1]]),
 s106c:fc([[3,2],[4.5,4],[6.5,1],[8,2]]),
 f107a:x=>-(x**4)/100+x*x/10,
 f107b:x=>10-x-Math.sin(x*x/10),
 g1:fc([[0,1.2],[1,2.0],[2,3.3],[3,4.6],[4,3.0],[5,1.2],[5.5,0.7],[6,0.55],[7,0.5]]),
 g2:fc([[0,4.3],[0.8,1.0],[1.5,2.4],[2,3.4],[2.5,4.1],[3.5,4.5],[4.5,4.2],[5.5,3.6],[6.5,2.6],[7.5,1.4]]),
 g3:fc([[0,0],[1,1.0],[2,1.6],[3,2.6],[4,4.0],[5,4.7],[6,5.0],[7,5.2],[7.5,5.3]]),
 l119f:x=>0.2*x+1, l119g:x=>1/x, l119h:x=>0.5*(x-3.5)**2+2.2,
 s120:t=>t<=20?0.25*t*t:t<=40?100+10*(t-20):t<=60?300+10*(t-40)-0.25*(t-40)**2:400,
 m121:t=>6000/(1+Math.exp(-(t-37.6002)/5.96492)),
 seg:fc([[0,0],[10,5],[20,17],[25,28],[30,45],[35,62],[40,73],[45,80],[50,85],[55,88],[60,89.5],[70,90]]),
 h133:poly([-0.00097,0.06,-1.203,7.96,10]),
 h135:t=>840+220*Math.cos(Math.PI*t/5.3),
 f140:x=>0.6*(x+1)*(x-1.2)*(x-2.2),
 l141a:x=>x-1, l141b:x=>x*x-4*x+5, l141c:x=>(x-2)**3+1,
 s228:poly([-1/64,15/16,0,0]),
 s229:poly([1/12,-1/2,0,8/3]),
 f231:x=>-0.216+3.4*Math.exp(-((x+1.2)**2)/0.9)+0.9*Math.exp(-((x-0.4)**2)/0.5)-1.4*Math.exp(-((x-2.028)**2)/0.6)+4.2/(1+Math.exp(-3*(x-3.4))),
 f233:poly([-1/36,1/4,0,2]),
 a238:poly([-0.06,0.2,1,3]), b238:poly([3/64,-9/16,0,15]), c238:poly([3,-5,0,3]), d238:poly([1,0,6,10]), e238:poly([-0.5,6,-22.5,35]),
 h248:poly([0.3,-4.5,15,0,0]),
 s250:t=>4/81*(t**5-15*t**4+60*t**3),
 ubahn:poly([-1/180,0.5,0,0]),
 heli:poly([-1/600,13/80,0,0]),
 s34:poly([0.08,-0.96,3.3,0]),
 fall:t=>5*t*t
};
window.FN=F;

const T=[];
const add=o=>T.push(o);

/* ---------- Musterbeispiele ---------- */
add({id:'M1.01',mb:1,p:8,sec:'muster',t:'Weltbevölkerung (Musterbeispiel 1.01)',q:R`
<p>In der Tabelle ist die Weltbevölkerung \(N(t)\) (in Milliarden) im Jahr \(t\) angegeben.</p>
<table class="mt nums"><tr><th>t</th><td>1900</td><td>1950</td><td>1980</td><td>2000</td><td>2015</td></tr><tr><th>N(t)</th><td>1,65</td><td>2,53</td><td>4,44</td><td>6,13</td><td>7,35</td></tr></table>`,
parts:[
{l:'a',q:R`Interpretiere die Berechnungen i. \(7{,}35-1{,}65=5{,}7\) und ii. \(\frac{7{,}35-1{,}65}{2015-1900}\approx0{,}05\).`,steps:[R`i. Das ist die <b>absolute Änderung</b>: Im Jahr 2015 gab es um ca. 5,7 Milliarden Menschen mehr als im Jahr 1900.`,R`ii. Das ist die <b>mittlere Änderungsrate</b>: Von 1900 bis 2015 nahm die Weltbevölkerung im Mittel um rund 0,05 Milliarden (= 50 Millionen) Menschen pro Jahr zu.`]},
{l:'b',q:R`Überprüfe, ob die Weltbevölkerung von 1950 bis 1980 oder von 1980 bis 2000 im Mittel schneller wuchs.`,steps:[R`1950 bis 1980: \(\frac{4{,}44-2{,}53}{1980-1950}\approx0{,}0637\) Mrd. Menschen pro Jahr`,R`1980 bis 2000: \(\frac{6{,}13-4{,}44}{2000-1980}=0{,}0845\) Mrd. Menschen pro Jahr`,R`Das Wachstum verlief von 1980 bis 2000 im Mittel schneller.`]},
{l:'c',q:R`Stelle eine Formel für die mittlere jährliche Änderung im Zeitintervall \([t_1;t_2]\) auf.`,steps:[R`\[\frac{N(t_2)-N(t_1)}{t_2-t_1}\]`]}]});

add({id:'M1.10',mb:1,p:10,sec:'muster',t:'Freier Fall (Musterbeispiel 1.10)',q:R`
<p>Von einer überhängenden Felswand bricht ein Stein ab. Im freien Fall gilt näherungsweise \(s(t)=5\cdot t^2\) (\(t\) in s, \(s(t)\) in m).</p>`,
fig:{x:[0,5.5,1],y:[0,140,20],xl:'t in s',yl:'s(t) in m',c:[{f:'fall'}],sec:[{f:'fall',a:2,b:3}],tan:[{f:'fall',x0:2}]},
parts:[
{l:'a',q:R`Berechne die mittlere Geschwindigkeit in den Intervallen \([2;5]\), \([2;4]\) und \([2;3]\).`,steps:[R`\(\frac{s(5)-s(2)}{5-2}=\frac{125-20}{3}=35\) m/s`,R`\(\frac{s(4)-s(2)}{4-2}=\frac{80-20}{2}=30\) m/s`,R`\(\frac{s(3)-s(2)}{3-2}=\frac{45-20}{1}=25\) m/s`]},
{l:'b',q:R`Gib eine Vermutung für die Momentangeschwindigkeit nach 2 Sekunden ab.`,steps:[R`Immer kleinere Intervalle: \([2;2{,}1]\to20{,}5\), \([2;2{,}01]\to20{,}05\), \([2;2{,}001]\to20{,}005\) m/s.`,R`Die Werte nähern sich 20. Vermutung: Die Momentangeschwindigkeit nach 2 s beträgt <b>20 m/s</b>.`,R`Exakt mit Limes: \(\lim\limits_{z\to2}\frac{5z^2-20}{z-2}=\lim\limits_{z\to2}5(z+2)=20\), also \(s'(2)=20\) m/s.`]}]});

add({id:'M34',mb:1,p:34,sec:'muster',t:'Extrem- und Wendestellen (Musterbeispiel S. 34)',q:R`<p>Berechne die lokalen Extremstellen und die Wendestelle der Funktion \(f(x)=0{,}08x^3-0{,}96x^2+3{,}3x\).</p>`,
fig:{x:[0,8,1],y:[0,6,1],xl:'x',yl:'f(x)',c:[{f:'s34'}],pts:[[2.5,3.5,'H'],[5.5,2.42,'T'],[4,2.96,'W']]},
parts:[{l:'',q:'',steps:[R`Ableitungen: \(f'(x)=0{,}24x^2-1{,}92x+3{,}3\); \(f''(x)=0{,}48x-1{,}92\)`,R`Lokale Extremstellen: \(f'(x)=0\Rightarrow0{,}24x^2-1{,}92x+3{,}3=0\Rightarrow x_1=2{,}5;\ x_2=5{,}5\)`,R`Einsetzen in \(f''\): \(f''(2{,}5)=-0{,}72<0\Rightarrow\) 2,5 ist lokale Maximumstelle. \(f''(5{,}5)=+0{,}72>0\Rightarrow\) 5,5 ist lokale Minimumstelle.`,R`Wendestelle: \(f''(x)=0\Rightarrow0{,}48x-1{,}92=0\Rightarrow x=4\). (Den Test mit \(f'''\) lasst ihr laut Lehrkraft weg.)`,R`Punkte: \(H(2{,}5|3{,}5)\), \(T(5{,}5|2{,}42)\), \(W(4|2{,}96)\)`]}]});

add({id:'M2.46',mb:1,p:36,sec:'muster',t:'Hubschrauber (Musterbeispiel 2.46)',q:R`<p>Die Höhe eines Hubschraubers in den ersten 80 Sekunden nach dem Start: \(h(t)=-\frac1{600}t^3+\frac{13}{80}t^2\) (\(t\) in s, \(h(t)\) in m).</p>`,
fig:{x:[0,80,10],y:[0,250,50],xl:'t in s',yl:'h(t) in m',c:[{f:'heli'}],pts:[[65,228.85,'Hochpunkt'],[32.5,114.43,'W']],tan:[{f:'heli',x0:32.5}]},
parts:[
{l:'a',q:'Berechne die maximale Höhe des Hubschraubers in diesem Zeitraum.',steps:[R`\(h'(t)=-\frac1{200}t^2+\frac{13}{40}t\), \(h''(t)=-\frac1{100}t+\frac{13}{40}\)`,R`\(h'(t)=0\Rightarrow t\cdot(-\frac1{200}t+\frac{13}{40})=0\Rightarrow t=0\) oder \(t=65\)`,R`\(h''(0)=\frac{13}{40}>0\Rightarrow\) Minimumstelle; \(h''(65)=-\frac{13}{40}<0\Rightarrow\) Maximumstelle`,R`\(h(65)\approx228{,}85\). Ränder prüfen: \(h(0)=0\), \(h(80)\approx186{,}7\).`,R`<b>Antwort:</b> Der Hubschrauber erreicht eine maximale Höhe von knapp 229 m.`],chk:[{lab:'max. Höhe in m',v:228.85,tol:0.6}]},
{l:'b',q:'Wann war die Steiggeschwindigkeit am größten? Wie groß ist sie?',steps:[R`Größte Steigung \(\to\) Wendestelle: \(h''(t)=0\Rightarrow-\frac1{100}t+\frac{13}{40}=0\Rightarrow t=32{,}5\)`,R`Steigung dort: \(h'(32{,}5)\approx5{,}28\)`,R`<b>Antwort:</b> 32,5 Sekunden nach dem Start ist die Steiggeschwindigkeit mit ca. 5,28 m/s am größten.`],chk:[{lab:'Zeitpunkt in s',v:32.5},{lab:'Geschwindigkeit in m/s',v:5.28,tol:0.02}]}]});

/* ---------- Buch 3. Klasse, S. 8–9 ---------- */
add({id:'K3-M1.01',num:'1.01',mb:1,p:8,sec:'aen3',t:'Drei Änderungsmaße (Musterbeispiel 3. Kl.)',q:R`<p>Berechne die absolute Änderung, die mittlere Änderungsrate und die relative Änderung der Funktion \(f\) im Intervall \([2;5]\): a) \(f(x)=2x+3\) b) \(f(x)=x^2\)</p>`,
parts:[
{l:'a',q:R`\(f(x)=2x+3\)`,steps:[R`absolute Änderung: \(f(5)-f(2)=(2\cdot5+3)-(2\cdot2+3)=13-7=6\)`,R`mittlere Änderungsrate: \(\frac{f(5)-f(2)}{5-2}=\frac63=2\)`,R`relative Änderung: \(\frac{f(5)-f(2)}{f(2)}=\frac67\approx0{,}86=86\,\%\)`]},
{l:'b',q:R`\(f(x)=x^2\)`,steps:[R`absolute Änderung: \(f(5)-f(2)=5^2-2^2=21\)`,R`mittlere Änderungsrate: \(\frac{21}{5-2}=7\)`,R`relative Änderung: \(\frac{21}{f(2)}=\frac{21}4=5{,}25=525\,\%\)`]}]});

add({id:'K3-1.02',num:'1.02',p:9,sec:'aen3',t:'Preise für einen Einkauf',q:R`<p>Durchschnittspreise für einen Einkauf von 1 kg Mischbrot, ½ kg Vollkornbrot und 5 Maschinensemmeln:</p>
<table class="mt nums"><tr><th>Jahr t</th><td>1990</td><td>1995</td><td>2001</td><td>2002</td><td>2008</td><td>2011</td></tr><tr><th>Preis p(t) in €</th><td>4,66</td><td>5,54</td><td>4,86</td><td>5,03</td><td>6,18</td><td>6,53</td></tr></table>`,
parts:[
{l:'a',q:R`Berechne die absolute und die relative Änderung sowie die mittlere Änderungsrate der Preise in den Zeitintervallen \([1990;2001]\) und \([2001;2011]\).`,steps:[
R`\([1990;2001]\): absolut \(p(2001)-p(1990)=4{,}86-4{,}66=0{,}20\) €`,R`mittlere Änderungsrate \(\frac{0{,}20}{2001-1990}=\frac{0{,}20}{11}\approx0{,}018\) € pro Jahr; relativ \(\frac{0{,}20}{4{,}66}\approx0{,}043=4{,}3\,\%\)`,
R`\([2001;2011]\): absolut \(6{,}53-4{,}86=1{,}67\) €`,R`mittlere Änderungsrate \(\frac{1{,}67}{10}=0{,}167\) € pro Jahr; relativ \(\frac{1{,}67}{4{,}86}\approx0{,}344=34{,}4\,\%\)`],
chk:[{lab:'abs. [1990;2001] in €',v:0.2},{lab:'rel. [1990;2001] in %',v:4.29,tol:0.1},{lab:'mittl. [2001;2011] €/Jahr',v:0.167,tol:0.002},{lab:'rel. [2001;2011] in %',v:34.36,tol:0.1}]},
{l:'b',q:'Vergleiche die relativen Änderungen mit jenen aus dem Einführungsbeispiel, wo nur der Preis für Mischbrot herangezogen wurde.',steps:['Mischbrot allein: +43 % (1990–2001) und +38 % (2001–2011).','Ganzer Einkauf: nur +4,3 % (1990–2001), aber +34,4 % (2001–2011).','Beim Mischbrot stieg der Preis vor 2001 stärker als danach. Beim ganzen Einkauf ist es umgekehrt: Bis 2001 stieg er kaum, danach deutlich.']},
{l:'c',q:'Begründe mithilfe des Diagramms, warum sich die Ergebnisse so deutlich vom Einführungsbeispiel unterscheiden.',fig:{x:[1985,2015,5],y:[0,3,0.5],xl:'Jahr',yl:'Preis in €',lines:[[[1990,1.42],[2001,2.03],[2011,2.80]],[[1990,2.49],[2001,1.63],[2011,2.38]],[[1990,0.75],[2001,1.20],[2011,1.35]]],pts:[[1990,1.42,'Mischbrot'],[1990,2.49,'Vollkornbrot'],[1990,0.75,'Semmeln'],[2001,1.63],[2011,2.38],[2001,2.03],[2011,2.80],[2001,1.20],[2011,1.35]]},steps:[R`Diagrammwerte (1990 / 2001 / 2011): Mischbrot 1,42 / 2,03 / 2,80 €; Vollkornbrot 2,49 / 1,63 / 2,38 €; Semmeln 0,75 / 1,20 / 1,35 €.`,'Das Vollkornbrot wurde von 1990 bis 2001 deutlich <b>billiger</b> (−0,86 €). Das gleicht die Preissteigerungen von Mischbrot und Semmeln fast aus, deshalb stieg der Gesamtpreis bis 2001 kaum.','Von 2001 bis 2011 wurde alles teurer, auch das Vollkornbrot. Deshalb ist die Steigerung danach groß.']}]});

add({id:'K3-1.03',num:'1.03',p:9,sec:'aen3',t:'Gefühlte Inflation und Bestätigungsfehler',q:R`<p>Die Gründe dafür, dass die Teuerung nach dem Euro von der Bevölkerung oft höher eingeschätzt wird, als sie tatsächlich ist, sind vielfältig. Recherchiere und erkläre die Begriffe <i>gefühlte Inflation</i> und <i>Bestätigungsfehler (confirmation bias)</i>.</p>`,
parts:[{l:'',q:'',steps:['<b>Gefühlte Inflation:</b> So stark, wie die Menschen die Teuerung empfinden. Preiserhöhungen bei Dingen, die man oft kauft (Lebensmittel, Benzin), fallen stark auf. Billiger gewordene Dinge, die man selten kauft (z. B. Elektrogeräte), bemerkt man kaum. Deshalb ist die gefühlte Inflation oft höher als die gemessene.','<b>Bestätigungsfehler:</b> Menschen achten vor allem auf Informationen, die ihre Meinung bestätigen („Der Euro ist ein Teuro“), und übersehen Gegenbeispiele. Jede Preiserhöhung bestärkt die Meinung, jede Preissenkung wird ignoriert.']}]});

add({id:'K3-1.04',num:'1.04',p:9,sec:'aen3',t:'Absolute Änderung aus Prozent',q:R`<p>Berechne jeweils die absolute Änderung.</p>`,
parts:[
{l:'a',q:'Ein Kapital von € 450 wächst um 5 %.',steps:[R`\(450\cdot0{,}05=22{,}50\): Das Kapital wächst um € 22,50 (auf € 472,50).`],chk:[{lab:'in €',v:22.5}]},
{l:'b',q:'Ein Kleid kostet € 79,90. Es wird um 20 % verbilligt.',steps:[R`\(79{,}90\cdot0{,}2=15{,}98\): Die absolute Änderung ist \(-15{,}98\) € (neuer Preis € 63,92).`],chk:[{lab:'in €',v:-15.98}]},
{l:'c',q:'Viktoria wiegt 50 kg. Sie nimmt um 8 % zu.',steps:[R`\(50\cdot0{,}08=4\): Viktoria nimmt 4 kg zu (auf 54 kg).`],chk:[{lab:'in kg',v:4}]}]});

add({id:'K3-1.05',num:'1.05',p:9,sec:'aen3',t:'Relative Änderung berechnen',q:R`<p>Berechne jeweils die relative Änderung.</p>`,
parts:[
{l:'a',q:'Die Bevölkerung einer Stadt wächst von 255 000 auf 258 000.',steps:[R`\(\frac{258\,000-255\,000}{255\,000}=\frac{3\,000}{255\,000}\approx0{,}0118=1{,}18\,\%\)`],chk:[{lab:'in %',v:1.18,tol:0.01}]},
{l:'b',q:'Florian wiegt 60 kg und nimmt 3 kg ab.',steps:[R`\(\frac{57-60}{60}=\frac{-3}{60}=-0{,}05=-5\,\%\)`],chk:[{lab:'in %',v:-5}]},
{l:'c',q:'Der Luftdruck sinkt von 1 021,6 hPa auf 1 018,3 hPa.',steps:[R`\(\frac{1\,018{,}3-1\,021{,}6}{1\,021{,}6}=\frac{-3{,}3}{1\,021{,}6}\approx-0{,}0032=-0{,}32\,\%\)`],chk:[{lab:'in %',v:-0.323,tol:0.005}]}]});

add({id:'K3-1.06',num:'1.06',p:9,sec:'aen3',t:'Milch oder Sportwagen?',q:R`<p>Die Preise für eine Packung Milch und einen Sportwagen werden erhöht. Argumentiere, ob für den Vergleich dieser Preiserhöhungen die absolute oder die relative Änderung besser geeignet ist.</p>`,
parts:[{l:'',q:'',steps:['Die <b>relative Änderung</b> ist besser geeignet.','Die Ausgangspreise sind völlig verschieden. Wird die Milch um € 0,20 teurer, ist das absolut wenig, aber relativ viel (z. B. 15 %). Wird der Sportwagen um € 2 000 teurer, ist das absolut viel, relativ aber vielleicht nur 1 %.','Die relative Änderung setzt die Erhöhung ins Verhältnis zum Ausgangspreis und macht sie dadurch vergleichbar.']}]});

add({id:'K3-1.07',num:'1.07',p:9,sec:'aen3',t:'Änderungsrate linearer Funktionen',q:R`<p>Erkläre die Bedeutung der mittleren Änderungsrate in einem beliebigen Intervall bei linearen Funktionen.</p>`,
parts:[{l:'',q:'',steps:[R`Für \(f(x)=k\cdot x+d\) gilt: \(\frac{f(b)-f(a)}{b-a}=\frac{(kb+d)-(ka+d)}{b-a}=\frac{k(b-a)}{b-a}=k\)`,R`Die mittlere Änderungsrate ist in <b>jedem</b> Intervall gleich der Steigung \(k\). Sie gibt an, um wie viel sich der Funktionswert ändert, wenn \(x\) um 1 zunimmt.`]}]});

const r109=[
 ['a','f(x)=100-x','[0;10]','100','90','-10','-1','-0{,}1=-10\\,\\%'],['a','f(x)=100-x','[10;15]','90','85','-5','-1','-0{,}056=-5{,}6\\,\\%'],
 ['b','f(t)=3t+5','[4;6]','17','23','6','3','0{,}353=35{,}3\\,\\%'],['b','f(t)=3t+5','[4;10]','17','35','18','3','1{,}059=105{,}9\\,\\%'],
 ['c','f(x)=x^2+1','[1;2]','2','5','3','3','1{,}5=150\\,\\%'],['c','f(x)=x^2+1','[1;1{,}1]','2','2{,}21','0{,}21','2{,}1','0{,}105=10{,}5\\,\\%'],
 ['d','f(t)=0{,}1t^3','[2;5]','0{,}8','12{,}5','11{,}7','3{,}9','14{,}625=1\\,462{,}5\\,\\%'],['d','f(t)=0{,}1t^3','[5;6]','12{,}5','21{,}6','9{,}1','9{,}1','0{,}728=72{,}8\\,\\%']];
add({id:'K3-1.09',num:'1.09',p:9,sec:'aen3',t:'Alle drei Änderungsmaße',q:R`<p>Berechne die absolute Änderung, die relative Änderung und die mittlere Änderungsrate der Funktion \(f\) in den angegebenen Intervallen.</p>`,
parts:['a','b','c','d'].map(l=>{const rows=r109.filter(r=>r[0]===l),iv=rows.map(r=>r[2].replace(/[\[\]]/g,''));return{l,q:'\\('+rows[0][1]+'\\); \\('+rows[0][2]+'\\) und \\('+rows[1][2]+'\\)',
 steps:rows.map(r=>'\\('+r[2]+'\\): Werte \\('+r[3]+'\\) und \\('+r[4]+'\\) · absolut \\('+r[5]+'\\) · mittlere Änderungsrate \\('+r[6]+'\\) · relativ \\('+r[7]+'\\)'),
 chk:rows.map((r,i)=>({lab:'Änderungsrate '+(i?'2. Intervall':'1. Intervall'),v:+r[6].replace('{,}','.')}))}})});

add({id:'K3-1.10',num:'1.10',p:9,sec:'aen3',t:'Herr Koch macht Diät',q:R`<p>\(t\) Wochen nach Beginn einer Diät wiegt Herr Koch \(m(t)\) Kilogramm. Es gilt: \(\frac{m(5)-m(0)}{5}=-0{,}2\). Kreuze die zutreffende Aussage an.</p>
<ol class="plain"><li>Herrn Kochs Körpermasse hat sich innerhalb der ersten 5 Wochen um 20 % verringert.</li><li>Herr Koch hat innerhalb der ersten 5 Wochen durchschnittlich 0,2 kg pro Woche abgenommen.</li><li>Herr Koch hat in der 5. Woche 0,2 kg abgenommen.</li><li>Herr Koch hat innerhalb der ersten 5 Wochen 0,2 kg abgenommen.</li><li>Herr Koch hat innerhalb der ersten 5 Wochen 2 kg abgenommen.</li></ol>`,
parts:[{l:'',q:'',mc:{opts:['1','2','3','4','5'],sol:['2']},steps:[R`Der Ausdruck ist eine <b>mittlere Änderungsrate</b> im Intervall \([0;5]\), Einheit kg pro Woche.`,'Richtig ist Aussage 2.',R`Insgesamt hat er \(5\cdot0{,}2=1\) kg abgenommen, deshalb sind 4 und 5 falsch. Prozent (1) wäre die relative Änderung, „in der 5. Woche“ (3) wäre das Intervall \([4;5]\).`]}]});

/* ---------- Änderungsmaße S. 8–9 ---------- */
add({id:'1.02',p:9,sec:'aen',bonus:1,t:'Weltbevölkerung im Diagramm',q:R`<p>Fortsetzung von 1.01 (Tabelle oben bei den Musterbeispielen).</p>`,
parts:[
{l:'a',q:'Stelle die Daten aus der Tabelle in einem Liniendiagramm dar.',fig:{x:[1900,2020,20],y:[0,8,1],xl:'Jahr',yl:'N in Mrd.',lines:[[[1900,1.65],[1950,2.53],[1980,4.44],[2000,6.13],[2015,7.35]]],pts:[[1900,1.65],[1950,2.53],[1980,4.44],[2000,6.13],[2015,7.35]]},steps:['Punkte eintragen und mit geraden Strecken verbinden (siehe Diagramm).']},
{l:'b',q:'Erkläre, wie man am Diagramm erkennt, wann die Weltbevölkerung im Mittel am schnellsten wuchs.',steps:['Dort, wo die Verbindungsstrecke am <b>steilsten</b> ist. Die Steigung der Strecke ist die mittlere Änderungsrate.','Am steilsten ist die Strecke von 1980 bis 2000.']},
{l:'c',q:'Überprüfe die Behauptung „Die Weltbevölkerung wächst im Mittel immer schneller.“',steps:[R`1900–1950: \(\frac{0{,}88}{50}=0{,}0176\); 1950–1980: \(0{,}0637\); 1980–2000: \(0{,}0845\); 2000–2015: \(\frac{1{,}22}{15}\approx0{,}0813\) Mrd. pro Jahr`,'Von 2000 bis 2015 ist die mittlere Änderungsrate kleiner als von 1980 bis 2000. Die Behauptung stimmt daher <b>nicht</b>.']}]});

add({id:'1.03',p:9,sec:'aen',t:'Mittlere Änderungsrate berechnen',q:R`<p>Berechne die mittlere Änderungsrate der Funktion \(f\) im angegebenen Intervall.</p>`,
parts:[
{l:'a',q:R`\(f(x)=x^2\), \([1;4]\)`,steps:[R`\(f(1)=1\), \(f(4)=16\)`,R`\(\frac{f(4)-f(1)}{4-1}=\frac{16-1}{3}=5\)`],chk:[{lab:'mittlere Änderungsrate',v:5}]},
{l:'b',q:R`\(f(x)=3x-2\), \([0;5]\)`,steps:[R`\(f(0)=-2\), \(f(5)=13\)`,R`\(\frac{13-(-2)}{5-0}=\frac{15}{5}=3\) — bei einer linearen Funktion immer die Steigung \(k\).`],chk:[{lab:'mittlere Änderungsrate',v:3}]},
{l:'c',q:R`\(f(x)=-x^2+x+1\), \([3;9]\)`,steps:[R`\(f(3)=-9+3+1=-5\), \(f(9)=-81+9+1=-71\)`,R`\(\frac{-71-(-5)}{9-3}=\frac{-66}{6}=-11\)`],chk:[{lab:'mittlere Änderungsrate',v:-11}]},
{l:'d',q:R`\(f(x)=\frac1x\), \([-3;-1]\)`,steps:[R`\(f(-3)=-\frac13\), \(f(-1)=-1\)`,R`\(\frac{-1-(-\frac13)}{-1-(-3)}=\frac{-\frac23}{2}=-\frac13\approx-0{,}333\)`],chk:[{lab:'mittlere Änderungsrate',v:-1/3}]},
{l:'e',q:R`\(f(x)=\frac16x^3-x^2+\frac52x+4\), \([0;3]\)`,steps:[R`\(f(0)=4\), \(f(3)=\frac{27}{6}-9+7{,}5+4=7\)`,R`\(\frac{7-4}{3-0}=1\)`],chk:[{lab:'mittlere Änderungsrate',v:1}]}]});

add({id:'1.04',p:9,sec:'aen',bonus:1,t:'Formel für den Differenzenquotienten',q:R`<p>Gib eine Formel für den Differenzenquotienten der Funktion im angegebenen Intervall an. Vereinfache so weit wie möglich.</p>`,
parts:[
{l:'a',q:R`\(A(r)=\pi\cdot r^2\), \([r;r+h]\)`,steps:[R`\(\frac{A(r+h)-A(r)}{h}=\frac{\pi(r+h)^2-\pi r^2}{h}=\frac{\pi(r^2+2rh+h^2-r^2)}{h}\)`,R`\(=\frac{\pi(2rh+h^2)}{h}=\pi\cdot(2r+h)\)`]},
{l:'b',q:R`\(p(x)=-0{,}04x^2-0{,}2x+40\), \([x;x+1]\)`,steps:[R`Intervalllänge 1, also nur \(p(x+1)-p(x)\) berechnen:`,R`\(-0{,}04(x^2+2x+1)-0{,}2(x+1)+40-(-0{,}04x^2-0{,}2x+40)\)`,R`\(=-0{,}08x-0{,}04-0{,}2=-0{,}08x-0{,}24\)`]},
{l:'c',q:R`\(N(t)=N_0\cdot a^t\), \([0;t_1]\)`,steps:[R`\(\frac{N(t_1)-N(0)}{t_1-0}=\frac{N_0a^{t_1}-N_0}{t_1}=\frac{N_0\cdot(a^{t_1}-1)}{t_1}\)`]}]});

add({id:'1.05',p:9,sec:'aen',bonus:1,t:'Tankinhalt und Kilometerstand',q:R`<p>Am Armaturenbrett eines Autos kann man den Füllstand \(f\) des Tanks (in Litern) und den Kilometerstand \(k\) (in km) ablesen.</p>`,
parts:[
{l:'a',q:'Was ist die unabhängige, was die abhängige Variable?',steps:['Unabhängig: der Kilometerstand \\(k\\). Abhängig: der Füllstand \\(f\\) (er hängt davon ab, wie weit man fährt).']},
{l:'b',q:R`Was bedeuten \(\Delta f\), \(\Delta k\) und \(\frac{\Delta f}{\Delta k}\), und welche Einheiten haben sie?`,steps:[R`\(\Delta f\): Änderung des Tankinhalts in Litern (beim Fahren negativ).`,R`\(\Delta k\): gefahrene Strecke in km.`,R`\(\frac{\Delta f}{\Delta k}\): mittlere Änderung des Tankinhalts pro gefahrenem Kilometer in L/km, also der (negative) Durchschnittsverbrauch pro km.`]}]});

add({id:'1.06',p:9,sec:'aen',t:'Im Mittel steigend, trotzdem fallend',q:R`<p>Wenn eine Funktion \(f\) in einem Intervall \([x_1;x_2]\) im Mittel steigt (Differenzenquotient \(>0\)), kann sie innerhalb dieses Intervalls trotzdem teilweise fallend sein.</p>`,
fig:{x:[0,8,1],y:[0,5,1],xl:'x',yl:'f(x)',c:[{f:'g106',dom:[0.5,8]}],note:'Graph nachgezeichnet'},
parts:[
{l:'a',q:'Begründe diese Aussage anhand des Graphen für ein geeignetes Intervall.',steps:[R`Wähle z. B. das Intervall \([1;5]\): \(f(1)\approx1{,}9\), \(f(5)\approx3{,}6\).`,R`Differenzenquotient: \(\frac{3{,}6-1{,}9}{5-1}\approx0{,}43>0\), also steigt \(f\) im Mittel.`,R`Trotzdem fällt der Graph zwischen \(x\approx2{,}6\) und \(x\approx3{,}4\). Der Differenzenquotient vergleicht nur Anfang und Ende, nicht den Verlauf dazwischen.`]},
{l:'b',q:R`Skizziere den Graphen einer Funktion, die im Intervall \([1;5]\) im Mittel fällt, aber nicht überall streng monoton fallend ist.`,fig:{x:[0,6,1],y:[0,5,1],xl:'x',yl:'f(x)',c:[{f:'s106b',dom:[1,5]}],sec:[{f:'s106b',a:1,b:5}]},steps:[R`Ende tiefer als Anfang (\(f(5)<f(1)\)), aber dazwischen ein kurzes Stück bergauf (hier von 2 bis 3).`]},
{l:'c',q:R`Skizziere den Graphen einer Funktion, die in \([3;8]\) nicht konstant ist, deren Differenzenquotient in diesem Intervall aber 0 ist.`,fig:{x:[2,9,1],y:[0,5,1],xl:'x',yl:'f(x)',c:[{f:'s106c',dom:[3,8]}],sec:[{f:'s106c',a:3,b:8}]},steps:[R`Differenzenquotient 0 heißt \(f(8)=f(3)\): gleiche Höhe am Anfang und Ende, dazwischen beliebig rauf und runter. Die Sekante ist waagrecht.`]}]});

add({id:'1.07',p:9,sec:'aen',tech:1,t:'Sekante zeichnen und Steigung ablesen',q:R`<p>Zeichne den Graphen der Funktion \(f\) im Intervall \([0;10]\). Zeichne die Sekante durch die Punkte \((2|f(2))\) und \((7|f(7))\) ein. Lies die Steigung der Sekante ab und überprüfe das Ergebnis durch Berechnung.</p>`,
parts:[
{l:'a',q:R`\(f(x)=-\frac{x^4}{100}+\frac{x^2}{10}\)`,fig:{x:[0,10,1],y:[-100,10,10],xl:'x',yl:'f(x)',c:[{f:'f107a',dom:[0,10]}],sec:[{f:'f107a',a:2,b:7}]},steps:[R`\(f(2)=-0{,}16+0{,}4=0{,}24\)`,R`\(f(7)=-24{,}01+4{,}9=-19{,}11\)`,R`\(k=\frac{-19{,}11-0{,}24}{7-2}=\frac{-19{,}35}{5}=-3{,}87\)`],chk:[{lab:'Sekantensteigung',v:-3.87}]},
{l:'b',q:R`\(f(x)=10-x-\sin\left(\frac{x^2}{10}\right)\) (x im Bogenmaß)`,fig:{x:[0,10,1],y:[-2,11,1],xl:'x',yl:'f(x)',c:[{f:'f107b',dom:[0,10]}],sec:[{f:'f107b',a:2,b:7}]},steps:[R`Taschenrechner auf <b>RAD</b> (Bogenmaß) stellen!`,R`\(f(2)=8-\sin(0{,}4)\approx7{,}611\)`,R`\(f(7)=3-\sin(4{,}9)\approx3+0{,}982=3{,}982\)`,R`\(k=\frac{3{,}982-7{,}611}{5}\approx-0{,}726\)`],chk:[{lab:'Sekantensteigung',v:-0.7256,tol:0.005}]}]});

add({id:'1.08',p:9,sec:'aen',t:'Höhenprofil einer Bergstraße',q:R`<p>Messwerte für das Höhenprofil einer Bergstraße (\(x\) … horizontale Entfernung vom Ausgangspunkt in km, \(h(x)\) … Höhenunterschied zum Ausgangspunkt in km):</p>
<table class="mt nums"><tr><th>x in km</th><td>0</td><td>0,2</td><td>0,4</td><td>0,6</td><td>0,8</td><td>1</td></tr><tr><th>h(x) in km</th><td>0</td><td>0,04</td><td>0,09</td><td>0,15</td><td>0,2</td><td>0,23</td></tr></table>`,
parts:[
{l:'a',q:'Berechne die mittleren Steigungen der einzelnen Abschnitte.',steps:[R`Jeder Abschnitt ist 0,2 km lang: Höhendifferenz durch 0,2.`,R`\([0;0{,}2]\): \(\frac{0{,}04}{0{,}2}=0{,}2=20\,\%\)`,R`\([0{,}2;0{,}4]\): \(\frac{0{,}05}{0{,}2}=0{,}25=25\,\%\)`,R`\([0{,}4;0{,}6]\): \(\frac{0{,}06}{0{,}2}=0{,}3=30\,\%\)`,R`\([0{,}6;0{,}8]\): \(\frac{0{,}05}{0{,}2}=25\,\%\); \([0{,}8;1]\): \(\frac{0{,}03}{0{,}2}=15\,\%\)`]},
{l:'b',q:'Kann man anhand dieser mittleren Steigungen erkennen, ob ein Geländewagen, der eine Steigung von bis zu 30 % schafft, die Straße befahren kann?',steps:['Nein, nicht sicher. Die mittleren Steigungen sind zwar höchstens 30 %, aber innerhalb eines Abschnitts kann die Straße stellenweise steiler sein. Dafür bräuchte man die momentanen (lokalen) Steigungen.']}]});

add({id:'1.09',p:9,sec:'aen',bonus:1,t:'ICE Hannover – Würzburg',q:R`<table class="mt nums"><tr><th></th><th>Kilometer</th><th>Uhrzeit</th></tr><tr><td>Hannover Hbf.</td><td>0,0</td><td>09:26</td></tr><tr><td>Göttingen</td><td>99,4</td><td>10:03</td></tr><tr><td>Kassel-Wilhelmshöhe</td><td>144,2</td><td>10:25</td></tr><tr><td>Fulda</td><td>234,1</td><td>10:57</td></tr><tr><td>Würzburg Hbf.</td><td>327,4</td><td>11:28</td></tr></table>`,
parts:[
{l:'a',q:R`Was bedeutet \(\frac{\Delta s}{\Delta t}\), wenn \(\Delta s\) ein Weg und \(\Delta t\) die dafür benötigte Zeit ist?`,steps:['Die mittlere Geschwindigkeit auf diesem Weg.']},
{l:'b',q:'Berechne die mittlere Geschwindigkeit auf den einzelnen Abschnitten (km/h, ganze Zahl).',steps:[R`Minuten in Stunden umrechnen (durch 60).`,R`Hannover–Göttingen: \(\frac{99{,}4}{37/60}\approx161\) km/h`,R`Göttingen–Kassel: \(\frac{44{,}8}{22/60}\approx122\) km/h`,R`Kassel–Fulda: \(\frac{89{,}9}{32/60}\approx169\) km/h`,R`Fulda–Würzburg: \(\frac{93{,}3}{31/60}\approx181\) km/h`]},
{l:'c',q:'Berechne die mittlere Geschwindigkeit auf der Gesamtstrecke.',steps:[R`Fahrzeit 09:26 bis 11:28 = 122 min`,R`\(\frac{327{,}4}{122/60}\approx161\) km/h`],chk:[{lab:'km/h',v:161,tol:0.6}]}]});

/* ---------- Momentane Änderungsrate S. 11–15 ---------- */
add({id:'1.12',p:11,sec:'mom',tech:1,t:'Differentialquotient vermuten',q:R`<p>Gib eine Vermutung für den gesuchten Differentialquotienten ab, indem du einige Differenzenquotienten in geeigneten, sehr kleinen Intervallen berechnest. Überprüfe mit Technologie.</p>`,
parts:[
{l:'a',q:R`\(f(x)=\frac12x^3\), \(f'(5)=?\)`,steps:[R`Intervalle \([5;5+h]\): \(h=0{,}1\to38{,}26\); \(h=0{,}01\to37{,}58\); \(h=0{,}001\to37{,}51\)`,R`Vermutung: \(f'(5)=37{,}5\). Kontrolle: \(f'(x)=1{,}5x^2\Rightarrow f'(5)=37{,}5\)`],chk:[{lab:"f′(5) =",v:37.5}]},
{l:'b',q:R`\(g(x)=\frac1x\), \(g'(-2)=?\)`,steps:[R`\(h=0{,}1\to-0{,}2632\); \(h=0{,}01\to-0{,}2513\); \(h=0{,}001\to-0{,}2501\)`,R`Vermutung: \(g'(-2)=-0{,}25\). Kontrolle: \(g'(x)=-\frac1{x^2}=-\frac14\)`],chk:[{lab:"g′(−2) =",v:-0.25}]},
{l:'c',q:R`\(h(x)=-x^2+8x\), \(h'(4)=?\)`,steps:[R`\(h=0{,}1\to-0{,}1\); \(0{,}01\to-0{,}01\); \(0{,}001\to-0{,}001\)`,R`Vermutung: \(h'(4)=0\) (Scheitel der Parabel). Kontrolle: \(h'(x)=-2x+8\Rightarrow h'(4)=0\)`],chk:[{lab:"h′(4) =",v:0}]},
{l:'d',q:R`\(N(t)=2\cdot e^{0{,}1t}\), \(N'(0)=?\)`,steps:[R`\(h=0{,}1\to0{,}2010\); \(0{,}01\to0{,}2001\); \(0{,}001\to0{,}20001\)`,R`Vermutung: \(N'(0)=0{,}2\)`],chk:[{lab:"N′(0) =",v:0.2}]},
{l:'e',q:R`\(A(r)=\pi\cdot r^2\), \(A'(10)=?\)`,steps:[R`\(h=0{,}1\to63{,}15\); \(0{,}01\to62{,}86\); \(0{,}001\to62{,}835\)`,R`Vermutung: \(A'(10)=20\pi\approx62{,}83\). Kontrolle: \(A'(r)=2\pi r\)`],chk:[{lab:"A′(10) =",v:62.83,tol:0.05}]}]});

add({id:'1.14',p:11,sec:'mom',t:'Turmspringer',q:R`<p>Ein Turmspringer hat \(t\) Sekunden nach dem Absprung den Weg \(s(t)=5\cdot t^2\) Meter zurückgelegt (freier Fall).</p>`,
parts:[
{l:'a',q:'Berechne für einen Sprung aus 7,5 m Höhe die mittlere Geschwindigkeit vom Absprung bis zum Eintauchen ins Wasser.',steps:[R`Zeit bis zum Eintauchen: \(5t^2=7{,}5\Rightarrow t^2=1{,}5\Rightarrow t\approx1{,}225\) s`,R`\(\bar v=\frac{s(1{,}225)-s(0)}{1{,}225-0}=\frac{7{,}5}{1{,}225}\approx6{,}12\) m/s`],chk:[{lab:'in m/s',v:6.124,tol:0.03}]},
{l:'b',q:'Überprüfe: „Ein Turmspringer taucht bei einem Sprung aus 10 Metern Höhe mit etwa 50 km/h ins Wasser.“',steps:[R`\(5t^2=10\Rightarrow t=\sqrt2\approx1{,}414\) s`,R`Momentangeschwindigkeit: \(s'(t)=10t\Rightarrow s'(1{,}414)\approx14{,}14\) m/s`,R`\(14{,}14\cdot3{,}6\approx50{,}9\) km/h. Die Behauptung stimmt.`],chk:[{lab:'km/h',v:50.9,tol:0.3}]}]});

add({id:'1.15',p:11,sec:'mom',t:'Aufprall mit 40 km/h',q:R`<p>Kollisionen können mit einem freien Fall verglichen werden: \(s(t)=5\cdot t^2\) und \(s'(t)=10\cdot t\) (\(t\) in s, \(s\) in m, \(s'\) in m/s). Ein Auto prallt mit 40 km/h gegen eine Mauer. Aus welcher Höhe muss ein Gegenstand fallen, damit er mit 40 km/h auf dem Boden auftrifft?</p>`,
parts:[{l:'',q:'',steps:[R`\(40\ \text{km/h}=\frac{40}{3{,}6}\approx11{,}11\) m/s`,R`\(s'(t)=11{,}11\Rightarrow10t=11{,}11\Rightarrow t\approx1{,}111\) s`,R`\(s(1{,}111)=5\cdot1{,}111^2\approx6{,}17\) m`,'Ein Aufprall mit 40 km/h entspricht einem Fall aus etwa 6,2 m Höhe (ca. 2. Stock).'],chk:[{lab:'Höhe in m',v:6.17,tol:0.05}]}]});

add({id:'1.16',p:13,sec:'mom',t:'Graphen Eigenschaften zuordnen',q:R`<p>Ordne jedem Graphen alle passenden Eigenschaften zu.</p>
<table class="mt"><tr><td>A</td><td>\(f'(3)<f'(2)\)</td></tr><tr><td>B</td><td>Der Differenzenquotient von \(f\) im Intervall \([0;1]\) ist gleich 1.</td></tr><tr><td>C</td><td>\(f'(x)>0\) für alle \(x\in[2;4]\)</td></tr><tr><td>D</td><td>\(f'(4)<0\)</td></tr><tr><td>E</td><td>Die lokale Änderungsrate von \(f\) an der Stelle 2 ist positiv.</td></tr><tr><td>F</td><td>Die mittlere Änderungsrate im Intervall \([1;5]\) ist positiv.</td></tr><tr><td>G</td><td>\(f'(x)\neq0\) für alle \(x\) im dargestellten Bereich.</td></tr><tr><td>H</td><td>Es gibt mehr als eine Stelle \(x\), an der gilt: \(f'(x)=0\).</td></tr></table>`,
figs:[{cap:'Graph 1',x:[0,7.5,1],y:[0,5,1],xl:'x',yl:'f(x)',c:[{f:'g1',dom:[0,7]}]},{cap:'Graph 2',x:[0,7.5,1],y:[0,5,1],xl:'x',yl:'f(x)',c:[{f:'g2',dom:[0,7.5]}]},{cap:'Graph 3',x:[0,7.5,1],y:[0,6,1],xl:'x',yl:'f(x)',c:[{f:'g3',dom:[0,7.5]}]}],
parts:[{l:'',q:'Kreuze für jeden Graphen die passenden Buchstaben an.',match:{rows:['Graph 1','Graph 2','Graph 3'],cols:['A','B','C','D','E','F','G','H'],sol:[['A','D','E'],['A','D','E','F','H'],['B','C','E','F','G']]},steps:[
R`<b>Graph 1</b> (Hochpunkt bei 3): A ✓ weil \(f'(3)=0<f'(2)\). D ✓ fällt bei 4. E ✓ steigt bei 2. F ✗ weil \(f(5)\approx1{,}2<f(1)=2\). B ✗ (\(f(1)-f(0)=0{,}8\)). G, H ✗ (genau eine waagrechte Tangente).`,
R`<b>Graph 2</b> (Tief bei 0,8, Hoch bei 3,5): A ✓ (bei 3 schon flacher als bei 2). D ✓. E ✓. F ✓ (\(f(5)\approx3{,}9>f(1)\approx1{,}6\)). H ✓ zwei waagrechte Tangenten. B ✗ (fällt von 4,3 auf 1). C ✗ fällt ab 3,5.`,
R`<b>Graph 3</b> (immer steigend): B ✓ (\(\frac{1-0}{1}=1\)). C ✓. E ✓. F ✓. G ✓ nirgends waagrecht. A ✗: bei 3 ist der Graph steiler als bei 2.`]}]});

add({id:'1.19',p:13,sec:'mom',t:'Differenzen- gleich Differentialquotient',q:R`<p>Für eine der drei Funktionen gilt: „Der Differenzenquotient in einem beliebigen Intervall ist gleich dem Differentialquotienten an einer beliebigen Stelle.“ Begründe, für welche Funktion dies zutrifft.</p>`,
fig:{x:[0,8,1],y:[0,4,1],xl:'x',yl:'',c:[{f:'l119f',n:'f'},{f:'l119g',n:'g',dom:[0.25,8]},{f:'l119h',n:'h',dom:[1.3,5.7]}]},
parts:[{l:'',q:'',steps:[R`Die Aussage gilt für die <b>lineare Funktion \(f\)</b>.`,R`Der Graph ist eine Gerade: Jede Sekante und jede Tangente fällt mit der Geraden zusammen. Deshalb sind alle Differenzenquotienten und alle Differentialquotienten gleich der Steigung \(k\).`,R`Bei \(g\) und \(h\) ändert sich die Steigung ständig, daher stimmt die Aussage dort nicht.`]}]});

add({id:'1.20',p:15,sec:'mom',t:'Weg-Zeit-Diagramm Straßenbahn',q:R`<p>Im Weg-Zeit-Diagramm ist die Fahrt einer Straßenbahn zwischen zwei Stationen dargestellt (\(t\) in s, \(s(t)\) in m).</p>`,
fig:{x:[0,70,10],y:[0,450,50],xl:'t in s',yl:'s(t) in m',c:[{f:'s120',dom:[0,70]}],note:'Graph nachgezeichnet, deine Ablesewerte im Buch können leicht abweichen'},
parts:[
{l:'a',q:R`Lies die mittlere Geschwindigkeit im Zeitintervall \([0\,\text{s};15\,\text{s}]\) ab.`,fig:{x:[0,70,10],y:[0,450,50],xl:'t in s',yl:'s(t) in m',c:[{f:'s120',dom:[0,70]}],sec:[{f:'s120',a:0,b:15}]},steps:[R`Ablesen: \(s(0)=0\), \(s(15)\approx56\) m`,R`\(\bar v=\frac{56-0}{15-0}\approx3{,}7\) m/s (Steigung der Sekante)`],chk:[{lab:'in m/s',v:3.75,tol:0.4}]},
{l:'b',q:R`Lies die Momentangeschwindigkeit zum Zeitpunkt \(t=40\) s ab.`,fig:{x:[0,70,10],y:[0,450,50],xl:'t in s',yl:'s(t) in m',c:[{f:'s120',dom:[0,70]}],tan:[{f:'s120',x0:40}]},steps:['Tangente bei \\(t=40\\) einzeichnen und ihre Steigung mit einem Steigungsdreieck bestimmen.',R`z. B. von \((30|200)\) nach \((50|400)\): \(k=\frac{200}{20}=10\)`,R`\(s'(40)\approx10\) m/s`],chk:[{lab:'in m/s',v:10,tol:1}]}]});

add({id:'1.21',p:15,sec:'mom',t:'Masse eines Fötus',q:R`<p>Im Diagramm ist die Masse \(m(t)\) eines menschlichen Fötus (in Gramm) in Abhängigkeit vom Alter \(t\) (in Wochen ab Beginn der Schwangerschaft) dargestellt.</p>`,
fig:{x:[8,42,4],y:[0,4000,500],xl:'t in Wochen',yl:'m(t) in g',c:[{f:'m121',dom:[8,41]}],note:'Graph nachgezeichnet'},
parts:[
{l:'a',q:R`Welche Einheit und welche Bedeutung hat \(m'(t)\)?`,steps:[R`Einheit: Gramm pro Woche (g/Woche).`,R`\(m'(t)\) ist die momentane Änderungsrate der Masse: um wie viel Gramm pro Woche der Fötus zum Zeitpunkt \(t\) gerade zunimmt.`]},
{l:'b',q:R`Überprüfe nachweislich, ob die Aussage \(m'(28)\approx138\) stimmen kann.`,fig:{x:[8,42,4],y:[0,4000,500],xl:'t in Wochen',yl:'m(t) in g',c:[{f:'m121',dom:[8,41]}],tan:[{f:'m121',x0:28}]},steps:['Tangente bei \\(t=28\\) einzeichnen.',R`Steigungsdreieck ablesen, z. B. \(\frac{\Delta m}{\Delta t}\approx\frac{1400-1000}{31-28}\approx\frac{400}{3}\approx135\)–\(140\) g/Woche.`,'Die Aussage kann stimmen (Ablesegenauigkeit beachten).']},
{l:'c',q:R`Begründe, welche der beiden Zahlen größer ist: \(m'(40)\) oder \(m'(41)\).`,steps:[R`Der Graph wird ab ca. 38 Wochen wieder flacher (Wendepunkt, danach negativ gekrümmt).`,R`Die Tangente bei 40 ist steiler als bei 41, also \(m'(40)>m'(41)\).`]},
{l:'d',q:R`Interpretiere \(\frac{2600-1000}{8}=200\) im Sachzusammenhang.`,steps:[R`Von der 28. bis zur 36. Woche nimmt die Masse des Fötus <b>im Mittel</b> um 200 Gramm pro Woche zu.`]},
{l:'e',q:'Lies ab, wann der Fötus am schnellsten an Masse zunimmt. Begründe.',steps:[R`Am schnellsten ist die Zunahme dort, wo der Graph am steilsten ist: am Wendepunkt.`,R`Im Graphen ungefähr bei \(t\approx37\)–\(38\) Wochen.`]}]});

add({id:'1.26',p:15,sec:'mom',t:'Kopfläuse im Kindergarten',q:R`<p>In einem Kindergarten werden einige Kinder von Kopfläusen befallen. \(N(t)\) ist die Anzahl der betroffenen Kinder \(t\) Tage nach dem ersten Auftreten der Läuse.</p>`,
parts:[
{l:'a',q:R`Gib an, welche Einheit \(N'(t)\) hat.`,steps:['Kinder pro Tag.']},
{l:'b',q:R`Interpretiere \(N(2)=18\), \(N'(2)=9\) und \(\frac{N(5)-N(3)}{2}=20\).`,steps:[R`\(N(2)=18\): 2 Tage nach dem ersten Auftreten sind 18 Kinder betroffen.`,R`\(N'(2)=9\): 2 Tage nach dem ersten Auftreten nimmt die Anzahl der betroffenen Kinder <b>momentan</b> um 9 Kinder pro Tag zu.`,R`\(\frac{N(5)-N(3)}{2}=20\): Vom 3. bis zum 5. Tag nimmt die Anzahl der betroffenen Kinder <b>im Mittel</b> um 20 Kinder pro Tag zu.`]}]});

/* ---------- Vermischte Aufgaben S. 16–19 ---------- */
add({id:'1.29',p:16,sec:'mix',t:'Wertverlust eines Neuwagens',q:R`<p>Frau Konrad kauft einen Neuwagen um € 27.000. Nach 3 Jahren ist das Auto noch € 18.000 wert, nach weiteren 2 Jahren beträgt der Wert € 15.800.</p>`,
parts:[
{l:'a',q:R`Berechne die absolute Veränderung und die mittlere jährliche Veränderung für \([0;3]\) und \([3;5]\).`,steps:[R`\([0;3]\): absolut \(18\,000-27\,000=-9\,000\) €; mittlere Änderung \(\frac{-9\,000}{3}=-3\,000\) € pro Jahr`,R`\([3;5]\): absolut \(15\,800-18\,000=-2\,200\) €; mittlere Änderung \(\frac{-2\,200}{2}=-1\,100\) € pro Jahr`,'Der Wertverlust ist in den ersten 3 Jahren pro Jahr fast dreimal so groß.'],chk:[{lab:'mittl. Änderung [0;3]',v:-3000},{lab:'mittl. Änderung [3;5]',v:-1100}]},
{l:'b',q:R`\(W(t)\) sei der Wert des Autos \(t\) Jahre nach dem Kauf. Erstelle eine Formel für die mittlere jährliche Wertänderung in \([t_1;t_2]\).`,steps:[R`\[\frac{W(t_2)-W(t_1)}{t_2-t_1}\]`]},
{l:'c',q:'Berechne die relative Veränderung in den 5 Jahren ab dem Kauf in Prozent.',steps:[R`\(\frac{15\,800-27\,000}{27\,000}=\frac{-11\,200}{27\,000}\approx-0{,}415\)`,'Der Wert ist um ca. 41,5 % gesunken.'],chk:[{lab:'in %',v:-41.48,tol:0.1}]}]});

add({id:'1.30',p:16,sec:'mix',t:'Umsätze eines Hotels',q:R`<table class="mt nums"><tr><th>Jahr</th><td>2012</td><td>2016</td><td>2018</td></tr><tr><th>Umsatz (Mio. €)</th><td>15,3</td><td>17,9</td><td>20,5</td></tr></table><p>Lucca meint, dass der Umsatz in den Zeiträumen 2012 bis 2016 und 2016 bis 2018 im Mittel gleich schnell gestiegen ist. Überprüfe seine Behauptung.</p>`,
parts:[{l:'',q:'',steps:[R`2012–2016: \(\frac{17{,}9-15{,}3}{4}=0{,}65\) Mio. € pro Jahr`,R`2016–2018: \(\frac{20{,}5-17{,}9}{2}=1{,}3\) Mio. € pro Jahr`,'Die absolute Änderung ist zwar beide Male 2,6 Mio. €, aber der zweite Zeitraum ist nur halb so lang. Der Umsatz stieg von 2016 bis 2018 im Mittel doppelt so schnell. Lucca hat nicht recht.']}]});

add({id:'1.32',p:17,sec:'mix',t:'Segway-Probefahrt',only:'b) c)',q:R`<p>Die Grafik zeigt den Weg in m einer Segway-Fahrerin in Abhängigkeit von der Zeit in Sekunden.</p>`,
fig:{x:[0,70,10],y:[0,100,10],xl:'Zeit in s',yl:'Weg in m',c:[{f:'seg',dom:[0,70]}],note:'Graph nachgezeichnet'},
parts:[
{l:'b',q:'Ermittle die mittlere Geschwindigkeit i. in den ersten 20 Sekunden, ii. in den ersten 45 Sekunden, iii. im Zeitintervall [30; 45].',steps:[R`Ablesen: \(s(20)\approx17\), \(s(30)\approx45\), \(s(45)\approx80\) m`,R`i. \(\frac{17-0}{20}\approx0{,}85\) m/s`,R`ii. \(\frac{80-0}{45}\approx1{,}78\) m/s`,R`iii. \(\frac{80-45}{45-30}=\frac{35}{15}\approx2{,}33\) m/s`],chk:[{lab:'i. m/s',v:0.85,tol:0.1},{lab:'ii. m/s',v:1.78,tol:0.1},{lab:'iii. m/s',v:2.33,tol:0.2}]},
{l:'c',q:'Veranschauliche grafisch die mittlere Geschwindigkeit im Zeitintervall [25; 50].',fig:{x:[0,70,10],y:[0,100,10],xl:'Zeit in s',yl:'Weg in m',c:[{f:'seg',dom:[0,70]}],sec:[{f:'seg',a:25,b:50,tri:1}]},steps:[R`Sekante durch \((25|s(25))\) und \((50|s(50))\) zeichnen. Ihre Steigung ist die mittlere Geschwindigkeit.`,R`Steigungsdreieck: \(\frac{85-28}{25}\approx2{,}3\) m/s`]}]});

add({id:'1.33',p:17,sec:'mix',tech:1,t:'Drohne',q:R`<p>Die Höhe einer Drohne: \(h(t)=-0{,}00097t^4+0{,}06t^3-1{,}203t^2+7{,}96t+10\) (\(t\) … Zeit seit Beginn der Messung in s, \(h(t)\) … Höhe über dem Boden in m).</p>`,
parts:[
{l:'a',q:'Stelle die Funktion h in einem sinnvollen Intervall grafisch dar.',fig:{x:[0,32,2],y:[0,30,5],xl:'t in s',yl:'h(t) in m',c:[{f:'h133',dom:[0,30.06]}]},steps:[R`Sinnvoll ist \(h(t)\ge0\). Nullstelle mit Technologie: \(t\approx30{,}06\) s, also z. B. \([0;30]\).`]},
{l:'b',q:'Lies ab, wann die Drohne ihre größte Flughöhe erreicht hat und wie groß diese ist.',steps:[R`Hochpunkt bei \(t\approx4{,}9\) s, Höhe \(\approx26{,}6\) m. (Der zweite Hochpunkt bei \(t\approx24{,}5\) s ist nur 15,8 m hoch.)`],chk:[{lab:'Zeit in s',v:4.94,tol:0.3},{lab:'Höhe in m',v:26.62,tol:0.3}]},
{l:'c',q:'Berechne die mittlere Änderungsrate der Höhe im Zeitintervall [6; 16] in km/h. Interpretiere das Vorzeichen.',steps:[R`\(h(6)\approx26{,}155\), \(h(16)\approx11{,}582\)`,R`\(\frac{11{,}582-26{,}155}{16-6}\approx-1{,}457\) m/s`,R`\(-1{,}457\cdot3{,}6\approx-5{,}25\) km/h`,'Negatives Vorzeichen: Die Drohne verliert in diesem Zeitraum im Mittel an Höhe (sie sinkt im Mittel mit ca. 5,25 km/h).'],chk:[{lab:'km/h',v:-5.246,tol:0.05}]}]});

add({id:'1.35',p:18,sec:'mix',t:'Mountainbike-Talfahrt',q:R`<p>Die Grafik zeigt die Höhenmessung \(h(t)\) (in m) von Marians Smartwatch bei einer Talfahrt (\(t\) in min).</p>`,
fig:{x:[0,5.5,1],y:[600,1100,50],xl:'t in min',yl:'h(t) in m',c:[{f:'h135',dom:[0,5]}],note:'Graph nachgezeichnet'},
parts:[
{l:'a',q:'Lies ab, aus welcher Höhe Marian abfährt.',steps:[R`\(h(0)\approx1\,060\) m`],chk:[{lab:'in m',v:1060,tol:10}]},
{l:'b',q:'Ermittle die mittlere Änderungsrate der Höhe im Intervall [1; 4]. Interpretiere.',fig:{x:[0,5.5,1],y:[600,1100,50],xl:'t in min',yl:'h(t) in m',c:[{f:'h135',dom:[0,5]}],sec:[{f:'h135',a:1,b:4}]},steps:[R`\(h(1)\approx1\,022\), \(h(4)\approx682\)`,R`\(\frac{682-1\,022}{4-1}\approx-113\) m/min`,'Zwischen der 1. und 4. Minute verliert Marian im Mittel ca. 113 Höhenmeter pro Minute.'],chk:[{lab:'m/min',v:-113.4,tol:6}]},
{l:'c',q:R`Kreuze die zutreffenden Aussagen an und stelle die falschen richtig.<br>1) Der Differentialquotient von h im Intervall [1; 4] beschreibt die mittlere Änderungsrate der Höhe. 2) Der Differentialquotient an der Stelle t = 2 beschreibt die momentane Änderungsrate der Höhe nach 2 Minuten. 3) \(h'(2)<h'(5)\) 4) \(h'(2)>0\)`,mc:{opts:['1','2','3','4'],sol:['2','3']},steps:['1) falsch: Es muss <b>Differenzenquotient</b> heißen.','2) richtig.',R`3) richtig: Bei 2 fällt der Graph steil (stark negativ), bei 5 kaum noch.`,R`4) falsch: Der Graph fällt, also \(h'(2)<0\).`]}]});

add({id:'1.39',p:19,sec:'mix',t:'Kostenzuwachs pro Mengeneinheit',q:R`<p>Bei Produktion von \(x\) ME entstehen Gesamtkosten von \(K(x)\) GE. Stelle eine Formel für den mittleren Kostenzuwachs pro ME bei Erhöhung der Produktionsmenge von \(x_1\) ME auf \(x_2\) ME auf.</p>`,
parts:[{l:'',q:'',steps:[R`\[\frac{K(x_2)-K(x_1)}{x_2-x_1}\quad\text{in GE/ME}\]`]}]});

add({id:'1.40',p:19,sec:'mix',t:'Richtig oder falsch?',q:R`<p>Kreuze an, ob die Aussage zutrifft.</p><p>a) Die mittlere Änderungsrate von \(f\) im Intervall \([1;2{,}5]\) ist positiv.<br>b) Die lokale Änderungsrate an der Stelle 1 ist gleich 0.<br>c) Der Differenzenquotient von \(f\) im Intervall \([-1;1]\) ist gleich 2.<br>d) Der Differentialquotient ist im dargestellten Bereich genau zweimal gleich 0.</p>`,
fig:{x:[-1.5,3,0.5],y:[-2,3.5,1],xl:'x',yl:'f(x)',c:[{f:'f140',dom:[-1.4,3]}],note:'Graph nachgezeichnet'},
parts:[{l:'',q:'',mc:{opts:['a','b','c','d'],sol:['a','d']},steps:[R`a) richtig: \(f(2{,}5)\approx0{,}8>f(1)\approx0{,}3\)`,R`b) falsch: bei \(x=1\) fällt der Graph, die Tangente ist nicht waagrecht.`,R`c) falsch: \(\frac{f(1)-f(-1)}{2}\approx\frac{0{,}3-0}{2}\approx0{,}15\)`,'d) richtig: ein Hochpunkt und ein Tiefpunkt, also zwei waagrechte Tangenten.']}]});

add({id:'1.41',p:19,sec:'mix',t:'Drei Funktionen mit Änderungsrate 1',q:R`<p>Skizziere die Graphen von 3 verschiedenen Funktionen, deren mittlere Änderungsrate im Intervall \([2;3]\) genau 1 beträgt.</p>`,
parts:[{l:'',q:'',fig:{x:[0,5,1],y:[-1,5,1],xl:'x',yl:'',c:[{f:'l141a',n:'f'},{f:'l141b',n:'g',dom:[0.5,4]},{f:'l141c',n:'h',dom:[0.6,3.4]}],pts:[[2,1],[3,2]]},steps:[R`Bedingung: \(f(3)-f(2)=1\). Alle Graphen müssen bei \(x=3\) um genau 1 höher sein als bei \(x=2\).`,R`Beispiele: \(f(x)=x-1\), \(g(x)=x^2-4x+5\), \(h(x)=(x-2)^3+1\) — alle gehen durch \((2|1)\) und \((3|2)\).`]}]});

add({id:'1.42',p:19,sec:'mix',t:'Gleichungen in Worten',q:R`<p>Beschreibe in Worten, was die Gleichung über die Funktion \(f\) aussagt.</p>`,
parts:[
{l:'a',q:R`\(\frac{f(10)-f(5)}{5}=2\)`,steps:[R`Die mittlere Änderungsrate von \(f\) im Intervall \([5;10]\) ist 2.`]},
{l:'b',q:R`\(\frac{f(8)-f(6)}{2}=0\)`,steps:[R`Die mittlere Änderungsrate in \([6;8]\) ist 0, d. h. \(f(8)=f(6)\).`]},
{l:'c',q:R`\(f'(2)<0\)`,steps:[R`Die Steigung (momentane Änderungsrate) an der Stelle 2 ist negativ: \(f\) fällt dort.`]},
{l:'d',q:R`\(f'(1)=\frac14\)`,steps:[R`Die Tangente an der Stelle 1 hat die Steigung \(\frac14\).`]}]});

add({id:'1.43',p:19,sec:'mix',t:'Rennwagen interpretieren',q:R`<p>Ein Rennwagen beschleunigt aus dem Stand. Nach \(t\) Sekunden hat er \(s(t)\) Meter zurückgelegt und seine Geschwindigkeit beträgt \(v(t)\) m/s. Interpretiere:</p>`,
parts:[
{l:'a',q:R`\(s(4)-s(2)\)`,steps:['Weg in Metern, den der Rennwagen zwischen der 2. und der 4. Sekunde zurücklegt.']},
{l:'b',q:R`\(\frac{s(5)-s(3)}{2}\)`,steps:['Mittlere Geschwindigkeit in m/s zwischen der 3. und der 5. Sekunde.']},
{l:'c',q:R`\(s(7)\)`,steps:['Zurückgelegter Weg in Metern nach 7 Sekunden.']},
{l:'d',q:R`\(\lim\limits_{\Delta t\to0}\frac{s(5+\Delta t)-s(5)}{\Delta t}\)`,steps:[R`Das ist \(s'(5)=v(5)\): die Momentangeschwindigkeit in m/s nach 5 Sekunden.`]},
{l:'e',q:R`\(s'(4)=30\)`,steps:['Nach 4 Sekunden fährt der Rennwagen mit 30 m/s (= 108 km/h).']},
{l:'f',q:R`\(v'(3)=7{,}5\)`,steps:[R`Nach 3 Sekunden beträgt die Beschleunigung 7,5 m/s².`]}]});

add({id:'1.44',p:19,sec:'mix',t:'Änderungsmaße zuordnen',q:R`<p>Ordne zu, welches Änderungsmaß angegeben wird und welche Formel passt.</p>
<ol class="plain"><li>Die CO₂-Emissionen sind innerhalb von 5 Jahren um 12 % gesunken.</li><li>Zum Zeitpunkt des höchsten Wasserstandes betrug der Wasserdurchfluss 6 500 m³/s.</li><li>Das Monatsgehalt stieg in einem Zeitraum von 3 Jahren um € 140.</li><li>Die Temperatur sank von 16:00 bis 20:00 im Mittel pro Stunde um 2 °C.</li></ol>
<p>A mittlere Änderungsrate · B absolute Änderung · C momentane Änderungsrate · D relative Änderung<br>1: \(\lim_{z\to x}\frac{f(z)-f(x)}{z-x}\) · 2: \(\frac{f(z)-f(x)}{z-x}\) · 3: \(f(z)-f(x)\) · 4: \(\frac{f(z)-f(x)}{f(x)}\)</p>`,
parts:[{l:'',q:'',steps:['CO₂ um 12 % gesunken: <b>D, 4</b> (Prozent = relativ)','Durchfluss zum Zeitpunkt: <b>C, 1</b> (Volumenstrom ist die momentane Änderung des Volumens)','Gehalt um € 140 gestiegen: <b>B, 3</b>','Temperatur im Mittel pro Stunde: <b>A, 2</b>']}]});

/* ---------- Ableiten S. 29–31 ---------- */
const d15=[['a','5','0','0'],['b','3x','3','3'],['c','2x-1','2','2'],['d','4-7x','-7','-7'],['e','x^2','2x','8'],['f','x^5','5x^4','1280'],['g','0{,}1x^3','0{,}3x^2','4{,}8'],['h','\\frac x3','\\frac13','\\frac13'],['i','\\frac{x^2}4+6','\\frac x2','2'],['j','-x^3+1','-3x^2','-48'],['k','\\frac58(x^5+12)','\\frac{25}8x^4','800'],['l','\\frac{4x^3}3','4x^2','64']];
const x15={a:'0',b:'3',c:'2',d:'-7',e:'2x',f:'5x^4',g:'0.3x^2',h:'1/3',i:'x/2',j:'-3x^2',k:'25/8*x^4',l:'4x^2'};
const v15={a:0,b:3,c:2,d:-7,e:8,f:1280,g:4.8,h:1/3,i:2,j:-48,k:800,l:64};
add({id:'2.15',p:29,sec:'abl',t:"f′(x) und f′(4) berechnen",q:R`<p>Berechne \(f'(x)\) und \(f'(4)\).</p>`,
parts:d15.map(r=>({l:r[0],q:'\\(f(x)='+r[1]+'\\)',steps:['\\(f\'(x)='+r[2]+'\\)','\\(f\'(4)='+r[3]+'\\)'],chk:[{lab:"f′(x)",expr:x15[r[0]]},{lab:"f′(4)",v:v15[r[0]]}]}))});

const d17=[
['a','x^3+x^2+x+6','3x^2+2x+1'],['b','x^3+3x-5','3x^2+3'],['c','x^3+\\frac14x-\\frac34','3x^2+\\frac14'],['d','x^5-x^4+2x+11','5x^4-4x^3+2'],
['e','-3x^2+9x+1{,}7','-6x+9'],['f','0{,}2x^3-1{,}4x^2+45{,}2x+6{,}5','0{,}6x^2-2{,}8x+45{,}2'],['g','-2{,}5x^3+3{,}5x^2+0{,}75x+0{,}075','-7{,}5x^2+7x+0{,}75'],
['h','-0{,}0625x^4+0{,}5x^3-x^2-x+4','-0{,}25x^3+1{,}5x^2-2x-1'],['i','\\frac16x^3+\\frac12x^2-3x+\\frac12','\\frac12x^2+x-3'],['j','5x^2-3x+120','10x-3'],
['k','\\frac{x^4}{36}-\\frac{x^3}{14}-5','\\frac{x^3}9-\\frac{3x^2}{14}'],['l','-\\frac1{10000}x^3+\\frac x{10}','-\\frac3{10000}x^2+\\frac1{10}'],['m','x^{10}-\\frac12x^9+2x','10x^9-4{,}5x^8+2'],
['n','4-6x+x^2','-6+2x'],['o','100+90x-20x^2+1{,}5x^3','90-40x+4{,}5x^2'],['p','0{,}45x^2-3{,}2x+5{,}6','0{,}9x-3{,}2'],['q','0{,}75(x^4+1{,}5x^2-3)','3x^3+2{,}25x'],
['r','-\\frac1{81}(x^4-9x^3+81x^2-562)','-\\frac4{81}x^3+\\frac13x^2-2x'],['s','3\\cdot10^{-7}x^3-4\\cdot10^{-4}x^2+0{,}2x-0{,}3','9\\cdot10^{-7}x^2-8\\cdot10^{-4}x+0{,}2'],['t','\\frac{2x^4+x^3-5x-3}3','\\frac{8x^3+3x^2-5}3']];
const e17={a:'3x^2+2x+1',b:'3x^2+3',c:'3x^2+1/4',d:'5x^4-4x^3+2',e:'-6x+9',f:'0.6x^2-2.8x+45.2',g:'-7.5x^2+7x+0.75',h:'-0.25x^3+1.5x^2-2x-1',i:'0.5x^2+x-3',j:'10x-3',k:'x^3/9-3x^2/14',l:'-3/10000*x^2+1/10',m:'10x^9-4.5x^8+2',n:'-6+2x',o:'90-40x+4.5x^2',p:'0.9x-3.2',q:'3x^3+2.25x',r:'-4/81*x^3+1/3*x^2-2x',s:'9e-7*x^2-8e-4*x+0.2',t:'(8x^3+3x^2-5)/3'};
const h17={c:'\\(\\frac14x\\) wird zu \\(\\frac14\\), \\(-\\frac34\\) fällt weg.',k:'\\(\\frac{x^4}{36}=\\frac1{36}x^4\\Rightarrow\\frac4{36}x^3=\\frac19x^3\\); \\(\\frac{x^3}{14}\\Rightarrow\\frac3{14}x^2\\)',q:'Faktor 0,75 bleibt: \\(0{,}75\\cdot(4x^3+3x)\\)',r:'Faktor \\(-\\frac1{81}\\) bleibt: \\(-\\frac1{81}(4x^3-27x^2+162x)\\), dann ausmultiplizieren.',s:'\\(3\\cdot10^{-7}\\cdot3=9\\cdot10^{-7}\\); \\(4\\cdot10^{-4}\\cdot2=8\\cdot10^{-4}\\)',t:'Bruchstrich = mal \\(\\frac13\\): Zähler ableiten, durch 3 lassen.'};
add({id:'2.17',p:29,sec:'abl',t:"f′(x) berechnen (20 Funktionen)",q:R`<p>Berechne \(f'(x)\). Tipp: Gib deine Lösung ins Feld ein (z. B. <code>3x^2+2x+1</code>), die Seite prüft sie.</p>`,
parts:d17.map(r=>({l:r[0],q:'\\(f(x)='+r[1]+'\\)',steps:(h17[r[0]]?[h17[r[0]]]:[]).concat(['\\(f\'(x)='+r[2]+'\\)']),chk:[{lab:"f′(x)",expr:e17[r[0]]}]}))});

add({id:'2.27',p:31,sec:'abl',only:'a)',t:'Bremsweg einer U-Bahn',q:R`<p>Der Bremsweg einer U-Bahn: \(s(t)=-0{,}25t^2+15t\) (\(t\) … Zeit in s ab Bremsbeginn, \(s(t)\) … Weg in m).</p>`,
parts:[
{l:'a',q:R`Gib die Geschwindigkeit-Zeit-Funktion \(v\) in der Form \(v(t)=k\cdot t+d\) an.`,steps:[R`\(v(t)=s'(t)=-0{,}25\cdot2t+15=-0{,}5t+15\)`],chk:[{lab:'v(t)',expr:'-0.5t+15',var:'t'}]},
{l:'b',q:R`(Zusatz) Interpretiere \(k\) und \(d\).`,steps:[R`\(d=15\): Geschwindigkeit bei Bremsbeginn 15 m/s. \(k=-0{,}5\): Die U-Bahn wird pro Sekunde um 0,5 m/s langsamer (Bremsverzögerung 0,5 m/s²).`]}]});

add({id:'2.28',p:31,sec:'abl',t:'Autofahrt zwischen zwei Ampeln',q:R`<p>Eine Autofahrt zwischen zwei Ampeln dauert 40 Sekunden: \(s(t)=-\frac1{64}t^3+\frac{15}{16}t^2\) (\(t\) in s, \(s(t)\) in m).</p>`,
parts:[
{l:'a',q:'Berechne, wie weit die Ampeln voneinander entfernt sind.',steps:[R`\(s(40)=-\frac{64\,000}{64}+\frac{15}{16}\cdot1\,600=-1\,000+1\,500=500\) m`],chk:[{lab:'in m',v:500}]},
{l:'b',q:'Zeichne den Graphen im sinnvollen Definitionsbereich.',fig:{x:[0,40,5],y:[0,550,50],xl:'t in s',yl:'s(t) in m',c:[{f:'s228',dom:[0,40]}]},steps:[R`Sinnvoll: \(0\le t\le40\).`]},
{l:'c',q:'Stelle Formeln für Geschwindigkeit und Beschleunigung auf.',steps:[R`\(v(t)=s'(t)=-\frac3{64}t^2+\frac{15}8t\)`,R`\(a(t)=v'(t)=-\frac3{32}t+\frac{15}8\)`],chk:[{lab:'v(t)',expr:'-3/64*t^2+15/8*t',var:'t'},{lab:'a(t)',expr:'-3/32*t+15/8',var:'t'}]},
{l:'d',q:'Berechne Geschwindigkeit und Beschleunigung nach 10 Sekunden.',steps:[R`\(v(10)=-\frac{300}{64}+18{,}75\approx14{,}06\) m/s (≈ 50,6 km/h)`,R`\(a(10)=-\frac{30}{32}+\frac{15}8=0{,}9375\) m/s²`],chk:[{lab:'v(10) m/s',v:14.0625},{lab:'a(10) m/s²',v:0.9375}]}]});

add({id:'2.29',p:31,sec:'abl',only:'a) b) c)',t:'Personenaufzug',q:R`<p>Eine Fahrt des Personenaufzugs im Seniorenwohnheim: \(s(t)=\frac1{12}t^3-\frac12t^2+\frac83\) mit \(0\le t\le4\) (\(t\) in s, \(s(t)\) Höhe in m).</p>`,
fig:{x:[0,4.5,0.5],y:[0,3,0.5],xl:'t in s',yl:'s(t) in m',c:[{f:'s229',dom:[0,4]}]},
parts:[
{l:'a',q:'Zeige, dass der Aufzug nach 4 Sekunden stillsteht.',steps:[R`\(s'(t)=\frac14t^2-t\)`,R`\(s'(4)=\frac{16}4-4=0\) — Geschwindigkeit 0, der Aufzug steht.`]},
{l:'b',q:R`Interpretiere den Parameter \(\frac83\).`,steps:[R`\(s(0)=\frac83\approx2{,}67\): Zu Beginn befindet sich der Aufzug in einer Höhe von ca. 2,67 m (er fährt dann nach unten bis auf 0 m).`]},
{l:'c',q:R`Gib die Einheit von \(s'(t)\) an.`,steps:['m/s']}]});

/* ---------- Kurvenuntersuchung S. 33–37 ---------- */
add({id:'2.31',p:33,sec:'kurv',t:"Vorzeichen von f, f′, f″",q:R`<p>Schreibe in die Tabelle jeweils das Vorzeichen (+, − oder 0) von \(f\), \(f'\) bzw. \(f''\) an der angegebenen Stelle.</p>`,
fig:{x:[-3,4,1],y:[-2,4,1],xl:'x',yl:'f(x)',c:[{f:'f231',dom:[-3,3.9]}],note:'Graph nachgezeichnet'},
parts:[{l:'',q:'',signs:{xs:[-2,-1,0,1,2,3],sol:[['+','+','+'],['+','-','-'],['+','-','+'],['0','-','-'],['-','0','+'],['+','+','+']]},steps:['f: über (+), auf (0) oder unter (−) der x-Achse.',"f′: steigt (+), fällt (−), waagrecht (0).","f″: Linkskurve/lachender Mund (+), Rechtskurve/trauriger Mund (−).",'x = −1: knapp rechts vom Hochpunkt, also fallend und negativ gekrümmt. x = 0: in der kleinen Delle, positiv gekrümmt. x = 2: Tiefpunkt, also f′ = 0, f″ > 0.']}]});

add({id:'2.33',p:33,sec:'kurv',only:'a)',t:'Monotonie und Krümmung ablesen',q:R`<p>Lies ab, in welchen Intervallen \(f\) streng monoton steigend bzw. fallend ist, und in welchen Intervallen \(f\) positiv bzw. negativ gekrümmt ist.</p>`,
fig:{x:[-3,10,1],y:[-2,6,1],xl:'x',yl:'f(x)',c:[{f:'f233',dom:[-3,10]}],pts:[[0,2,'T'],[6,5,'H'],[3,3.5,'W']],note:'Graph nachgezeichnet'},
parts:[{l:'a',q:'',steps:[R`Streng monoton fallend: \([-3;0]\) und \([6;10]\)`,R`Streng monoton steigend: \([0;6]\)`,R`Positiv gekrümmt: \([-3;3]\), negativ gekrümmt: \([3;10]\) — Wendepunkt bei \(x=3\)`,R`(Zusatz b) Tangente im Wendepunkt hat die Steigung \(f'(3)=0{,}75\).)`]}]});

const k38=[
 {l:'a',f:'-0{,}06x^3+0{,}2x^2+x+3',d1:'-0{,}18x^2+0{,}4x+1',d2:'-0{,}36x+0{,}4',fn:'a238',x:[-4,9,1],y:[-2,8,1],
  st:[R`\(f'(x)=0\Rightarrow-0{,}18x^2+0{,}4x+1=0\Rightarrow x_1\approx-1{,}49;\ x_2\approx3{,}72\)`,R`\(f''(-1{,}49)\approx0{,}94>0\Rightarrow\) Minimum; \(f''(3{,}72)\approx-0{,}94<0\Rightarrow\) Maximum`,R`\(T(-1{,}49|2{,}15)\), \(H(3{,}72|6{,}40)\)`,R`\(f''(x)=0\Rightarrow x=\frac{0{,}4}{0{,}36}\approx1{,}11\Rightarrow W(1{,}11|4{,}28)\)`,R`Nullstelle (Technologie): \(N(6{,}84|0)\)`],
  pts:[[-1.4947,2.1525,'T'],[3.7169,6.399,'H'],[1.1111,4.2757,'W'],[6.8392,0,'N']],ck:[{lab:'x Tiefpunkt',v:-1.4947},{lab:'x Hochpunkt',v:3.7169},{lab:'x Wendepunkt',v:1.1111}]},
 {l:'b',f:'\\frac3{64}x^3-\\frac9{16}x^2+15',d1:'\\frac9{64}x^2-\\frac98x',d2:'\\frac9{32}x-\\frac98',fn:'b238',x:[-6,12,1],y:[-2,18,2],
  st:[R`\(f'(x)=0\Rightarrow x\cdot(\frac9{64}x-\frac98)=0\Rightarrow x_1=0;\ x_2=8\)`,R`\(f''(0)=-\frac98<0\Rightarrow\) Maximum; \(f''(8)=\frac98>0\Rightarrow\) Minimum`,R`\(H(0|15)\), \(T(8|3)\)`,R`\(f''(x)=0\Rightarrow x=4\Rightarrow W(4|9)\)`,R`Nullstelle: \(N(-4{,}42|0)\)`],
  pts:[[0,15,'H'],[8,3,'T'],[4,9,'W'],[-4.4152,0,'N']],ck:[{lab:'x Hochpunkt',v:0},{lab:'x Tiefpunkt',v:8},{lab:'x Wendepunkt',v:4}]},
 {l:'c',f:'3x^3-5x^2+3',d1:'9x^2-10x',d2:'18x-10',fn:'c238',x:[-1.5,2.5,0.5],y:[-2,6,1],
  st:[R`\(f'(x)=0\Rightarrow x(9x-10)=0\Rightarrow x_1=0;\ x_2=\frac{10}9\approx1{,}11\)`,R`\(f''(0)=-10<0\Rightarrow\) Maximum; \(f''(\frac{10}9)=10>0\Rightarrow\) Minimum`,R`\(H(0|3)\), \(T(1{,}11|0{,}94)\)`,R`\(f''(x)=0\Rightarrow x=\frac59\approx0{,}56\Rightarrow W(0{,}56|1{,}97)\)`,R`Nullstelle: \(N(-0{,}66|0)\)`],
  pts:[[0,3,'H'],[1.1111,0.9424,'T'],[0.5556,1.9712,'W'],[-0.6561,0,'N']],ck:[{lab:'x Hochpunkt',v:0},{lab:'x Tiefpunkt',v:1.1111},{lab:'x Wendepunkt',v:0.5556}]},
 {l:'d',f:'x^3+6x+10',d1:'3x^2+6',d2:'6x',fn:'d238',x:[-3,3,1],y:[-10,30,5],
  st:[R`\(f'(x)=0\Rightarrow3x^2+6=0\Rightarrow x^2=-2\): keine reelle Lösung, also <b>keine Extremstellen</b> (\(f\) ist überall steigend).`,R`\(f''(x)=0\Rightarrow6x=0\Rightarrow x=0\Rightarrow W(0|10)\)`,R`Nullstelle: \(N(-1{,}30|0)\)`],
  pts:[[0,10,'W'],[-1.3003,0,'N']],ck:[{lab:'x Wendepunkt',v:0},{lab:'Nullstelle',v:-1.3003}]},
 {l:'e',f:'-0{,}5x^3+6x^2-22{,}5x+35',d1:'-1{,}5x^2+12x-22{,}5',d2:'-3x+12',fn:'e238',x:[0,8,1],y:[-5,20,5],
  st:[R`\(f'(x)=0\Rightarrow-1{,}5(x^2-8x+15)=0\Rightarrow x_1=3;\ x_2=5\)`,R`\(f''(3)=3>0\Rightarrow\) Minimum; \(f''(5)=-3<0\Rightarrow\) Maximum`,R`\(T(3|8)\), \(H(5|10)\)`,R`\(f''(x)=0\Rightarrow x=4\Rightarrow W(4|9)\)`,R`Nullstelle: \(N(7|0)\)`],
  pts:[[3,8,'T'],[5,10,'H'],[4,9,'W'],[7,0,'N']],ck:[{lab:'x Tiefpunkt',v:3},{lab:'x Hochpunkt',v:5},{lab:'x Wendepunkt',v:4}]}];
add({id:'2.38',p:35,sec:'kurv',tech:1,t:'Kurvendiskussion (5 Funktionen)',q:R`<p>Zeichne den Graphen der Funktion \(f\). Markiere Nullstelle(n), lokale Extremstelle(n) und Extrempunkt(e), Wendestelle(n) und Wendepunkt(e) und überprüfe sie durch Berechnung.</p>`,
parts:k38.map(k=>({l:k.l,q:'\\(f(x)='+k.f+'\\)',fig:{x:k.x,y:k.y,xl:'x',yl:'f(x)',c:[{f:k.fn}],pts:k.pts},steps:['\\(f\'(x)='+k.d1+'\\), \\(f\'\'(x)='+k.d2+'\\)'].concat(k.st),chk:k.ck}))});

add({id:'2.48',p:37,sec:'kurv',t:'Hochwasser',q:R`<p>Der Wasserstand bei Hochwasser: \(h(t)=0{,}3t^4-4{,}5t^3+15t^2\) mit \(0\le t\le5\) (\(t\) … Zeit in Stunden, \(h(t)\) … Wasserstand in cm über dem Normalpegel).</p>`,
parts:[
{l:'a',q:'Zeichne den Graphen im gegebenen Definitionsbereich.',fig:{x:[0,5.5,0.5],y:[0,45,5],xl:'t in h',yl:'h(t) in cm',c:[{f:'h248',dom:[0,5]}],pts:[[3.048,37.82,'H'],[1.356,17.38,'W']],tan:[{f:'h248',x0:1.356}]},steps:['Wertetabelle oder Technologie, nur von 0 bis 5 zeichnen.']},
{l:'b',q:'Lies ab, nach wie vielen Stunden der Wasserstand am höchsten ist und wie hoch, und wann kein Hochwasser mehr vorhanden ist.',steps:[R`Hochpunkt bei \(t\approx3{,}05\) h, \(h\approx37{,}8\) cm über dem Normalpegel.`,R`Kein Hochwasser mehr: \(h(t)=0\Rightarrow t=5\) h (Kontrolle: \(h(5)=187{,}5-562{,}5+375=0\)).`,R`Rechnerisch: \(h'(t)=1{,}2t^3-13{,}5t^2+30t=t(1{,}2t^2-13{,}5t+30)=0\Rightarrow t\approx3{,}05\) (die zweite Lösung 8,2 liegt außerhalb).`],chk:[{lab:'Zeitpunkt in h',v:3.048,tol:0.1},{lab:'Höhe in cm',v:37.82,tol:0.5}]},
{l:'c',q:'Berechne, wann der Wasserstand am schnellsten ansteigt.',steps:['„am schnellsten ansteigt“ = größte Steigung = Wendestelle, also \\(h\'\'(t)=0\\).',R`\(h''(t)=3{,}6t^2-27t+30=0\Rightarrow t_1\approx1{,}36;\ t_2\approx6{,}14\) (außerhalb)`,R`Nach ca. 1,36 h (≈ 1 h 22 min) steigt der Wasserstand am schnellsten, nämlich mit \(h'(1{,}36)\approx18{,}8\) cm/h.`],chk:[{lab:'t in h',v:1.3564,tol:0.02}]},
{l:'d',q:R`Interpretiere \(\frac{h(3)-h(0)}{3}\).`,steps:[R`\(\frac{37{,}8-0}{3}=12{,}6\)`,'In den ersten 3 Stunden steigt der Wasserstand im Mittel um 12,6 cm pro Stunde.']}]});

add({id:'2.50',p:37,sec:'kurv',t:'Bungee-Jumper',q:R`<p>Während des 6 Sekunden dauernden Falls beträgt der nach \(t\) Sekunden zurückgelegte Weg \(s(t)=\frac4{81}(t^5-15t^4+60t^3)\) Meter.</p>`,
fig:{x:[0,6.5,1],y:[0,70,10],xl:'t in s',yl:'s(t) in m',c:[{f:'s250',dom:[0,6]}],pts:[[3,32,'W'],[6,64,'']]},
parts:[
{l:'a',q:'Berechne, wann der Bungee-Jumper die höchste Geschwindigkeit erreicht. Wie hoch ist diese?',steps:[R`\(v(t)=s'(t)=\frac4{81}(5t^4-60t^3+180t^2)\)`,R`Maximum von \(v\): \(v'(t)=s''(t)=\frac4{81}(20t^3-180t^2+360t)=\frac{80}{81}t(t-3)(t-6)=0\)`,R`\(t=3\) (bei 0 und 6 ist \(v=0\)). \(v(3)=\frac4{81}(405-1620+1620)=\frac4{81}\cdot405=20\) m/s`,'Nach 3 Sekunden ist er mit 20 m/s (= 72 km/h) am schnellsten.'],chk:[{lab:'Zeitpunkt in s',v:3},{lab:'in m/s',v:20}]},
{l:'b',q:'Zeige, dass nach 6 Sekunden Geschwindigkeit und Beschleunigung 0 sind.',steps:[R`\(v(6)=\frac4{81}(6480-12960+6480)=0\)`,R`\(a(6)=s''(6)=\frac{80}{81}\cdot6\cdot3\cdot0=0\)`]},
{l:'c',q:'Wie tief unterhalb der Absprungplattform liegt der tiefste Punkt?',steps:[R`\(s(6)=\frac4{81}(7776-19440+12960)=\frac4{81}\cdot1296=64\) m`],chk:[{lab:'in m',v:64}]}]});

/* ---------- Aufgabenpool ---------- */
add({id:'U-Bahn',pool:1,tech:1,sec:'pool',t:'U-Bahn (Aufgabenpool A_103)',q:R`<p class="note">Ehemalige Klausuraufgabe aus dem Aufgabenpool (aufgabenpool.at, Angewandte Mathematik, Teil A). Technologieeinsatz: erforderlich. Punkte laut Lösungsschlüssel: a) 1, b) 2, c) 2, d) 2.</p><p>Für die Strecke zwischen den Haltestellen Rathaus und Volkstheater benötigt ein Zug der U2 in Wien durchschnittlich 60 Sekunden. Der zurückgelegte Weg lässt sich annähernd beschreiben durch</p>\[s(t)=-\frac1{180}t^3+\frac12t^2\]<p>\(t\) … Zeit nach der Abfahrt in s, \(0\le t\le60\); \(s(t)\) … zurückgelegter Weg in m.</p>`,
fig:{x:[0,65,10],y:[0,650,100],xl:'t in s',yl:'s in m',c:[{f:'ubahn',dom:[0,60]}],pts:[[30,300,'W']]},
parts:[
{l:'a',q:'Berechne die Strecke in Meter, die der Zug zwischen den beiden Haltestellen zurücklegt.',steps:[R`\(s(60)=-\frac{216\,000}{180}+\frac{3\,600}2=-1\,200+1\,800=600\) m`],chk:[{lab:'in m',v:600}]},
{l:'b',q:R`Berechne die mittlere Geschwindigkeit in m/s für das Zeitintervall \([30;45]\).`,steps:[R`Mittlere Geschwindigkeit im Zeitintervall \([t_1;t_2]\): \(\bar v=\frac{\Delta s}{\Delta t}=\frac{s(t_2)-s(t_1)}{t_2-t_1}\)`,R`\(s(30)=300\), \(s(45)=506{,}25\)`,R`\(\bar v=\frac{506{,}25-300}{45-30}=13{,}75\). Die mittlere Geschwindigkeit beträgt 13,75 m/s.`],chk:[{lab:'in m/s',v:13.75}]},
{l:'c',q:R`Berechne die Momentangeschwindigkeit für \(t=45\) s.`,steps:[R`\(v(t)=s'(t)=-\frac1{60}t^2+t\)`,R`\(s'(45)=-33{,}75+45=11{,}25\) m/s`],chk:[{lab:'in m/s',v:11.25}]},
{l:'d',q:'Erkläre, wie man am Zeit-Weg-Diagramm die Momentangeschwindigkeit ablesen kann, und lies den Zeitpunkt ab, zu dem sie maximal ist.',steps:['Die Momentangeschwindigkeit ist die (momentane) Änderungsrate der Weg-Zeit-Funktion und entspricht geometrisch der Steigung des Graphen der Weg-Zeit-Funktion (Steigung der Tangente).',R`Der Graph hat die größte Steigung und damit die maximale Momentangeschwindigkeit im Wendepunkt bei ca. 30 Sekunden.`,R`(Kontrolle: \(s''(t)=-\frac t{30}+1=0\Rightarrow t=30\), \(v(30)=15\) m/s)`]}]});

window.TASKS=T;
window.SECTIONS=[
 {id:'muster',t:'Musterbeispiele',d:'Komplett vorgerechnet, zum Nachlesen'},
 {id:'aen3',t:'Änderungsmaße (Buch 3. Klasse)',d:'3. Klasse, S. 8–9'},
 {id:'aen',t:'Änderungsraten (Buch 4. Klasse)',d:'4. Klasse, S. 8–9'},
 {id:'mom',t:'Momentane Änderungsrate',d:'Buch S. 11–15'},
 {id:'mix',t:'Vermischtes & Sprache der Mathematik',d:'Buch S. 16–19'},
 {id:'abl',t:'Ableiten & Bewegung',d:'Buch S. 29–31'},
 {id:'kurv',t:'Kurvenuntersuchung',d:'Buch S. 33–37'},
 {id:'pool',t:'Aufgabenpool',d:'aufgabenpool.at'}];
})();
