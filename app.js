{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=String.raw;
const view=$('#view');
/* ---------- Hilfen ---------- */
const store={get(k,d){try{const v=localStorage.getItem('sa-diff-'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('sa-diff-'+k,JSON.stringify(v))}catch(e){}}};
const fmt=(v,d=4)=>{if(!isFinite(v))return '–';let s=(+v.toFixed(d)).toString();if(Math.abs(v)<1e-10)s='0';return s.replace('-','−').replace('.',',')};
const fixMath=h=>String(h).replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g,m=>m.replace(/(\d),(\d)/g,'$1{,}$2').replace(/</g,'&lt;').replace(/>/g,'&gt;'));
let mjQueue=[];
function fitMath(el){if(!el||!el.querySelectorAll)return;el.querySelectorAll('mjx-container:not([display])').forEach(c=>{c.classList.remove('wide');const p=c.parentElement&&(c.parentElement.closest('p,li,div,td,th,dd,summary,section,details')||c.parentElement);if(p&&p.clientWidth&&c.getBoundingClientRect().width>p.clientWidth-4)c.classList.add('wide')})}
function typeset(el){if(window.MathJax&&MathJax.typesetPromise){return MathJax.typesetPromise([el]).then(()=>fitMath(el)).catch(()=>{})}else{mjQueue.push(el);return new Promise(r=>document.addEventListener('mj-ready',()=>setTimeout(r,400),{once:true}))}}
let fitT;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(()=>fitMath(document.getElementById('view')),200)});
document.addEventListener('mj-ready',()=>{const q=mjQueue;mjQueue=[];q.forEach(typeset)});
const parseNum=s=>{s=String(s).trim().replace(/[−–—]/g,'-').replace(/^[^=≈]*[=≈]/,'').replace(/^\s*[≈~]/,'').replace(/€/g,'').replace(/\s*[a-zA-ZäöüÄÖÜ°%][a-zA-ZäöüÄÖÜ°%²³\/\s.]*$/,'').replace(/\s/g,'').replace(/,/g,'.');if(s==='')return NaN;try{const v=math.evaluate(s);return typeof v==='number'?v:NaN}catch(e){return NaN}};
const normExpr=s=>String(s).replace(/[−–—]/g,'-').replace(/^\s*[a-zA-Z]+\s*['′″]*\s*\(\s*[a-z]\s*\)\s*=/,'').replace(/^\s*y\s*=/,'').replace(/·|×/g,'*').replace(/÷/g,'/').replace(/,/g,'.').replace(/²/g,'^2').replace(/³/g,'^3').replace(/√/g,'sqrt').replace(/^\s*[a-zA-Z]+'\s*\(\s*[a-z]\s*\)\s*=/,'');
function sameExpr(user,ref){try{const u=math.compile(normExpr(user)),r=math.compile(ref);for(const v of [-2.3,-1.1,0.7,1.9,3.4]){const sc={x:v,t:v,r:v,e:Math.E,pi:Math.PI};const a=u.evaluate(sc),b=r.evaluate(sc);if(typeof a!=='number'||Math.abs(a-b)>1e-6*Math.max(1,Math.abs(b)))return false}return true}catch(e){return false}}
function nearHint(raw,c,tol){if(!String(raw).trim())return 'leer';if(c.expr){let okp=true;try{math.parse(normExpr(raw))}catch(e){okp=false}return okp?'':'keine gültige Formel erkannt (z. B. 3x^2-2)'}
 const v=parseNum(raw),r=c.v,lab=c.lab||'';if(!isFinite(v))return 'keine Zahl erkannt';
 if(r!==0&&Math.abs(v+r)<=tol)return 'Vorzeichen prüfen (nimmt es zu oder ab?)';
 if(/%/.test(lab)&&Math.abs(v*100-r)<=Math.max(tol,Math.abs(r)*0.01))return 'in Prozent angeben (Dezimalzahl mal 100)';
 if(/%/.test(lab)&&r!==0&&Math.abs(v*100+r)<=Math.max(tol,Math.abs(r)*0.01))return 'Vorzeichen prüfen und in Prozent angeben (mal 100)';
 if(!/%/.test(lab)&&Math.abs(v/100-r)<=Math.max(tol,Math.abs(r)*0.01)&&Math.abs(r)<5)return 'als Dezimalzahl angeben, nicht in %';
 if(Math.abs(v-r)<=Math.max(0.06,Math.abs(r)*0.03))return 'fast, aber genauer runden (2 Nachkommastellen)';
 return ''}
const FN=window.FN;
const getF=f=>typeof f==='function'?f:FN[f];
const dnum=(f,x)=>{const h=1e-5*Math.max(1,Math.abs(x));return(f(x+h)-f(x-h))/(2*h)};
/* ---------- Graphen (SVG in echter Pixelgröße) ---------- */
function niceStep(range,px,min){const raw=range*min/px,p=10**Math.floor(Math.log10(raw)),m=raw/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p}
function drawFig(box,spec){
 const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
 const [x0,x1,xs]=spec.x,[y0,y1,ys]=spec.y,narrow=W<420;
 const L=narrow?38:48,Rp=14,T=16,B=30,sx=(W-L-Rp)/(x1-x0),sy=(H-T-B)/(y1-y0);
 const X=x=>L+(x-x0)*sx,Y=y=>T+(y1-y)*sy;
 let o=`<defs><clipPath id="cp${box.dataset.k}"><rect x="${L}" y="${T}" width="${W-L-Rp}" height="${H-T-B}"/></clipPath></defs>`;
 const xstep=Math.max(xs,niceStep(x1-x0,W-L-Rp,narrow?44:40)),ystep=Math.max(ys,niceStep(y1-y0,H-T-B,24));
 const gx=[],gy=[];for(let v=Math.ceil(x0/xs-1e-9)*xs;v<=x1+1e-9;v+=xs)gx.push(+v.toFixed(6));for(let v=Math.ceil(y0/ys-1e-9)*ys;v<=y1+1e-9;v+=ys)gy.push(+v.toFixed(6));
 o+=gx.map(v=>`<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H-B}" style="stroke:var(--grid)"/>`).join('')+gy.map(v=>`<line x1="${L}" x2="${W-Rp}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--grid)"/>`).join('');
 const ax=y0<=0&&y1>=0?Y(0):H-B,ay=x0<=0&&x1>=0?X(0):L;
 o+=`<line x1="${L}" x2="${W-Rp}" y1="${ax}" y2="${ax}" style="stroke:var(--soft)"/><line x1="${ay}" x2="${ay}" y1="${T}" y2="${H-B}" style="stroke:var(--soft)"/>`;
 const lab=(v,st)=>fmt(v,st<1?2:0);
 const kx=Math.max(1,Math.round(xstep/xs)),ky=Math.max(1,Math.round(ystep/ys));
 o+=gx.filter((v,i)=>Math.round((v-gx[0])/xs)%kx===0).map(v=>`<text x="${X(v)}" y="${Math.min(H-B,ax)+15}" text-anchor="middle" class="tl">${lab(v,xs)}</text>`).join('');
 o+=gy.filter(v=>Math.round(v/ys)%ky===0&&Math.abs(v)>1e-9).map(v=>`<text x="${Math.max(L,ay)-5}" y="${Y(v)+4}" text-anchor="end" class="tl">${lab(v,ys)}</text>`).join('');
 o+=`<text x="${W-Rp}" y="${Math.min(H-B,ax)-6}" text-anchor="end" class="al">${esc(spec.xl||'x')}</text><text x="${Math.max(L,ay)+6}" y="${T+10}" class="al">${esc(spec.yl||'')}</text>`;
 let g='';const pal=['var(--c1)','var(--c2)','var(--c3)'];
 (spec.lines||[]).forEach(p=>{g+=`<polyline fill="none" style="stroke:var(--c1);stroke-width:2.5" points="${p.map(q=>X(q[0])+','+Y(q[1])).join(' ')}"/>`});
 (spec.c||[]).forEach((c,i)=>{const f=getF(c.f),a=Math.max(x0,c.dom?c.dom[0]:x0),b=Math.min(x1,c.dom?c.dom[1]:x1),n=Math.max(60,Math.round((b-a)*sx/2));let d='',pen=false,last=null;
  for(let k=0;k<=n;k++){const x=a+(b-a)*k/n,y=f(x);if(!isFinite(y)||y>y1+(y1-y0)*2||y<y0-(y1-y0)*2){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true;if(y<=y1&&y>=y0)last=[x,y]}
  g+=`<path d="${d}" fill="none" style="stroke:${c.col||pal[i%3]};stroke-width:2.6;stroke-linejoin:round"/>`;
  const nm=c.n||(spec.c.length===1?'':'');if(nm&&last)g+=`<text x="${X(last[0])+6}" y="${Y(last[1])-6}" class="cl" style="fill:${pal[i%3]}">${esc(nm)}</text>`});
 (spec.sec||[]).forEach(s=>{const f=getF(s.f),fa=f(s.a),fb=f(s.b),k=(fb-fa)/(s.b-s.a),ex=(x1-x0)*.08,xa=Math.max(x0,Math.min(s.a,s.b)-ex),xb=Math.min(x1,Math.max(s.a,s.b)+ex);
  if(s.tri||spec.tri)g+=`<path d="M${X(s.a)} ${Y(fa)}H${X(s.b)}V${Y(fb)}" fill="none" style="stroke:var(--o);stroke-dasharray:5 4;stroke-width:1.6"/><text x="${(X(s.a)+X(s.b))/2}" y="${Y(fa)+(fb>fa?16:-6)}" text-anchor="middle" class="ol">Δx</text><text x="${X(s.b)+5}" y="${(Y(fa)+Y(fb))/2}" class="ol">Δf</text>`;
  g+=`<line x1="${X(xa)}" y1="${Y(fa+k*(xa-s.a))}" x2="${X(xb)}" y2="${Y(fa+k*(xb-s.a))}" style="stroke:var(--o);stroke-width:2.2"/><circle cx="${X(s.a)}" cy="${Y(fa)}" r="4.5" style="fill:var(--o)"/><circle cx="${X(s.b)}" cy="${Y(fb)}" r="4.5" style="fill:var(--o)"/>`});
 (spec.tan||[]).forEach(t=>{const f=getF(t.f),y=f(t.x0),k=dnum(f,t.x0),w=(x1-x0)*.28;
  g+=`<line x1="${X(t.x0-w)}" y1="${Y(y-k*w)}" x2="${X(t.x0+w)}" y2="${Y(y+k*w)}" style="stroke:var(--o);stroke-width:2.2;stroke-dasharray:${t.dash?'6 4':'0'}"/><circle cx="${X(t.x0)}" cy="${Y(y)}" r="4.5" style="fill:var(--o)"/>`});
 (spec.pts||[]).forEach(p=>{g+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" style="fill:var(--paper);stroke:var(--ink);stroke-width:2"/>`+(p[2]?`<text x="${X(p[0])+7}" y="${Y(p[1])-8}" class="pl2">${esc(p[2])}</text>`:'')});
 box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(spec.cap||'Graph')}"><style>.tl{font:12px 'Source Sans 3',sans-serif;fill:var(--soft)}.al{font:600 13px 'Source Sans 3',sans-serif;fill:var(--ink)}.cl{font:italic 700 15px 'Source Sans 3',serif}.ol{font:600 13px 'Source Sans 3';fill:var(--o)}.pl2{font:700 13px 'Source Sans 3';fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:4px}</style>${o}<g clip-path="url(#cp${box.dataset.k})">${g}</g></svg>`;
}
let figK=0;const figRO=new ResizeObserver(es=>es.forEach(e=>{const b=e.target;if(b._spec)drawFig(b,b._spec)}));
function figHTML(spec,cls){return `<div><div class="fig ${cls||''}" data-fig="${FIGP+(++figK)}"></div>${spec.note||spec.cap?`<div class="figcap">${esc(spec.cap?spec.cap+(spec.note?' · '+spec.note:''):spec.note)}</div>`:''}</div>`}
const figStore={};
function fig(spec,cls){const h=figHTML(spec,cls);figStore[FIGP+figK]=spec;return h}
const FIGP=Date.now().toString(36)+'-';
function mountFigs(root){$$('.fig[data-fig]',root).forEach(b=>{if(b._spec)return;const s=figStore[b.dataset.fig];if(!s){b.outerHTML='<p><small>(Grafik nicht mehr verfügbar, stell die Frage bitte neu.)</small></p>';return}b.dataset.k=b.dataset.fig;b._spec=s;figRO.observe(b);try{drawFig(b,s)}catch(e){console.warn(e)}})}
/* ---------- Kopf, Countdown, Router ---------- */
(function(){const t=new Date(),sa=new Date(2026,11,10),d=Math.round((new Date(sa.getFullYear(),sa.getMonth(),sa.getDate())-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5);
 $('#cd').innerHTML=d>1?`Schularbeit in <b>${d} Tagen</b>`:d===1?'Schularbeit <b>morgen</b>':d===0?'<b>Heute ist Schularbeit – viel Glück!</b>':'Schularbeit vorbei'})();
const done=new Set(store.get('done',[]));
const saveDone=()=>store.set('done',[...done]);const rev=new Set(store.get('rev',[]));const saveRev=()=>store.set('rev',[...rev]);
let ctx={label:'Allgemein',text:''};
const routes={start:viewStart,theorie:viewTheorie,aufgaben:viewAufgaben,probe:viewProbe,karten:viewKarten,training:viewTraining,werkzeuge:viewTools};
const RM=matchMedia('(prefers-reduced-motion: reduce)');
function enterAnim(el){if(!el||RM.matches)return;el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter')}
function pop(el){if(!el||RM.matches||!el.animate)return;el.animate([{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})}
function route(){const h=location.hash.slice(1),r=routes[h]?h:'start';$$('#tabs a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+r));
 if(window.MathJax&&MathJax.typesetClear)try{MathJax.typesetClear([view])}catch(e){}
 routes[r]();enterAnim(view);setCtx({start:'Startseite',theorie:'Theorie',aufgaben:'Buchaufgaben',probe:'Probeschularbeit',karten:'Lernkarten',training:'Training',werkzeuge:'Werkzeuge'}[r],'');window.scrollTo({top:0,behavior:'instant'});
 if(jumpTo){const id=jumpTo;jumpTo=null;const go=b=>{const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:b})};Promise.race([view._mj||Promise.resolve(),new Promise(r=>setTimeout(r,2500))]).then(()=>{requestAnimationFrame(()=>go(RM.matches?'auto':'smooth'));setTimeout(()=>{const el=document.getElementById(id);if(el&&Math.abs(el.getBoundingClientRect().top-parseFloat(getComputedStyle(el).scrollMarginTop||0))>30)go('auto')},1400)})}}
let jumpTo=null;document.addEventListener('click',e=>{const j=e.target.closest&&e.target.closest('[data-jump]');if(j){jumpTo=j.dataset.jump;if(location.hash===j.getAttribute('href')){e.preventDefault();route()}}});
addEventListener('hashchange',route);
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('#resetAll')))return;if(!confirm('Wirklich alles zurücksetzen? Markierungen, Eingaben, Probe-SA, Lernkarten und Chat werden in diesem Browser gelöscht.'))return;
 try{Object.keys(localStorage).filter(k=>k.startsWith('sa-diff-')).forEach(k=>localStorage.removeItem(k))}catch(_){}clearInterval(EX.iv);location.hash='#start';location.reload()});
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('[data-selftest]');if(!s)return;const k=s.dataset.selftest;
 if(k==='buch'){if(!ST.on){ST.on=true;ST.res={};stSave()}if(location.hash==='#aufgaben')route();else location.hash='#aufgaben';return}
 if(EX.run&&!confirm('Die laufende Probe-SA abbrechen?'))return;clearInterval(EX.iv);Object.assign(EX,{g:k,run:false,lock:true,self:true,graded:false,ans:{},pend:null,left:3000});store.set('exG',k);exPersist();if(location.hash==='#probe')route();else location.hash='#probe'});
document.addEventListener('click',e=>{const z=e.target.closest&&e.target.closest('[data-zk]');if(!z)return;setCtx('Allgemein','');openBot();addBot(zeroAns(z.dataset.zk))});
document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('[data-filt]');if(f){filt=f.dataset.filt;store.set('filt',filt)}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const inp=e.target.closest&&e.target.closest('.part .chk input');if(!inp)return;e.preventDefault();if(EX.lock&&inp.closest('#exam'))return;const b=inp.closest('.chk').querySelector('[data-act=chk]');if(b)b.click()});
new MutationObserver(ms=>{const seen=new Set();ms.forEach(m=>{const t=m.target.nodeType===1?m.target:m.target.parentElement;if(t&&t.classList&&t.classList.contains('fb')&&t.textContent&&!seen.has(t)){seen.add(t);pop(t)}})}).observe(view,{childList:true,subtree:true,characterData:true});
function render(html){view._route=null;document.body.classList.toggle('selftest',!!(typeof ST!=='undefined'&&ST.on&&location.hash==='#aufgaben'));view.innerHTML=fixMath(html);$$('.def,.ex,.warn',view).forEach(b=>b._src=b.textContent.replace(/\s+/g,' ').trim());mountFigs(view);view._mj=typeset(view)}
/* ---------- Start ---------- */
function viewStart(){
 const secs=window.SECTIONS.filter(s=>s.id!=='muster'),all=TASKS.filter(t=>!t.mb);
 const n=all.length,d=all.filter(t=>done.has(t.id)).length;
 render(`<section class="band paper"><div class="wrap hero">
 <div><h1>Differential&shy;rechnung, Schritt für Schritt</h1>
 <p class="lead">Alles für die Schularbeit am 10. Dezember: Theorie in kurz, jede Buchaufgabe aus dem Stoff mit Lösungsweg, Training mit neuen Zufallsaufgaben und einen Mathe-Bot, der dir bei jeder Aufgabe hilft.</p>
 <div class="row" style="margin-top:16px"><button class="btn zeroHero" data-zk="abl">🧱 Bei Null anfangen</button><a class="btn main" href="#aufgaben">Buchaufgaben üben</a><a class="btn" href="#probe">Probeschularbeit</a><a class="btn" href="#training">Zufallstraining</a><a class="btn" href="#theorie">Theorie lesen</a></div></div>
 <div class="heroCard"><div class="row" style="justify-content:space-between"><b>Aus der Sekante wird die Tangente</b><span class="mono" id="hOut"></span></div>
 ${fig({x:[0,8,1],y:[0,6,1],xl:'x',yl:'f(x)',c:[{f:'s34'}]},'lg')}
 <label class="row" style="margin-top:6px">z =<input type="range" id="hz" min="2.02" max="7.5" step="0.01" value="6" style="flex:1"><span class="mono" id="hzv"></span></label>
 <p class="figcap">Zieh z Richtung 2: Der Differenzenquotient (Sekante) nähert sich dem Differentialquotienten \(f'(2)\) (Tangente).</p></div></div></section>
 <section class="band"><div class="wrap">
 <h2>Ganz am Anfang? Kein Problem.</h2>
 <p class="lead0">Du musst nichts mitbringen. Hier ist das <b>Minimum</b>, das du für die Schularbeit brauchst. Klick auf ein Thema, und der Mathe-Bot erklärt es dir von Null weg, mit kleinen Zahlen.</p>
 <div class="zeroGrid">${[['abl','1','Ableiten','Der Trick: Hochzahl nach vorne, Hochzahl minus 1.'],['dq','2','Durchschnitt (mittlere Änderungsrate)','Wie viel ändert sich etwas im Schnitt pro Schritt?'],['mom','3','Genau jetzt (Ableitung an einer Stelle)','Wie der Tacho im Auto: die Änderung in diesem Moment.'],['extrem','4','Hoch- und Tiefpunkte','Bergspitze und Talsohle: dort ist die Steigung 0.'],['int','5','Antwortsatz','Wann, was, wie viel, mit Einheit.']].map(([k,n,t,s])=>`<button class="zeroCard" data-askbot="Fang bei Null an: ${t}" data-zk="${k}"><span class="zn">${n}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>
 <div class="planCta"><span>📅 Unsicher, womit du anfangen sollst? Der Mathe-Bot macht dir einen Plan aus deinem Fortschritt.</span><button class="main" data-askq="Was soll ich heute lernen?">Was lerne ich heute?</button></div>
 <h2 style="margin-top:40px">Teste dich selbst</h2>
 <p class="lead0">Ohne Lösungen, ohne Bot, ohne Spicken. Erst am Ende siehst du, was schon sitzt, und bekommst gezielte Hilfe zu jedem Fehler.</p>
 <div class="zeroGrid">${[['A','Probe-SA Gruppe A','6 Aufgaben, 40 Punkte, ohne Zeitdruck'],['B','Probe-SA Gruppe B','die zweite Probe-SA, gleiches Niveau'],['buch','Buchaufgaben','du wählst selbst, welche du rechnest']].map(([k,t,s])=>`<button class="zeroCard stCard" data-selftest="${k}"><span class="zn">🙈</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>
 <h2 style="margin-top:40px">Dein Stand</h2>
 <div class="stats"><a class="stat" href="#aufgaben" data-filt="erledigt"><b>${d} / ${n}</b><span>✓ Verstanden</span><div class="bar"><i style="width:${n?d/n*100:0}%"></i></div></a>
 <a class="stat revStat" href="#aufgaben" data-filt="ueben"><b>${rev.size}</b><span>🔁 Noch üben</span><small>${rev.size?'Antippen und genau diese wiederholen':'Markiere schwierige Aufgaben mit „Noch üben“'}</small></a>
${secs.map(s=>{const ts=TASKS.filter(t=>t.sec===s.id),dd=ts.filter(t=>done.has(t.id)).length;return `<a class="stat" href="#aufgaben" data-go="${s.id}"><b>${dd} / ${ts.length}</b><span>${esc(s.t)}</span><div class="bar"><i style="width:${ts.length?dd/ts.length*100:0}%"></i></div></a>`}).join('')}</div>
 <div class="saveNote"><span>💾 Dein Fortschritt (Verstanden, Noch üben, Eingaben, Probe-SA, Lernkarten, Chat) wird automatisch <b>nur in diesem Browser</b> gespeichert. Nichts wird hochgeladen.</span><button class="ghost" id="resetAll">↺ Alles zurücksetzen</button></div>
 <h2 style="margin-top:40px">So bereitest du dich vor</h2>
 <div class="plan"><div><b>1. Theorie kurz lesen</b><p>Nur 10–20 % der Schularbeit sind Theorie. Lies die Merkkästen und die typischen Fehler, das reicht.</p></div>
 <div class="v"><b>2. Buchaufgaben rechnen</b><p>Erst selbst probieren, dann Schritt für Schritt aufdecken. Ergebnisse kannst du direkt eintippen und prüfen lassen.</p></div>
 <div class="o"><b>3. Mit Zufallsaufgaben festigen</b><p>Ableiten, Änderungsraten, Extremstellen, Interpretieren: so lange, bis es ohne Nachdenken klappt.</p></div>
 <div><b>4. Interpretieren üben</b><p>Sätze mit Zeitraum, Zahl, Einheit und „im Mittel“ oder „momentan“. Das bringt sichere Punkte.</p></div></div>
 <h2 style="margin-top:40px">Was zur Schularbeit kommt</h2>
 <table class="mt stack"><thead><tr><th>Thema</th><th>Buchseiten</th><th>Hier auf der Seite</th></tr></thead>
 <tr><td>Änderungsmaße (absolut, relativ, mittlere Änderungsrate)</td><td>3. Klasse S. 8–9</td><td><a href="#theorie" data-jump="t-aenderung">Theorie 1</a> · <a href="#aufgaben" data-jump="sec-aen3">Aufgaben 1.01–1.10 (3. Kl.)</a></td></tr>
 <tr><td>Mittlere Änderungsrate, Sekante</td><td>4. Klasse S. 8–9</td><td><a href="#theorie" data-jump="t-aenderung">Theorie 1</a> · <a href="#aufgaben" data-jump="sec-aen">Aufgaben 1.02–1.09</a></td></tr>
 <tr><td>Momentane Änderungsrate, Differentialquotient</td><td>S. 10–15</td><td><a href="#theorie" data-jump="t-momentan">Theorie 2–4</a> · <a href="#aufgaben" data-jump="sec-mom">Aufgaben 1.10–1.26</a></td></tr>
 <tr><td>Vermischtes, Sprache der Mathematik</td><td>S. 16–19</td><td><a href="#aufgaben" data-jump="sec-mix">Aufgaben 1.29–1.44</a></td></tr>
 <tr><td>Ableitungsregeln, höhere Ableitungen, Bewegung</td><td>S. 28–31</td><td><a href="#theorie" data-jump="t-regeln">Theorie 5</a> · <a href="#aufgaben" data-jump="sec-abl">Aufgaben 2.15–2.29</a></td></tr>
 <tr><td>Monotonie, Krümmung, Extrem- und Wendestellen</td><td>S. 32–37</td><td><a href="#theorie" data-jump="t-monotonie">Theorie 6–7</a> · <a href="#aufgaben" data-jump="sec-kurv">Aufgaben 2.31–2.50</a></td></tr>
 <tr><td>Aufgabenpool „U-Bahn“</td><td>aufgabenpool.at</td><td>Buchaufgaben → Aufgabenpool</td></tr></table>
 </div></section>`);
 const z=$('#hz'),f=FN.s34;const upd=()=>{const zv=+z.value,b=$('.fig',view);b._spec={x:[0,8,1],y:[0,6,1],xl:'x',yl:'f(x)',c:[{f:'s34'}],sec:[{f:'s34',a:2,b:zv,tri:1}],tan:zv<2.15?[{f:'s34',x0:2,dash:1}]:[]};drawFig(b,b._spec);
  $('#hzv').textContent=fmt(zv,2);$('#hOut').textContent=`Δf/Δx = ${fmt((f(zv)-f(2))/(zv-2),3)}  ·  f′(2) = ${fmt(dnum(f,2),3)}`};
 z.addEventListener('input',upd);upd();
 $$('[data-go]',view).forEach(a=>a.addEventListener('click',()=>store.set('sec',a.dataset.go)));
}
/* ---------- Theorie ---------- */
function viewTheorie(){
 render(`<section class="band"><div class="wrap split"><nav class="side" aria-label="Kapitel">${THEORY.map((c,i)=>`<a href="#theorie" data-to="${c.id}">${i+1}. ${esc(c.t)}<small>${esc(c.sub)}</small></a>`).join('')}</nav>
 <div>${THEORY.map((c,i)=>`<article class="chapter" id="${c.id}"><div class="kick">Kapitel ${i+1} · ${esc(c.book)}</div><h2>${esc(c.t)}</h2>${CH_TOPIC[c.id]&&BASE[bKey(CH_TOPIC[c.id])]?`<details class="zeroBox"><summary>🟢 Neu hier? Wir fangen bei Null an</summary>${baseHTML(CH_TOPIC[c.id],false)}</details>`:''}${c.html}<div class="row" style="margin-top:14px"><button data-ask="${c.id}">Frag den Mathe-Bot zu diesem Kapitel</button></div></article>`).join('')}</div></div></section>`);
 $$('.side a',view).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.getElementById(a.dataset.to).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('.side a',view).forEach(a=>a.classList.toggle('on',a.dataset.to===e.target.id))}),{rootMargin:'-30% 0px -60% 0px'});
 $$('.chapter',view).forEach(c=>io.observe(c));
 $$('[data-ask]',view).forEach(b=>b.addEventListener('click',()=>{const c=THEORY.find(t=>t.id===b.dataset.ask);setCtx('Theorie: '+c.t,'','chapter',{ch:c});openBot()}));
 $$('[data-demo]',view).forEach(el=>{mountDemo(el);typeset(el)});
 $$('[data-mini]',view).forEach(el=>{const k=el.dataset.mini;el.innerHTML=k==='steigt'?fig({x:[-3,3,1],y:[-3,3,1],xl:'x',yl:'',c:[{f:x=>x**3/8+x/3,n:'steigt'},{f:x=>-(x**3)/8-x/4,n:'fällt'}]},'sm'):fig({x:[-3,3,1],y:[-3,3,1],xl:'x',yl:'',c:[{f:x=>x*x/3-2,n:'f″>0'},{f:x=>-x*x/3+2,n:'f″<0'}],tan:[{f:x=>x*x/3-2,x0:1.5},{f:x=>-x*x/3+2,x0:-1.5}]},'sm');mountFigs(el)});
}
function mountDemo(el){const f=FN.s34,sp={x:[0,8,1],y:[0,6,1],xl:'x',yl:'f(x)',c:[{f:'s34'}]};
 if(el.dataset.demo==='sekante'){el.className='demo';el.innerHTML=`<b>Probier es aus:</b> \\(f(x)=0{,}08x^3-0{,}96x^2+3{,}3x\\)${fig(sp)}<div class="row"><label>x = <input type="range" id="da" min="0" max="8" step="0.1" value="1"></label><label>z = <input type="range" id="db" min="0" max="8" step="0.1" value="6"></label></div><div class="out" id="dout"></div>`;
  mountFigs(el);const b=$('.fig',el),u=()=>{const a=+$('#da').value,z=+$('#db').value;b._spec={...sp,sec:a!==z?[{f:'s34',a,b:z,tri:1}]:[]};drawFig(b,b._spec);const fa=f(a),fz=f(z);
  $('#dout',el).innerHTML=`Intervall [${fmt(a,1)}; ${fmt(z,1)}] · absolute Änderung ${fmt(fz-fa,3)} · relative Änderung ${fa?fmt((fz-fa)/fa*100,1)+' %':'–'} · <b>mittlere Änderungsrate ${a!==z?fmt((fz-fa)/(z-a),3):'–'}</b>`};$$('input',el).forEach(i=>i.addEventListener('input',u));u()}
 else{el.className='demo';el.innerHTML=`<b>Tangente verschieben:</b>${fig(sp)}<label class="row">x₀ = <input type="range" id="dt" min="0.2" max="7.8" step="0.05" value="2" style="flex:1"></label><div class="out" id="dtout"></div>`;
  mountFigs(el);const b=$('.fig',el),u=()=>{const x=+$('#dt').value,k=dnum(f,x);b._spec={...sp,tan:[{f:'s34',x0:x}]};drawFig(b,b._spec);
  $('#dtout',el).innerHTML=`x₀ = ${fmt(x,2)} · <b>f′(x₀) = ${fmt(k,3)}</b> · Steigungswinkel ${fmt(Math.atan(k)*180/Math.PI,1)}° · ${k>0.005?'f steigt':k<-0.005?'f fällt':'waagrechte Tangente'}`};$('#dt').addEventListener('input',u);u()}}
const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
/* ---------- Buchaufgaben ---------- */
let filt=store.get('filt','alle');
function viewAufgaben(){
 const secs=SECTIONS;
 render(`<section class="band"><div class="wrap split"><nav class="side" aria-label="Abschnitte">${secs.map(s=>`<a href="#aufgaben" data-to="sec-${s.id}">${esc(s.t)}<small>${esc(s.d)}</small></a>`).join('')}</nav>
 <div><h2>Buchaufgaben aus dem Schularbeitsstoff</h2><p class="lead" style="font-size:17px">Probier jede Aufgabe zuerst selbst. Dann deckst du den Lösungsweg Schritt für Schritt auf. Bei vielen Teilaufgaben kannst du dein Ergebnis eintippen (Komma oder Punkt, auch Brüche wie 1/3).</p>
 <div class="filters" id="filt">${[['alle','Alle'],['offen','Offen'],['ueben','🔁 Noch üben'],['erledigt','✓ Verstanden']].map(([f,l])=>`<button data-f="${f}" class="${filt===f?'on':''}">${l}</button>`).join('')}<button id="stBtn" class="stBtn" aria-pressed="false" title="Aufgaben ohne Lösungswege und ohne Bot üben">🙈 Selbsttest</button></div>
 <div id="stBar" class="stBar"></div>
 ${secs.map(s=>`<div id="sec-${s.id}"><div class="secHead"><h3>${esc(s.t)}</h3><span>${esc(s.d)}</span></div>${TASKS.filter(t=>t.sec===s.id).map(taskHTML).join('')}</div>`).join('')}</div></div></section>`);
 $$('.side a',view).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.getElementById(a.dataset.to).scrollIntoView()}));
 $$('#filt button[data-f]',view).forEach(b=>b.addEventListener('click',()=>{filt=b.dataset.f;store.set('filt',filt);$$('#filt button[data-f]',view).forEach(x=>x.classList.toggle('on',x===b));applyFilt()}));applyFilt();
 $$('details.task',view).forEach(d=>d.addEventListener('toggle',()=>{if(d.open){mountFigs(d);const t=TASKS.find(x=>x.id===d.dataset.id);setCtx('Aufgabe '+t.id,taskText(t))}}));
 if(!view._tc){view.addEventListener('click',e=>{if(view._route==='aufgaben')taskClick(e)});view._tc=1}view._route='aufgaben';
 $$('details.task .part',view).forEach(pe=>$$('.chk input',pe).forEach(x=>{const v=TIN[pe.dataset.k+'|'+x.dataset.ci];if(v!=null)x.value=v}));stBar();
 const go=store.get('sec',null);if(go){store.set('sec',null);setTimeout(()=>{const e=document.getElementById('sec-'+go);e&&e.scrollIntoView()},60)}
}
function applyFilt(){$$('details.task',view).forEach(d=>{const isD=done.has(d.dataset.id);const isR=rev.has(d.dataset.id);d.classList.toggle('isrev',isR);d.classList.toggle('hide',filt==='offen'&&(isD||isR)||filt==='erledigt'&&!isD||filt==='ueben'&&!isR)})}
const findT=id=>TASKS.find(x=>x.id===id)||EXAM_T.find(x=>x.id===id);
const taskText=t=>t.exam?`Probeschularbeit ${t.exam}, Aufgabe ${t.num}: ${strip(t.q)} `+t.parts.map(p=>`${p.l?p.l+') ':''}${strip(p.q||'')}`).join(' '):`Aufgabe ${tNum(t)} (Buch ${t.sec==='aen3'?'3.':'4.'} Klasse, S. ${t.p||'-'}):${strip(t.q)} `+t.parts.map(p=>`${p.l?p.l+') ':''}${strip(p.q||'')}`).join(' ');
const tNum=t=>t.pool?'Pool':(t.num||t.id.replace(/^M/,''));
function taskHTML(t){const id=esc(t.id),nm=esc(tNum(t))+(t.sec==='aen3'?' (3. Kl.)':'');return `<details class="task${t.mb?' mb':''}${done.has(t.id)?' isdone':''}" data-id="${id}"><summary><span class="num">${t.mb?'MB ':''}${esc(tNum(t))}</span><span class="tt">${esc(t.t)}${t.only?` <small style="color:var(--soft);font-weight:400">· nur ${esc(t.only)}</small>`:''}${t.bonus?` <small style="color:var(--soft);font-weight:400">· Zusatz, nicht im Stoff</small>`:''}</span><span class="meta">${t.p?'S. '+t.p:''}${t.tech?' · Technologie':''}</span><span class="done-dot" aria-hidden="true">✓</span></summary>
 <div class="tbody">${t.q}${t.fig?fig(t.fig):''}${t.figs?`<div class="grid3">${t.figs.map(f=>fig(f,'sm')).join('')}</div>`:''}
 ${t.parts.map((p,i)=>partHTML(t,p,i)).join('')}
 <div class="row" style="margin-top:16px;border-top:1px solid var(--line);padding-top:12px"><button class="${done.has(t.id)?'':'main'}" data-act="done">${done.has(t.id)?'✓ Verstanden (zurücksetzen)':'✓ Verstanden'}</button><button class="${rev.has(t.id)?'on':''}" data-act="rev" aria-pressed="${rev.has(t.id)}">${rev.has(t.id)?'🔁 Noch üben (entfernen)':'🔁 Noch üben'}</button><button data-act="ask">Frag den Bot zu ${t.pool?'dieser Aufgabe':nm}</button></div></div></details>`}
function partHTML(t,p,i){const k=`${t.id}|${i}`;let h=`<div class="part" data-k="${esc(k)}">${p.l?`<span class="pl">${p.l})</span>`:''}${p.q||''}${p.fig?fig(p.fig):''}`;
 if(p.match)h+=`<div class="tblwrap"><table class="match"><tr><th></th>${p.match.cols.map(c=>`<th>${c}</th>`).join('')}</tr>${p.match.rows.map((r,ri)=>`<tr><td>${r}</td>${p.match.cols.map(c=>`<td><button class="tog" data-mt="${ri}|${c}" aria-pressed="false">${c}</button></td>`).join('')}</tr>`).join('')}</table></div><div class="row" style="margin-top:8px"><button data-act="cmatch">Prüfen</button></div><div class="fb"></div>`;
 if(p.mc)h+=`<div class="row" style="margin-top:8px">${p.mc.opts.map(o=>`<button class="tog" data-mc="${o}" aria-pressed="false">${o})</button>`).join('')}<button data-act="cmc">Prüfen</button></div><div class="fb"></div>`;
 if(p.signs)h+=`<div class="tblwrap"><table class="match"><tr><th></th><th>f(x)</th><th>f′(x)</th><th>f″(x)</th></tr>${p.signs.xs.map((x,ri)=>`<tr><td>x = ${fmt(x)}</td>${[0,1,2].map(c=>`<td><button class="tog" data-sg="${ri}|${c}">?</button></td>`).join('')}</tr>`).join('')}</table></div><div class="row" style="margin-top:8px"><button data-act="csg">Prüfen</button><span style="font-size:14px;color:var(--soft)">Tippen wechselt + / − / 0</span></div><div class="fb"></div>`;
 if(p.chk)h+=`<div class="chk">${p.chk.map((c,ci)=>`<label>${esc(c.lab||'Ergebnis')}<input data-ci="${ci}" inputmode="text" autocomplete="off" spellcheck="false" placeholder="${c.expr?'z. B. 3x^2+2':'Zahl'}"></label>`).join('')}<button data-act="chk">Prüfen</button></div><div class="fb"></div>`;
 const n=p.steps.length,open=t.mb;
 h+=`<div class="row" style="margin-top:10px"><button class="ghost softB" data-act="soft">🟢 Sanfter Einstieg</button>${open?'':`<button data-act="next">${n>1?`Lösungsweg: Schritt 1 von ${n}`:'Lösung zeigen'}</button>${n>1?'<button class="ghost" data-act="all">Ganze Lösung</button>':''}`}</div><div class="stepsBox">${open?p.steps.map(stepHTML).join(''):''}</div></div>`;return h}
function taskClick(e){const b=e.target.closest('button');if(!b)return;const d=b.closest('details.task');if(!d)return;const t=findT(d.dataset.id);const pe=b.closest('.part');const p=pe?t.parts[+pe.dataset.k.split('|')[1]]:null;const a=b.dataset.act;
 if(a==='soft'){const old=$('.soft',pe);if(old){old.remove();b.classList.remove('on');return}const bk=bTopic(strip(p.q||'')+' '+t.t,partTopicText(t,p));const B=BASE[bk];
  b.insertAdjacentHTML('afterend','');b.closest('.row').insertAdjacentHTML('beforebegin',`<div class="soft"><p class="softT">🟢 Sanfter Einstieg: nur der allererste Schritt</p><p>${B?B.first:'Lies die Angabe langsam und schreib dir zwei Dinge auf: Was ist <b>gegeben</b> (Zahlen, Funktion)? Was ist <b>gesucht</b>? Mehr musst du für den Anfang nicht tun.'}</p>${B?`<p class="softW"><b>Worum geht's?</b> ${B.why}</p>`:''}<div class="row">${B?`<button class="ghost" data-act="zero" data-k="${bk}">🧱 Bei Null anfangen</button>`:''}<button class="ghost" data-act="peek">👀 Ersten Lösungsschritt zeigen</button></div></div>`);b.classList.add('on');typeset(pe);return}
 if(a==='zero'){setCtx(t.exam?'Probe-SA':'Aufgabe '+tNum(t),'','part',{t,part:p});openBot();setTimeout(()=>send('Ich verstehe das nicht, fang bei Null an'),60);return}
 if(a==='peek'){const nb=$('[data-act=next]',pe);if(nb)nb.click();else if(!$('.stepsBox',pe).children.length){}const s=$('.soft',pe);if(s)s.remove();$('[data-act=soft]',pe)?.classList.remove('on');return}
 if(b.classList.contains('tog')&&b.dataset.sg!==undefined){const c=['?','+','−','0'];b.textContent=c[(c.indexOf(b.textContent)+1)%4]||'+';if(b.textContent==='?')b.textContent='+';b.classList.remove('right','wrong');return}
 if(b.classList.contains('tog')){b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'));b.classList.remove('right','wrong');return}
 if(a==='next'||a==='all'){const box=$('.stepsBox',pe),shown=box.children.length,n=p.steps.length,to=a==='all'?n:shown+1;let add='';for(let i=shown;i<to;i++)add+=stepHTML(fixMath(p.steps[i]),i);box.insertAdjacentHTML('beforeend',add);typeset(box);
  const nb=$('[data-act=next]',pe);if(to>=n){nb&&nb.remove();const al=$('[data-act=all]',pe);al&&al.remove()}else nb.textContent=`Nächster Schritt (${to+1} von ${n})`;return}
 if(a==='chk'){let ok=0;const hints=[];$$('.chk input',pe).forEach(inp=>{const c=p.chk[+inp.dataset.ci];let r,tol=0;if(c.expr)r=sameExpr(inp.value,c.expr);else{const v=parseNum(inp.value);tol=c.tol!=null?c.tol:Math.max(0.011,Math.abs(c.v)*0.006);r=Math.abs(v-c.v)<=tol}inp.classList.toggle('ok',r);inp.classList.toggle('bad',!r);ok+=r;if(!r){const h=nearHint(inp.value,c,tol);if(h&&h!=='leer')hints.push((p.chk.length>1?(c.lab||'Ergebnis')+': ':'')+h)}});
  const fb=$('.fb',pe),all=ok===p.chk.length;fb.className='fb '+(all?'ok':'bad');const inSt=ST.on&&!pe.closest('#exam');fb.textContent=all?'Richtig! '+(p.chk.length>1?'Alle Werte stimmen.':''):(ok?`${ok} von ${p.chk.length} richtig.${inSt?' Rechne nochmal nach.':' Schau dir den Lösungsweg an.'}`:inSt?'Noch nicht. Rechne nochmal nach; die Lösung siehst du nach dem Selbsttest.':'Noch nicht. Rechne nochmal nach oder deck den ersten Schritt auf.')+(hints.length?' Hinweis: '+hints.join(' · ')+'.':'');
  if(!all&&!inSt&&!pe.closest('#exam.locked')){const k=bTopic(strip(p.q||'')+' '+t.t,partTopicText(t,p));const tl=k&&trapLine(k);if(tl)fb.insertAdjacentHTML('beforeend',' '+tl);const vals=$$('.chk input',pe).map(x=>x.value.trim()).filter(Boolean).join('; ');if(vals)fb.insertAdjacentHTML('beforeend',`<span class="fbRow"><button class="fbAsk" data-fbask="${esc(pe.dataset.k)}" data-vals="${esc(vals)}">💬 Wo ist mein Fehler?</button></span>`)}
  if(inSt){ST.res[pe.dataset.k]=all?1:0;stSave();stBar()}return}
 if(a==='cmatch'){let good=0,tot=0;$$('[data-mt]',pe).forEach(x=>{const [r,c]=x.dataset.mt.split('|'),should=p.match.sol[+r].includes(c),is=x.classList.contains('on');x.classList.toggle('right',should&&is);x.classList.toggle('wrong',should!==is);tot++;good+=should===is});const fb=$('.fb',pe);fb.className='fb '+(good===tot?'ok':'bad');fb.textContent=good===tot?'Alles richtig zugeordnet!':`${tot-good} Felder stimmen noch nicht (rot umrandet).`;return}
 if(a==='cmc'){let wrong=0;$$('[data-mc]',pe).forEach(x=>{const s=p.mc.sol.includes(x.dataset.mc),is=x.classList.contains('on');x.classList.toggle('right',s&&is);x.classList.toggle('wrong',s!==is);wrong+=s!==is});const fb=$('.fb',pe);fb.className='fb '+(wrong?'bad':'ok');fb.textContent=wrong?`${wrong} Antwort(en) stimmen noch nicht.`:'Richtig!';return}
 if(a==='csg'){let wrong=0;$$('[data-sg]',pe).forEach(x=>{const [r,c]=x.dataset.sg.split('|');const s=p.signs.sol[+r][+c].replace('-','−');const ok=x.textContent===s;x.classList.toggle('right',ok);x.classList.toggle('wrong',!ok);wrong+=!ok});const fb=$('.fb',pe);fb.className='fb '+(wrong?'bad':'ok');fb.textContent=wrong?`${wrong} von 18 Feldern stimmen noch nicht.`:'Alles richtig!';return}
 if(a==='done'||a==='rev'){const S=a==='done'?done:rev,O=a==='done'?rev:done;if(S.has(t.id))S.delete(t.id);else{S.add(t.id);O.delete(t.id)}saveDone();saveRev();const isD=done.has(t.id),isR=rev.has(t.id);d.classList.toggle('isdone',isD);d.classList.toggle('isrev',isR);const bd=$('[data-act=done]',d),br=$('[data-act=rev]',d);if(bd){bd.textContent=isD?'✓ Verstanden (zurücksetzen)':'✓ Verstanden';bd.classList.toggle('main',!isD)}if(br){br.textContent=isR?'🔁 Noch üben (entfernen)':'🔁 Noch üben';br.classList.toggle('on',isR);br.setAttribute('aria-pressed',String(isR))}if(typeof applyFilt==='function'&&$('#filt'))applyFilt();return}
 if(a==='ask'){setCtx((t.exam?'Probe-SA '+t.exam.replace('Gruppe ','')+' · ':'')+'Aufgabe '+tNum(t),'','task',{task:t});openBot();return}}
/* ---------- Training ---------- */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function Q(p,q=1){if(q<0){p=-p;q=-q}const g=gcd(p,q)||1;return{p:p/g,q:q/g}}
const qv=c=>c.p/c.q;
function qTex(c,dec){if(dec&&c.q!==1&&[2,4,5,10,20,25,50,100].includes(c.q))return fmt(c.p/c.q,4);return c.q===1?String(c.p):`${c.p<0?'-':''}\\frac{${Math.abs(c.p)}}{${c.q}}`}
function polyTex(terms,dec,v='x'){let s='';terms.forEach((t,i)=>{if(t.c.p===0)return;const neg=t.c.p<0,abs=Q(Math.abs(t.c.p),t.c.q);let cs=qTex(abs,dec);if(t.n>0&&cs==='1')cs='';const xs=t.n===0?'':t.n===1?v:`${v}^{${t.n}}`;s+=(s===''?(neg?'-':''):(neg?' - ':' + '))+cs+xs});return s||'0'}
const polyStr=(terms,v='x')=>terms.filter(t=>t.c.p).map(t=>`(${t.c.p}/${t.c.q})*${v}^${t.n}`).join('+')||'0';
const deriv=terms=>terms.filter(t=>t.n>0).map(t=>({c:Q(t.c.p*t.n,t.c.q),n:t.n-1}));
const pval=(terms,x)=>terms.reduce((s,t)=>s+qv(t.c)*x**t.n,0);
function randPoly(){const deg=rnd(2,4),style=pick(['int','int','dec','frac']),terms=[];for(let n=deg;n>=0;n--){if(n<deg&&Math.random()<.25)continue;let c;
 if(style==='int')c=Q(rnd(1,9)*pick([1,-1]));else if(style==='dec')c=Q(pick([1,2,3,5,15,25,4,12])*pick([1,-1]),pick([10,10,100,2,4]));else c=Q(pick([1,1,2,3,5])*pick([1,-1]),pick([2,3,4,6,5]));terms.push({c,n})}return{terms,dec:style==='dec'}}
const MODES=[
 {id:'abl',t:'Ableiten',d:'Potenz-, Summen-, Faktorregel'},
 {id:'dq',t:'Mittlere Änderungsrate',d:'Differenzenquotient berechnen'},
 {id:'dqx',t:"f′(a) berechnen",d:'momentane Änderungsrate'},
 {id:'ext',t:'Extrem- & Wendestellen',d:'Hoch-, Tief-, Wendepunkt'},
 {id:'graph',t:'Graph lesen',d:"Vorzeichen von f, f′, f″"},
 {id:'bew',t:'Weg – Geschwindigkeit',d:'v = s′, a = s″'},
 {id:'int',t:'Interpretieren',d:'Sachzusammenhang & Einheiten'},
 {id:'mix',t:'Schularbeits-Mix',d:'alles gemischt'}];
let mode=store.get('mode','abl'),score=store.get('score',{r:0,n:0,streak:0}),cur=null;
/* ---------- Probeschularbeit ---------- */
const TIN=store.get('tIn',{});let tinT=0;
document.addEventListener('input',e=>{const x=e.target;if(!x.matches||!x.matches('.part .chk input')||x.closest('#exam'))return;const pe=x.closest('.part');TIN[pe.dataset.k+'|'+x.dataset.ci]=x.value;clearTimeout(tinT);tinT=setTimeout(()=>store.set('tIn',TIN),300)});
const EXAM_T=[];(window.EXAMS||[]).forEach(e=>e.tasks.forEach(t=>{t.exam=e.t;EXAM_T.push(t)}));
const EX={g:store.get('exG','A'),end:0,left:3000,run:false,lock:false,iv:0,ans:{},pend:null,self:false,graded:false};
function exPersist(){store.set('exSt',{g:EX.g,run:EX.run,self:EX.self,lock:EX.lock,end:EX.end,graded:EX.graded,ans:EX.ans})}
{const s=store.get('exSt',null);if(s&&s.g){EX.g=s.g;EX.ans=s.ans||{};EX.graded=!!s.graded;EX.self=!!s.self;EX.lock=!!(s.lock&&(s.self||s.run));
 if(s.run&&s.end>Date.now()){EX.run=true;EX.end=s.end;EX.left=(s.end-Date.now())/1000;EX.iv=setInterval(()=>exTick(),1000)}else if(s.run){EX.lock=false;EX.pendInit=true}}}
function exSave(){const box=document.getElementById('exam');if(!box)return;$$('.part',box).forEach(pe=>{const s=$('select[data-pt]',pe);EX.ans[pe.dataset.k]={i:$$('.chk input',pe).map(x=>x.value),o:$$('[data-mc],[data-mt]',pe).map(x=>x.classList.contains('on')),p:s?s.value:null}});exPersist()}
function exLoad(){const box=document.getElementById('exam');if(!box)return;$$('.part',box).forEach(pe=>{const s=EX.ans[pe.dataset.k];if(!s)return;$$('.chk input',pe).forEach((x,i)=>{if(s.i[i]!=null)x.value=s.i[i]});$$('[data-mc],[data-mt]',pe).forEach((x,i)=>{if(s.o[i]){x.classList.add('on');x.setAttribute('aria-pressed','true')}});const sel=$('select[data-pt]',pe);if(sel&&s.p!=null)sel.value=s.p})}
addEventListener('beforeunload',e=>{if(EX.run){e.preventDefault();e.returnValue=''}});
const exGrade=pc=>pc>=89?['Sehr gut',1]:pc>=76?['Gut',2]:pc>=63?['Befriedigend',3]:pc>=50?['Genügend',4]:['Nicht genügend',5];
const mmss=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const exMax=ex=>ex.tasks.reduce((m,t)=>m+t.parts.reduce((n,p)=>n+(p.pt||0),0),0);
function exTick(){if(EX.run){EX.left=Math.max(0,(EX.end-Date.now())/1000);if(EX.left<=0){exSubmit(true);return}}const el=document.getElementById('exClock');if(el){el.textContent=EX.self?'ohne Zeit':mmss(EX.left);el.classList.toggle('self',EX.self);el.classList.toggle('low',EX.run&&EX.left<300)}}
function saFill(){const box=document.getElementById('exam');if(!box)return;const ex=EXAMS.find(e=>e.id===EX.g);let tot=0;ex.tasks.forEach(t=>{let s=0;$$('.part',box).forEach(pe=>{if(pe.dataset.k.split('|')[0]===t.id){const x=$('select[data-pt]',pe);s+=x?parseFloat(x.value)||0:0}});tot+=s;const c=document.querySelector(`[data-sap="${CSS.escape(t.id)}"]`);if(c)c.textContent=EX.graded?fmt(s):''});const c=document.querySelector('[data-sap="sum"]');if(c)c.textContent=EX.graded?fmt(tot):''}
function exSum(){if(EX.graded&&document.getElementById('exReview'))setTimeout(exReview,0);saFill();const box=document.getElementById('exam');if(!box)return;let s=0;$$('select[data-pt]',box).forEach(x=>s+=parseFloat(x.value)||0);const ex=EXAMS.find(e=>e.id===EX.g),max=exMax(ex),pc=s/max*100,[g,n]=exGrade(pc);
 $('#exPts').textContent=`${fmt(s)} / ${max} Punkte`;$('#exGrade').textContent=EX.run?'Note nach der Abgabe':s===0?'Note: noch keine Punkte eingetragen':`Note ${n} · ${g} (${Math.round(pc)} %)`}
function exSubmit(timeUp){const wasSelf=EX.self;EX.run=false;EX.lock=false;EX.self=false;clearInterval(EX.iv);const box=document.getElementById('exam');if(!box){EX.pend=!!timeUp;const n=document.getElementById('cd');if(n){EX.cdH=n.innerHTML;n.innerHTML='<a href="#probe"><b>Probe-SA: Zeit um, jetzt auswerten</b></a>'}return}box.classList.remove('locked');box.classList.add('graded');EX.graded=true;exPersist();
 $$('.part',box).forEach(pe=>{const k=pe.dataset.k.split('|'),p=findT(k[0]).parts[+k[1]],sel=$('select[data-pt]',pe);if(!sel)return;
  let got=null;
  if(p.chk){const ins=$$('.chk input',pe);if(ins.some(x=>x.value.trim())){$('[data-act=chk]',pe).click();const ok=ins.filter(x=>x.classList.contains('ok')).length;got=Math.floor(p.pt*ok/ins.length*2)/2}else got=0}
  else if(p.mc){const on=$$('[data-mc].on',pe).length;$('[data-act=cmc]',pe).click();got=on&&!$$('[data-mc].wrong',pe).length?p.pt:0}
  if(got!=null){sel.value=String(got);sel.closest('.ptsel').classList.add('auto')}else sel.closest('.ptsel').classList.add('self')});
 exSum();$('#exState').innerHTML=(timeUp?'<b>Die Zeit ist um.</b> ':wasSelf?'<b>Selbsttest abgegeben.</b> ':'<b>Abgegeben.</b> ')+'Teile mit Eingabefeld oder Ankreuzen sind schon bewertet. Bei den <span class="selfmark">gelb markierten</span> Teilen vergleichst du selbst mit dem Lösungsweg und stellst deine Punkte ein.';
 $('#exStart').textContent='Neu starten (50 min)';$('#exStop').hidden=true;const sb=$('#exSelf');if(sb)sb.hidden=false;exTick();exReview();exSave();const r=$('#exReview');if(r)r.scrollIntoView({behavior:'smooth',block:'start'})}
function exReview(){const box=document.getElementById('exam'),out=document.getElementById('exReview');if(!box||!out)return;if(!EX.graded){out.innerHTML='';return}const ex=EXAMS.find(e=>e.id===EX.g);const lost=[],topics={};
 $$('.part',box).forEach(pe=>{const k=pe.dataset.k.split('|'),t=findT(k[0]),p=t.parts[+k[1]],sel=$('select[data-pt]',pe);if(!sel||!p.pt)return;const got=parseFloat(sel.value)||0;if(got<p.pt){const tk=bTopic(strip(p.q||'')+' '+t.t,partTopicText(t,p));if(tk)topics[tk]=(topics[tk]||0)+(p.pt-got);lost.push({key:pe.dataset.k,t,p,got,i:+k[1],self:sel.closest('.ptsel').classList.contains('self')})}});
 const tl=Object.entries(topics).sort((x,y)=>y[1]-x[1]).slice(0,3);
 out.innerHTML=`<div class="rvBox"><h3>Auswertung &amp; Lösungshilfe</h3>${lost.length?`<p>Hier hast du Punkte liegen gelassen. Fang oben an: Lösungsweg ansehen, dann den Fehler mit dem Mathe-Bot besprechen.</p>
 <ul class="stList">${Object.values(lost.reduce((g,x)=>{(g[x.t.id]=g[x.t.id]||[]).push(x);return g},{})).map(L=>{const x=L[0],lp=L.reduce((s,y)=>s+y.p.pt-y.got,0),tot=x.t.parts.reduce((s,p)=>s+(p.pt||0),0);return `<li><span><b>Aufgabe ${esc(x.t.num)}</b> ${esc(x.t.t)}<br><small>Teil ${L.map(y=>String.fromCharCode(97+y.i)+')').join(' ')} · ${fmt(lp)} von ${fmt(tot)} P. verloren${L.some(y=>y.self)?' · <span class="selfmark">gelb = selbst bewerten</span>':''}</small></span><span class="row"><button data-rvopen="${esc(x.key)}">🪜 Lösungsweg</button><button data-rvask="${esc(x.key)}">💬 Wo ist mein Fehler?</button></span></li>`}).join('')}</ul>
 ${tl.length?`<p class="stSub"><b>Das solltest du nochmal üben:</b></p><div class="rvTopics">${tl.map(([k,v])=>`<div class="rvT"><b>${esc(TRAP_LAB[k]||k)}</b><small>${fmt(v)} Punkte verloren</small><div class="row"><button data-zk="${BASE[k]?k:'abl'}">🧱 Bei Null</button><button data-askq="Gib mir eine leichte Übungsaufgabe zu ${esc(TRAP_LAB[k]||k)}">🟢 Leichte Übung</button></div>${trapHTML(k,1)}</div>`).join('')}</div>`:''}`:'<p>Volle Punkte, stark! 🎉 Probier jetzt die andere Gruppe oder starte die SA mit Zeit.</p>'}</div>`;typeset(out)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rvopen],[data-rvask],[data-askq]');if(!b)return;
 if(b.dataset.askq){setCtx('Allgemein','');openBot();setTimeout(()=>send(b.dataset.askq),60);return}
 const k=(b.dataset.rvopen||b.dataset.rvask).split('|'),t=findT(k[0]),pe=document.querySelector(`#exam .part[data-k="${CSS.escape(b.dataset.rvopen||b.dataset.rvask)}"]`);
 if(b.dataset.rvopen){if(pe){const al=pe.querySelector('[data-act=all]')||pe.querySelector('[data-act=next]');if(al)al.click();pe.scrollIntoView({behavior:'smooth',block:'start'})}return}
 askAbout(`Probe-SA ${t.exam||''}, Aufgabe ${t.num} ${String.fromCharCode(97+ +k[1])})`,'','part',"Ich habe hier Punkte verloren. Was ist die typische Falle und wie geht es richtig?",null,{t,part:t.parts[+k[1]]})});
function viewProbe(){const ex=EXAMS.find(e=>e.id===EX.g)||EXAMS[0];EX.g=ex.id;const max=exMax(ex);
 const ptSel=p=>`<label class="ptsel">Meine Punkte <select data-pt aria-label="Erreichte Punkte">${Array.from({length:p.pt*2+1},(_,i)=>i/2).map(v=>`<option value="${v}">${fmt(v)}</option>`).join('')}</select> von ${p.pt}</label>`;
 render(`<section class="band"><div class="wrap">
 <h2>Probeschularbeit</h2><p class="lead" style="font-size:17px">Zwei Probeschularbeiten wie eine echte SA: sechs Aufgaben, je 40 Punkte, ungefähr 15 % Theorie. Die Beispiele habe ich selbst erstellt, nah an den Buchaufgaben. Erlaubt sind Taschenrechner und Formelheft.</p>
 <div class="filters" id="exGrp">${EXAMS.map(e=>`<button data-g="${e.id}" class="${e.id===ex.id?'on':''}">${esc(e.t)}</button>`).join('')}</div>
 <div class="exBar" id="exBar"><div class="exClock" id="exClock">${mmss(EX.left)}</div><div class="exInfo"><b id="exPts">0 / ${max} Punkte</b><span id="exGrade">–</span></div><div class="row"><button class="main" id="exStart">${EX.run?'Läuft …':'Als echte SA starten (50 min)'}</button><button id="exStop" ${EX.graded&&!EX.run&&!EX.self?'hidden':''}>${EX.run?'Abgeben':EX.self?'Abgeben &amp; auswerten':'Auswerten'}</button><button id="exSelf" class="ghost" ${EX.run||EX.self?'hidden':''} title="Ohne Zeitdruck, aber ohne Lösungen und ohne Bot bis zur Abgabe">🙈 Selbsttest ohne Zeit</button></div></div>
 <div id="exReview"></div>
 <p id="exState" class="exState">Übungsmodus: Du kannst jede Teilaufgabe prüfen und den Lösungsweg aufdecken. „Auswerten“ zeigt deine Punkte. Mit „Als echte SA starten“ läuft die Zeit, und alle Hilfen bleiben bis zur Abgabe versteckt.</p>
 <div class="sheet"><div class="saHead"><div class="saT"><b>Schularbeit · Angewandte Mathematik</b><span>4. Jahrgang · ${esc(ex.t)}</span></div>
 <div class="saF"><label>Name<input id="saName" autocomplete="off" spellcheck="false" value="${esc(store.get('saName',''))}"></label><label>Klasse<input id="saKl" autocomplete="off" value="${esc(store.get('saKl',''))}"></label><label>Datum<input value="10.12.2026" readonly tabindex="-1"></label></div>
 <p class="saM">Arbeitszeit: 50 Minuten · Hilfsmittel: Taschenrechner, Formelheft · Gib Ergebnisse mit Einheit an. Komma oder Punkt ist egal.</p>
 <div class="saPw"><table class="saP"><tr><th>Aufgabe</th>${ex.tasks.map(t=>`<td>${t.num}</td>`).join('')}<td><b>Summe</b></td></tr><tr><th>max.</th>${ex.tasks.map(t=>`<td>${t.parts.reduce((n,p)=>n+(p.pt||0),0)}</td>`).join('')}<td>${max}</td></tr><tr><th>erreicht</th>${ex.tasks.map(t=>`<td data-sap="${t.id}"></td>`).join('')}<td data-sap="sum"></td></tr></table></div></div>
 <div id="exam" class="${EX.lock?'locked':''} ${EX.graded?'graded':''}">${ex.tasks.map(t=>taskHTML(t).replace('<details class="task','<details open class="task exam')).join('')}</div></div>
 <details class="note"><summary>Notenschlüssel (Richtwert)</summary><table class="mt"><tr><th>Prozent</th><th>Note</th></tr><tr><td>ab 89 %</td><td>Sehr gut</td></tr><tr><td>ab 76 %</td><td>Gut</td></tr><tr><td>ab 63 %</td><td>Befriedigend</td></tr><tr><td>ab 50 %</td><td>Genügend</td></tr><tr><td>unter 50 %</td><td>Nicht genügend</td></tr></table><p style="font-size:14px;color:var(--soft)">Der Schlüssel deiner Lehrkraft kann etwas anders sein.</p></details>
 </div></section>`);
 const box=$('#exam');
 $$('.part',box).forEach(pe=>{const k=pe.dataset.k.split('|'),p=findT(k[0]).parts[+k[1]];if(!p.pt)return;const pl=$('.pl',pe);if(pl)pl.insertAdjacentHTML('afterend',`<span class="ptTag">${p.pt} P.</span>`);pe.insertAdjacentHTML('beforeend',ptSel(p))});
 $$('.done-dot,[data-act=done]',box).forEach(x=>x.parentNode.removeChild(x));
 $$('details.task',box).forEach(d=>{const t=findT(d.dataset.id);$('.num',d).textContent=t.num;$('.meta',d).textContent=t.parts.reduce((n,p)=>n+(p.pt||0),0)+' Punkte';mountFigs(d)});
 box.addEventListener('change',e=>{if(e.target.matches('select[data-pt]')){e.target.closest('.ptsel').classList.remove('self');exSum()}});
 box.addEventListener('click',taskClick);box.addEventListener('input',exSave);box.addEventListener('change',exSave);box.addEventListener('click',()=>setTimeout(exSave,0));
 $$('#exGrp button',view).forEach(b=>b.addEventListener('click',()=>{if(b.dataset.g===EX.g)return;if(EX.run&&!confirm('Die laufende Probe-SA abbrechen und die Gruppe wechseln?'))return;if(EX.self&&!confirm('Den Selbsttest abbrechen und die Gruppe wechseln?'))return;EX.run=false;EX.lock=false;EX.self=false;EX.graded=false;EX.ans={};clearInterval(EX.iv);EX.left=3000;EX.g=b.dataset.g;store.set('exG',EX.g);exPersist();viewProbe();enterAnim(view)}));
 $('#exSelf').addEventListener('click',()=>{if(EX.run||EX.self)return;if(EX.graded&&!confirm('Neuen Selbsttest starten? Deine bisherigen Eingaben werden gelöscht.'))return;EX.lock=true;EX.self=true;EX.run=false;EX.ans={};EX.pend=null;EX.graded=false;clearInterval(EX.iv);EX.left=3000;exPersist();closeBot();viewProbe();enterAnim(view);window.scrollTo({top:0,behavior:'instant'})});
 $('#exStart').addEventListener('click',()=>{if(EX.run)return;if(EX.self&&!confirm('Selbsttest abbrechen und die SA mit Zeit starten?'))return;EX.self=false;EX.lock=true;EX.run=true;EX.left=3000;EX.end=Date.now()+3000*1000;EX.ans={};EX.pend=null;EX.graded=false;exPersist();closeBot();viewProbe();enterAnim(view);clearInterval(EX.iv);EX.iv=setInterval(exTick,1000);window.scrollTo({top:0,behavior:'instant'})});
 $('#exStop').addEventListener('click',()=>{if(confirm(EX.run?'Jetzt abgeben und auswerten?':'Deine Eingaben jetzt auswerten?'))exSubmit(false)});
 ['saName','saKl'].forEach(id=>{const i=document.getElementById(id);if(i)i.addEventListener('input',()=>store.set(id,i.value))});
 if(EX.self)$('#exState').innerHTML='<b>🙈 Selbsttest läuft (ohne Zeit).</b> Lösungen, Prüfen-Knöpfe und der Mathe-Bot sind bis zur Abgabe versteckt. Rechne in Ruhe, dann „Abgeben &amp; auswerten“: Du bekommst Punkte, Note und eine Liste, wo du nachbessern kannst.';
 if(EX.run)$('#exState').innerHTML='<b>Die SA läuft.</b> Lösungen und Prüfen-Knöpfe sind versteckt. Schreib deine Ergebnisse in die Felder (oder auf Papier) und klick am Ende auf „Abgeben“.';
 exLoad();exSum();exTick();exReview();setCtx('Probeschularbeit '+ex.t,'');if(EX.pend!=null){const t=EX.pend;EX.pend=null;if(EX.cdH!=null){document.getElementById("cd").innerHTML=EX.cdH;EX.cdH=null}exSubmit(t)}}
function viewTraining(){
 render(`<section class="band"><div class="wrap"><h2>Training mit Zufallsaufgaben</h2><p class="lead" style="font-size:17px">Jede Aufgabe ist neu gewürfelt. Gib dein Ergebnis ein, prüfe es und schau dir bei Bedarf den Lösungsweg an.</p>
 <div class="trainGrid" style="margin-top:18px"><div class="modes">${MODES.map(m=>`<button data-m="${m.id}" class="${mode===m.id?'on':''}"><span><b>${m.t}</b><br><small style="color:var(--soft);font-weight:400">${m.d}</small></span></button>`).join('')}
 <div class="score" style="margin-top:14px"><div><b id="sr">${score.r}</b>richtig</div><div><b id="sn">${score.n}</b>versucht</div><div><b id="ss">${score.streak}</b>Serie</div></div><button class="ghost" id="sreset" style="margin-top:6px;font-size:13px;min-height:34px">Zähler zurücksetzen</button></div>
 <div class="card" id="tcard"></div></div></div></section>`);
 $$('[data-m]',view).forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.m;store.set('mode',mode);$$('[data-m]',view).forEach(x=>x.classList.toggle('on',x===b));newTask()}));
 $('#sreset').addEventListener('click',()=>{score={r:0,n:0,streak:0};store.set('score',score);updScore()});newTask()}
function updScore(){$('#sr').textContent=score.r;$('#sn').textContent=score.n;$('#ss').textContent=score.streak}
function gen(m){
 if(m==='mix')m=pick(['abl','dq','dqx','ext','graph','bew','int','int']);
 if(m==='abl'){const P=randPoly(),D=deriv(P.terms);return{m,q:R`Bilde die erste Ableitung von \(f(x)=${polyTex(P.terms,P.dec)}\).`,inputs:[{lab:"f′(x) =",expr:polyStr(D)}],steps:[R`Jeden Summanden einzeln ableiten: Hochzahl nach vorne multiplizieren, Hochzahl minus 1. Konstanten fallen weg.`,...P.terms.filter(t=>t.c.p).map(t=>R`\(${polyTex([t],P.dec)}\;\to\;${t.n===0?'0':polyTex(deriv([t]),P.dec)}\)`),R`\(f'(x)=${polyTex(D,P.dec)}\)`]}}
 if(m==='dq'){const terms=[];const deg=rnd(2,3);for(let n=deg;n>=0;n--)terms.push({c:Q(n===deg?pick([1,-1,2,-2,0.5*2]):rnd(-6,6)),n});const a=rnd(-3,2),b=a+rnd(1,4),fa=pval(terms,a),fb=pval(terms,b);
  return{m,q:R`Berechne die mittlere Änderungsrate von \(f(x)=${polyTex(terms)}\) im Intervall \([${a};${b}]\).`,inputs:[{lab:'Ergebnis',v:(fb-fa)/(b-a)}],steps:[R`\(f(${a})=${fmt(fa)}\), \(f(${b})=${fmt(fb)}\)`,R`\(\frac{f(${b})-f(${a})}{${b}-(${a})}=\frac{${fmt(fb)}-(${fmt(fa)})}{${b-a}}=${fmt((fb-fa)/(b-a))}\)`]}}
 if(m==='dqx'){const P=randPoly(),D=deriv(P.terms),a=rnd(-3,3);return{m,q:R`Berechne die momentane Änderungsrate von \(f(x)=${polyTex(P.terms,P.dec)}\) an der Stelle \(x=${a}\).`,inputs:[{lab:`f′(${a}) =`,v:pval(D,a)}],steps:[R`Ableiten: \(f'(x)=${polyTex(D,P.dec)}\)`,R`Einsetzen: \(f'(${a})=${fmt(pval(D,a))}\)`]}}
 if(m==='ext'){let p=rnd(-4,3),q=p+rnd(1,5);if((p+q)%2)q++;const s=pick([1,-1]),A=Q(s,3),d=rnd(-5,8);// f'=s(x-p)(x-q)
  const terms=[{c:A,n:3},{c:Q(-s*(p+q),2),n:2},{c:Q(s*p*q),n:1},{c:Q(d),n:0}],D=deriv(terms),D2=deriv(D),xmax=s>0?p:q,xmin=s>0?q:p,w=(p+q)/2;
  return{m,q:R`Berechne die Stellen der lokalen Extrema und die Wendestelle von \(f(x)=${polyTex(terms)}\).`,inputs:[{lab:'Maximumstelle x =',v:xmax},{lab:'Minimumstelle x =',v:xmin},{lab:'Wendestelle x =',v:w}],
   steps:[R`\(f'(x)=${polyTex(D)}\), \(f''(x)=${polyTex(D2)}\)`,R`\(f'(x)=0\Rightarrow x_1=${p};\ x_2=${q}\) (Lösungsformel)`,R`\(f''(${p})=${fmt(pval(D2,p))}\;${pval(D2,p)<0?'<0\\Rightarrow\\text{Maximum}':'>0\\Rightarrow\\text{Minimum}'}\); \(f''(${q})=${fmt(pval(D2,q))}\;${pval(D2,q)<0?'<0\\Rightarrow\\text{Maximum}':'>0\\Rightarrow\\text{Minimum}'}\)`,R`Punkte: \(H(${xmax}|${fmt(pval(terms,xmax),3)})\), \(T(${xmin}|${fmt(pval(terms,xmin),3)})\)`,R`\(f''(x)=0\Rightarrow x=${fmt(w)}\)`],
   fig:{x:[Math.min(p,q)-3,Math.max(p,q)+3,1],y:yr(x=>pval(terms,x),Math.min(p,q)-3,Math.max(p,q)+3),xl:'x',yl:'f(x)',c:[{f:x=>pval(terms,x)}],pts:[[xmax,pval(terms,xmax),'H'],[xmin,pval(terms,xmin),'T'],[w,pval(terms,w),'W']]}}}
 if(m==='graph'){let p=rnd(-3,0),q=p+rnd(3,5);const s=pick([1,-1]),sc=pick([0.2,0.25,0.3]),d=rnd(-2,2);const f=x=>s*sc*(x**3/3-(p+q)/2*x*x+p*q*x)+d+0;const lo=p-2.5,hi=q+2.5;
  const c=[];for(let x=Math.ceil(lo);x<=hi;x++){const v=f(x),v1=dnum(f,x),v2=s*sc*(2*x-(p+q));if((Math.abs(v)>0.25||Math.abs(v)<1e-9)&&(Math.abs(v1)>0.2||x===p||x===q)&&(Math.abs(v2)>0.15||x===(p+q)/2))c.push(x)}
  const x0=pick(c.length?c:[p]),sg=v=>Math.abs(v)<1e-9?'0':v>0?'+':'−',sol=[sg(f(x0)),x0===p||x0===q?'0':sg(dnum(f,x0)),2*x0===p+q?'0':sg(s*sc*(2*x0-(p+q)))];
  return{m,q:R`Bestimme am Graphen das Vorzeichen von \(f\), \(f'\) und \(f''\) an der Stelle \(x=${x0}\).`,signs:sol,fig:{x:[Math.floor(lo),Math.ceil(hi),1],y:yr(f,lo,hi),xl:'x',yl:'f(x)',c:[{f}],pts:[[x0,f(x0),'x = '+x0]]},
   steps:[`f(${x0}): Punkt liegt ${sol[0]==='+'?'über':sol[0]==='0'?'auf':'unter'} der x-Achse → ${sol[0]}`,`f′(${x0}): Graph ${sol[1]==='+'?'steigt':sol[1]==='0'?'hat eine waagrechte Tangente':'fällt'} → ${sol[1]}`,`f″(${x0}): ${sol[2]==='+'?'positiv gekrümmt (Linkskurve)':sol[2]==='0'?'Wendepunkt':'negativ gekrümmt (Rechtskurve)'} → ${sol[2]}`]}}
 if(m==='bew'){const a3=Q(pick([-1,-1,-2,1]),pick([3,6,12])),a2=Q(rnd(1,4)),a1=Q(rnd(0,5));const terms=[{c:a3,n:3},{c:a2,n:2},{c:a1,n:1}],v=deriv(terms),a=deriv(v),t0=rnd(1,4);
  return{m,q:R`Ein Fahrzeug legt in \(t\) Sekunden \(s(t)=${polyTex(terms,0,'t')}\) Meter zurück. Berechne Geschwindigkeit und Beschleunigung zum Zeitpunkt \(t=${t0}\) s.`,inputs:[{lab:`v(${t0}) in m/s`,v:pval(v,t0)},{lab:`a(${t0}) in m/s²`,v:pval(a,t0)}],
   steps:[R`\(v(t)=s'(t)=${polyTex(v,0,'t')}\)`,R`\(a(t)=v'(t)=s''(t)=${polyTex(a,0,'t')}\)`,R`\(v(${t0})=${fmt(pval(v,t0))}\) m/s, \(a(${t0})=${fmt(pval(a,t0))}\) m/s²`]}}
 const it=pick(INTERP);return{m:'int',q:it.q,mc:it.o,sol:it.a,steps:[it.w]};
}
function yr(f,a,b){let lo=1e9,hi=-1e9;for(let i=0;i<=80;i++){const y=f(a+(b-a)*i/80);lo=Math.min(lo,y);hi=Math.max(hi,y)}const pad=(hi-lo)*.12+0.5;lo-=pad;hi+=pad;const st=niceStep(hi-lo,300,40);return[Math.floor(lo/st)*st,Math.ceil(hi/st)*st,st]}
const INTERP=[
 {q:R`\(T(t)\) ist die Temperatur in °C, \(t\) Minuten nach Beginn. Was bedeutet \(T'(10)=-1{,}5\)?`,o:['10 Minuten nach Beginn sinkt die Temperatur momentan mit 1,5 °C pro Minute.','Nach 10 Minuten beträgt die Temperatur −1,5 °C.','In den ersten 10 Minuten sinkt die Temperatur im Mittel um 1,5 °C pro Minute.','Nach 10 Minuten ist die Temperatur um 1,5 °C gesunken.'],a:0,w:'Ableitung an einer Stelle = momentane Änderungsrate, Einheit °C pro Minute.'},
 {q:R`\(K(x)\) sind die Gesamtkosten in GE bei \(x\) ME. Welche Einheit hat \(K'(x)\)?`,o:['GE/ME','GE','ME/GE','GE·ME'],a:0,w:'Einheit von K pro Einheit von x.'},
 {q:R`\(N(t)\) ist die Anzahl der Besucher \(t\) Stunden nach Öffnung. Was bedeutet \(\frac{N(5)-N(2)}{3}=40\)?`,o:['Zwischen der 2. und 5. Stunde kommen im Mittel 40 Besucher pro Stunde dazu.','Nach 5 Stunden sind 40 Besucher da.','Zwischen der 2. und 5. Stunde kommen insgesamt 40 Besucher dazu.','Nach 3 Stunden nimmt die Besucherzahl momentan um 40 pro Stunde zu.'],a:0,w:'Differenzenquotient = mittlere Änderungsrate im Zeitraum [2;5].'},
 {q:R`\(V(t)\) ist das Wasservolumen in m³ nach \(t\) Sekunden. Was beschreibt \(V'(t)\)?`,o:['den Volumenstrom in m³/s','das Volumen in m³','die Zeit in s','die mittlere Änderung des Volumens in m³'],a:0,w:'Änderung des Volumens pro Sekunde = Volumenstrom.'},
 {q:R`Die Höhe eines Flugzeugs ist \(h(t)\). Welche Gleichung muss man lösen, um den Zeitpunkt zu finden, an dem das Flugzeug am schnellsten steigt?`,o:["h″(t) = 0","h′(t) = 0","h(t) = 0","h‴(t) = 0"],a:0,w:'Am schnellsten steigen = größte Steigung = Wendestelle, also h″(t) = 0.'},
 {q:R`Die Temperatur \(T(t)\) soll maximal sein. Welche Gleichung löst du?`,o:["T′(t) = 0","T″(t) = 0","T(t) = 0","T(t) = T′(t)"],a:0,w:'Größter Funktionswert: waagrechte Tangente, also T′(t) = 0.'},
 {q:R`Ein Auto: \(s(t)\) Weg in m, \(t\) in s. Was ist \(s''(4)=2\)?`,o:['Nach 4 s beträgt die Beschleunigung 2 m/s².','Nach 4 s fährt das Auto mit 2 m/s.','Nach 4 s hat das Auto 2 m zurückgelegt.','Das Auto beschleunigt 4 s lang mit 2 m/s².'],a:0,w:'s″ = a, Einheit m/s².'},
 {q:R`Die Inflation \(\pi(t)\) steigt zwar noch, aber immer langsamer. Was gilt?`,o:["π′(t) > 0 und π″(t) < 0","π′(t) < 0 und π″(t) < 0","π′(t) > 0 und π″(t) > 0","π′(t) < 0 und π″(t) > 0"],a:0,w:'steigt → π′ > 0; immer langsamer → π′ wird kleiner → π″ < 0.'},
 {q:R`„Der Preis ist in 4 Jahren um 8 % gestiegen.“ Welches Änderungsmaß ist das?`,o:['relative Änderung','absolute Änderung','mittlere Änderungsrate','momentane Änderungsrate'],a:0,w:'Prozent = relative Änderung (f(z) − f(x))/f(x).'},
 {q:R`\(W(t)\) Wert eines Autos in €. Was bedeutet \(W(5)-W(0)=-11\,200\)?`,o:['In den ersten 5 Jahren verliert das Auto 11 200 € an Wert.','Das Auto verliert pro Jahr 11 200 €.','Nach 5 Jahren ist das Auto 11 200 € wert.','Das Auto verliert momentan 11 200 € pro Jahr.'],a:0,w:'Absolute Änderung über den Zeitraum [0;5].'},
 {q:R`Was ist geometrisch der Differenzenquotient?`,o:['die Steigung der Sekante','die Steigung der Tangente','die Fläche unter dem Graphen','der y-Achsenabschnitt'],a:0,w:'Differenzenquotient ↔ Sekante, Differentialquotient ↔ Tangente.'},
 {q:R`An einer Stelle gilt \(f'(x)=0\) und \(f''(x)>0\). Was liegt vor?`,o:['lokale Minimumstelle','lokale Maximumstelle','Wendestelle','Nullstelle'],a:0,w:'Waagrechte Tangente und positiv gekrümmt (lachender Mund) → Tiefpunkt.'},
 {q:R`\(m(t)\) Masse in g, \(t\) in Wochen. Was bedeutet \(m'(28)=140\)?`,o:['In der 28. Woche nimmt die Masse momentan um 140 g pro Woche zu.','In der 28. Woche wiegt der Fötus 140 g.','Bis zur 28. Woche nimmt die Masse um 140 g zu.','Die Masse nimmt in 28 Wochen im Mittel um 140 g pro Woche zu.'],a:0,w:'Ableitung an einer Stelle = momentane Änderungsrate, g pro Woche.'},
 {q:R`Welche Aussage über eine lineare Funktion \(f(x)=kx+d\) ist richtig?`,o:['Differenzenquotient und Differentialquotient sind überall gleich k.','Der Differentialquotient ist immer 0.','Der Differenzenquotient hängt vom Intervall ab.','Sie hat genau eine Wendestelle.'],a:0,w:'Gerade: jede Sekante und Tangente hat die Steigung k (Aufgabe 1.19).'},
 {q:R`\(s(t)\) Weg in m, \(t\) in s. Wie rechnest du \(s'(t)=25\) in km/h um?`,o:['25 · 3,6 = 90 km/h','25 : 3,6 ≈ 6,9 km/h','25 · 60 = 1 500 km/h','25 · 1 000 = 25 000 km/h'],a:0,w:'m/s mal 3,6 ergibt km/h.'}];
function newTask(){cur=gen(mode);const c=$('#tcard');let h=`<div class="row" style="justify-content:space-between"><b>${esc(MODES.find(x=>x.id===(cur.m))?.t||'')}</b><button class="ghost" id="tnew">Neue Aufgabe ↻</button></div><p style="font-size:18px">${cur.q}</p>${cur.fig?fig(cur.fig):''}`;
 if(cur.inputs)h+=`<div class="chk">${cur.inputs.map((i,k)=>`<label>${esc(i.lab)}<input data-ti="${k}" inputmode="text" autocomplete="off" spellcheck="false"></label>`).join('')}<button class="main" id="tchk">Prüfen</button></div>`;
 if(cur.mc){const ord=cur.mc.map((o,i)=>i).sort(()=>Math.random()-.5);cur.ord=ord;h+=`<div class="opts">${ord.map(i=>`<button data-o="${i}">${esc(cur.mc[i])}</button>`).join('')}</div>`}
 if(cur.signs)h+=`<div class="row" style="margin-top:10px">${["f","f′","f″"].map((n,k)=>`<label class="row">${n}: <button class="tog" data-ts="${k}">?</button></label>`).join('')}<button class="main" id="tchk">Prüfen</button></div>`;
 h+=`<div class="fb" id="tfb"></div><div class="row" style="margin-top:12px"><button id="tsol">Lösungsweg zeigen</button><button class="ghost" id="task">Frag Mathe-Bot dazu</button></div><div class="stepsBox" id="tsteps"></div>`;
 c.innerHTML=fixMath(h);window._cur=cur;c.insertAdjacentHTML('afterbegin',askBtn('data-askcur','Mathe-Bot zu dieser Aufgabe fragen'));mountFigs(c);typeset(c);pop(c);setCtx('Trainingsaufgabe',strip(cur.q));
 $('#tnew').onclick=newTask;$('#tsol').onclick=()=>{$('#tsteps').innerHTML=fixMath(cur.steps.map(s=>`<div class="step">${s}</div>`).join(''));typeset($('#tsteps'))};
 $('#task').onclick=()=>{setCtx('Trainingsaufgabe','','train',{cur});openBot()};
 $$('[data-ts]',c).forEach(b=>b.onclick=()=>{const o=['+','−','0'];b.textContent=o[(o.indexOf(b.textContent)+1)%3]});
 $$('.chk input',c).forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')check()}));
 if($('#tchk'))$('#tchk').onclick=check;
 $$('[data-o]',c).forEach(b=>b.onclick=()=>{if(cur.answered)return;cur.answered=1;const ok=+b.dataset.o===cur.sol;b.classList.add(ok?'right':'wrong');$$('[data-o]',c).forEach(x=>{if(+x.dataset.o===cur.sol)x.classList.add('right')});tally(ok);$('#tsol').click()})}
function check(){let ok=true;const hints=[];if(cur.inputs)$$('#tcard .chk input').forEach(inp=>{const i=cur.inputs[+inp.dataset.ti],tol=Math.max(0.011,Math.abs(i.v||0)*0.006);const r=i.expr?sameExpr(inp.value,i.expr):Math.abs(parseNum(inp.value)-i.v)<=tol;inp.classList.toggle('ok',r);inp.classList.toggle('bad',!r);ok=ok&&r;if(!r){const h=nearHint(inp.value,i,tol);if(h&&h!=='leer')hints.push((cur.inputs.length>1?i.lab.replace(/\s*=\s*$/,'')+': ':'')+h)}});
 if(cur.signs)$$('[data-ts]').forEach((b,k)=>{const r=b.textContent===cur.signs[k];b.classList.toggle('right',r);b.classList.toggle('wrong',!r);ok=ok&&r});
 const fb=$('#tfb');fb.className='fb '+(ok?'ok':'bad');fb.textContent=ok?'Richtig! Weiter mit „Neue Aufgabe“.':'Noch nicht ganz. Versuch es nochmal oder schau dir den Lösungsweg an.'+(hints.length?' Hinweis: '+hints.join(' · ')+'.':'');if(!ok){const k=bTopic(strip(cur.q||''));const tl=k&&trapLine(k);if(tl)fb.insertAdjacentHTML('beforeend',' '+tl)}if(!cur.answered){cur.answered=1;tally(ok)}else if(ok&&!cur.okLater){cur.okLater=1}}
function tally(ok){score.n++;if(ok){score.r++;score.streak++}else score.streak=0;store.set('score',score);updScore()}
/* ---------- GeoGebra-Eingabezeile: echte GeoGebra-Befehle (deutsch + englisch) ---------- */
/* Wird vor app.js geladen. Nutzt zur Laufzeit: math, P, store, roots, dnum, normExpr, esc, $, closeBot, ctx, grabFn, topicOf, bKey, bTopic, strip, LASTF */
const GG_CMDS=[
 ['Ableitung',['<Funktion>','<Funktion>, <Anzahl>']],
 ['Extremum',['<Polynom>','<Funktion>, <Start x-Wert>, <End x-Wert>']],
 ['Gerade',['<Punkt>, <Punkt>']],
 ['Integral',['<Funktion>, <Start x-Wert>, <End x-Wert>','<Funktion>']],
 ['Löse',['<Gleichung in x>','<Ungleichung in x>']],
 ['Max',['<Funktion>, <Start x-Wert>, <End x-Wert>']],
 ['Min',['<Funktion>, <Start x-Wert>, <End x-Wert>']],
 ['NLöse',['<Gleichung in x>']],
 ['Nullstelle',['<Polynom>','<Funktion>, <Start x-Wert>, <End x-Wert>']],
 ['Nullstellen',['<Funktion>, <Start x-Wert>, <End x-Wert>']],
 ['Schnittpunkt',['<Objekt>, <Objekt>','<Funktion>, <Funktion>, <Start x-Wert>, <End x-Wert>']],
 ['Steigung',['<Gerade>']],
 ['Tangente',['<x-Wert>, <Funktion>','<Punkt>, <Funktion>']],
 ['Wendepunkt',['<Polynom>','<Funktion>, <Start x-Wert>, <End x-Wert>']]
];
const GG_ALIAS={root:'Nullstelle',roots:'Nullstellen',extrema:'Extremum',inflectionpoint:'Wendepunkt',intersect:'Schnittpunkt',derivative:'Ableitung',tangent:'Tangente',solve:'Löse',nsolve:'NLöse',maximum:'Max',minimum:'Min',line:'Gerade',slope:'Steigung',wendestelle:'Wendepunkt',extremstelle:'Extremum'};
const ggKey=s=>String(s).toLowerCase().replace(/oe/g,'o').replace(/ö/g,'o').replace(/ä/g,'a').replace(/ü/g,'u');
const GG_MAP={};GG_CMDS.forEach(([n])=>{GG_MAP[ggKey(n)]=n});Object.entries(GG_ALIAS).forEach(([a,n])=>{GG_MAP[ggKey(a)]=n});
const GG_FN='fghpqrsuvw'.split(''),GG_PT='DEFGIJKLMOPQRSUVZ'.split(''),GG_NUM='abcd'.split(''),GG_LIST=['l1','l2','l3','l4','l5','l6','l7','l8'];
const GG_COL=['#c62828','#2e7d32','#6a1b9a','#ef6c00','#00838f','#ad1457','#5d4037','#283593'];
const GG_SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function ggErr(m){const e=new Error(m);e.gg=true;return e}
const gN=v=>{if(!isFinite(v))return 'undefiniert';let r=Math.round(v*100)/100;if(Math.abs(r)<1e-12)r=0;return String(r).replace('-','−')};
const gC=v=>String(+(+v).toPrecision(12));
const ggDN=n=>String(n).replace(/__(\d)/g,(m,k)=>"'".repeat(+k));
const ggSnap=x=>Math.abs(x-Math.round(x))<1e-8?Math.round(x):x;
function gTxt(n){let s;try{s=n.toString({implicit:'hide',parenthesis:'auto'})}catch(e){s=String(n)}
 return s.replace(/(\w)__(\d)/g,(m,a,k)=>a+"'".repeat(+k)).replace(/\d+\.\d{5,}/g,v=>String(+(+v).toPrecision(5))).replace(/ \^ /g,'^').replace(/\^(\d+)/g,(m,d)=>[...d].map(c=>GG_SUP[c]).join(''))
  .replace(/(\d) \* ([a-z(])/g,'$1$2').replace(/(\d) ([a-z(])/g,'$1$2').replace(/ \* /g,' · ').replace(/\+ -/g,'- ').replace(/- -/g,'+ ').replace(/-/g,'−')}
function gPoly(c){const t=[];for(let i=c.length-1;i>=0;i--){let v=+c[i];if(!isFinite(v)||Math.abs(v)<1e-12)continue;v=+v.toPrecision(5);const neg=v<0,av=Math.abs(v);const num=(av===1&&i>0)?'':String(av);const xs=i===0?'':i===1?'x':'x'+[...String(i)].map(d=>GG_SUP[d]).join('');t.push([neg,num+xs])}
 if(!t.length)return '0';return t.map(([neg,s],k)=>k?(neg?' − ':' + ')+s:(neg?'−':'')+s).join('')}
const gLin=(k,d)=>{const kk=Math.round(k*100)/100,dd=Math.round(d*100)/100;let s=kk===0?'':(kk===1?'':kk===-1?'−':gN(kk))+'x';if(dd!==0||!s)s+=s?(dd<0?' − ':' + ')+gN(Math.abs(dd)):gN(dd);return s};
const ggPrep=s=>String(s).replace(/[−–—]/g,'-').replace(/·|×/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁴/g,'^4').replace(/√/g,'sqrt').replace(/≥/g,'>=').replace(/≤/g,'<=')
 .replace(/″/g,"''").replace(/[′´`’]/g,"'").replace(/([A-Za-z]\w*)''\s*\(/g,'$1__2(').replace(/([A-Za-z]\w*)'\s*\(/g,'$1__1(').replace(/([A-Za-z]\w*)''(?![\w'])/g,'$1__2').replace(/([A-Za-z]\w*)'(?![\w'])/g,'$1__1').replace(/\bln\s*\(/g,'log(').trim();
function ggSplit(s){const out=[];let d=0,cur='';for(const ch of s){if('([{'.includes(ch))d++;else if(')]}'.includes(ch))d--;if(ch===','&&d===0){out.push(cur.trim());cur=''}else cur+=ch}out.push(cur.trim());return out.length===1&&!out[0]?[]:out}
function ggOuter(p){if(p[0]!=='('||p[p.length-1]!==')')return false;let d=0;for(let i=0;i<p.length;i++){if(p[i]==='(')d++;else if(p[i]===')'){d--;if(d===0&&i<p.length-1)return false}}return true}
function ggLev(a,b){const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
function ggSuggest(w){let best=null,bd=9;const k=ggKey(w);Object.entries(GG_MAP).forEach(([a,n])=>{const d=ggLev(k,a);if(d<bd){bd=d;best=n}});return best&&bd<=3?` Meintest du ${best}( ${GG_CMDS.find(c=>c[0]===best)[1][0]} )?`:' Tipp: Tippe die ersten Buchstaben, dann schlägt dir die Eingabe passende Befehle vor.'}
const ggSyn=c=>{const s=GG_CMDS.find(x=>x[0]===c);return s?'So geht es: '+s[1].map(x=>`${c}( ${x} )`).join(' oder '):''};
/* --- Umgebung --- */
function ggNewEnv(view){return{fns:{},pts:{},nums:{},lines:{},vl:{},objs:[],used:new Set(['x','y','e','i','pi']),view:view||[-10,10],forced:[],want:null,note:'',hint:'',cur:{ei:0}}}
function ggFnNode(env,nm){const m=String(nm).match(/^(.+?)__(\d)$/);if(m){const b=env.fns[m[1]];if(!b)return null;let d=b.node;for(let i=0;i<+m[2];i++)d=math.derivative(d,'x');return d}return env.fns[nm]?env.fns[nm].node:null}
function ggInline(env,node){return node.transform(n=>{
 if(n.isFunctionNode&&n.fn&&n.fn.isSymbolNode){const nm=n.fn.name;
  if((nm==='x'||nm==='y')&&n.args.length===1&&n.args[0].isSymbolNode&&env.pts[n.args[0].name]){const p=env.pts[n.args[0].name];return new math.ConstantNode(nm==='x'?p.x:p.y)}
  const d=ggFnNode(env,nm);if(d){if(n.args.length!==1)throw ggErr(`${ggDN(nm)} braucht genau einen Wert in der Klammer.`);const a=ggInline(env,n.args[0]);return d.transform(m=>m.isSymbolNode&&m.name==='x'?a.cloneDeep():m)}
  if(typeof math[nm]!=='function')throw ggErr(`„${ggDN(nm)}“ ist nicht definiert.${/^[a-z]\w*$/.test(nm)?` Lege zuerst ${ggDN(nm)}(x)=… an.`:''}`);
  return new math.FunctionNode(n.fn,n.args.map(a=>ggInline(env,a)))}
 if(n.isSymbolNode){if(env.nums[n.name]!=null)return new math.ConstantNode(env.nums[n.name]);if(!['x','e','pi','i'].includes(n.name))throw ggErr(`„${ggDN(n.name)}“ ist nicht definiert.`)}
 return n})}
function ggParse(env,s){let node;try{node=math.parse(s)}catch(e){throw ggErr('Diese Eingabe kann GeoGebra so nicht lesen. Prüfe Klammern und Rechenzeichen (Hochzahl mit ^, Dezimalpunkt statt Komma).')}return ggInline(env,node)}
const ggHasX=n=>n.filter(m=>m.isSymbolNode&&m.name==='x').length>0;
function ggMk(node){const wrap=c=>x=>{try{const v=c.evaluate({x});return typeof v==='number'?v:NaN}catch(e){return NaN}};const f=wrap(node.compile());let d1,d2,poly=false,coef=null;
 try{const n1=math.derivative(node,'x');d1=wrap(n1.compile());d2=wrap(math.derivative(n1,'x').compile())}catch(e){d1=x=>dnum(f,x);d2=x=>dnum(d1,x)}
 try{const r=math.rationalize(node,{},true);if(r.coefficients&&r.coefficients.length&&(!r.denominator||!ggHasX(r.denominator))){poly=true;coef=r.coefficients.map(c=>typeof c==='number'?c:+c)}}catch(e){}
 return{node,f,d1,d2,poly,coef}}
function ggNum(env,s){const node=ggParse(env,ggPrep(s));if(ggHasX(node))throw ggErr(`„${s}“ ist keine Zahl.`);let v;try{v=node.evaluate({})}catch(e){throw ggErr(`„${s}“ kann ich nicht ausrechnen.`)}if(typeof v!=='number')throw ggErr(`„${s}“ ist keine Zahl.`);return v}
function ggFnArg(env,a){const pa=ggPrep(a);if(/^[A-Za-z]\w*$/.test(pa)){const nd=ggFnNode(env,pa);if(nd)return ggMk(nd);if(env.pts[pa]||env.nums[pa]!=null)throw ggErr(`${pa} ist keine Funktion.`);if(!['x'].includes(pa))throw ggErr(`„${ggDN(pa)}“ ist nicht definiert. Lege zuerst ${ggDN(pa)}(x)=… an.`)}
 const nd=ggParse(env,ggDec(env,pa));if(!ggHasX(nd))throw ggErr(`„${a}“ ist keine Funktion.`);return ggMk(nd)}
function ggPtArg(env,a){a=a.trim();if(env.pts[a])return env.pts[a];if(ggOuter(a)){const inner=a.slice(1,-1);let p=ggSplit(inner);if(p.length!==2)p=inner.split('|');if(p.length===2)return{x:ggNum(env,p[0]),y:ggNum(env,p[1])}}throw ggErr(`„${a}“ ist kein Punkt.`)}
function ggDec(env,s){if(/\d,\d/.test(s)){env.hint='GeoGebra schreibt Dezimalzahlen mit Punkt (0.5 statt 0,5)';return s.replace(/(\d),(\d)/g,'$1.$2')}return s}
function ggName(env,pool){const w=env.want;env.want=null;if(w){env.used.add(w);return w}const f=env.forced.shift();if(f&&!env.used.has(f)&&pool.some(p=>f===p||f.startsWith(p+'_')||(pool===GG_FN&&/__\d$/.test(f)))){env.used.add(f);return f}
 for(const n of pool)if(!env.used.has(n)){env.used.add(n);return n}let i=1;while(env.used.has(pool[0]+'_'+i))i++;const n=pool[0]+'_'+i;env.used.add(n);return n}
function ggAdd(env,o,pool){const n=ggName(env,pool);o.n=n;o.ei=env.cur.ei;const old=env.objs.findIndex(x=>x.n===n);if(old>=0)env.objs.splice(old,1);env.objs.push(o);
 if(o.F)env.fns[n]={node:o.F.node};if(o.t==='line')env.lines[n]=o;if(o.t==='pt')env.pts[n]=o;if(o.t==='num')env.nums[n]=o.v;if(o.t==='vline')env.vl[n]=o;return o}
function ggSimpson(f,a,b){const n=2000,h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=f(a+i*h)*(i%2?4:2);return s*h/3}
function ggSC(g,x){const h=1e-4*Math.max(1,Math.abs(x));return g(x-h)*g(x+h)<0}
function ggZeros(g,dg,a,b){const n=Math.min(80000,Math.max(4000,Math.round((b-a)*100)));let r=roots(g,a,b,n);const t=roots(dg,a,b,n).filter(x=>Math.abs(g(x))<1e-6);r=r.concat(t).sort((p,q)=>p-q).filter((x,i,arr)=>!i||Math.abs(x-arr[i-1])>1e-6);return r.map(ggSnap)}
function ggOpt(F,a,b,sg){const n=4000;let bx=a,bv=-Infinity;for(let i=0;i<=n;i++){const x=a+(b-a)*i/n,v=sg*F.f(x);if(v>bv){bv=v;bx=x}}let lo=Math.max(a,bx-(b-a)/n),hi=Math.min(b,bx+(b-a)/n);for(let k=0;k<90;k++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;if(sg*F.f(m1)<sg*F.f(m2))lo=m1;else hi=m2}let x=(lo+hi)/2;if(Math.abs(x-a)<1e-6)x=a;if(Math.abs(x-b)<1e-6)x=b;x=ggSnap(x);return{x,y:F.f(x)}}
const ggRange=(env,F)=>F.poly?[-300,300]:env.view;
/* --- Befehle --- */
function ggCmd(env,cmd,a){
 const need=(...ns)=>{if(!ns.includes(a.length))throw ggErr(`${cmd}: falsche Anzahl an Angaben in der Klammer. ${ggSyn(cmd)}${a.some(x=>/^\d+$/.test(x))?' (Dezimalzahlen mit Punkt schreiben, das Komma trennt die Angaben.)':''}`)};
 const rng=(F,i)=>a.length>i?[ggNum(env,a[i]),ggNum(env,a[i+1])]:ggRange(env,F);
 const pts=(xs,yf,cap)=>{if(!xs.length){env.note=`${cmd}: nichts gefunden.`;return null}let last;xs.forEach(x=>{last=ggAdd(env,{t:'pt',x,y:yf(x),cap:typeof cap==='function'?cap(x):cap},GG_PT)});return last};
 switch(cmd){
 case 'Nullstelle':case 'Nullstellen':{need(1,3);const F=ggFnArg(env,a[0]),[l,r]=rng(F,1);return pts(ggZeros(F.f,F.d1,l,r),()=>0,'Nullstelle')}
 case 'Extremum':{need(1,3);const F=ggFnArg(env,a[0]),[l,r]=rng(F,1);const xs=roots(F.d1,l,r,Math.min(80000,Math.max(4000,Math.round((r-l)*100)))).filter(x=>ggSC(F.d1,x)).map(ggSnap);return pts(xs,F.f,x=>F.d2(x)<0?'Hochpunkt':F.d2(x)>0?'Tiefpunkt':'Extremstelle')}
 case 'Wendepunkt':{need(1,3);const F=ggFnArg(env,a[0]),[l,r]=rng(F,1);const xs=roots(F.d2,l,r,Math.min(80000,Math.max(4000,Math.round((r-l)*100)))).filter(x=>ggSC(F.d2,x)).map(ggSnap);return pts(xs,F.f,'Wendepunkt')}
 case 'Schnittpunkt':{need(2,4);const v=a.map(x=>env.vl[ggPrep(x)]);if(v[0]||v[1]){const F=ggFnArg(env,v[0]?a[1]:a[0]),xv=(v[0]||v[1]).v;return pts([xv],F.f,'Schnittpunkt')}
  const F=ggFnArg(env,a[0]),G=ggFnArg(env,a[1]);const l=a.length>2?ggNum(env,a[2]):F.poly&&G.poly?-300:env.view[0],r=a.length>2?ggNum(env,a[3]):F.poly&&G.poly?300:env.view[1];
  return pts(ggZeros(x=>F.f(x)-G.f(x),x=>F.d1(x)-G.d1(x),l,r),F.f,'Schnittpunkt')}
 case 'Ableitung':{need(1,2);const k=a.length>1?Math.round(ggNum(env,a[1])):1;if(k<1||k>5)throw ggErr('Ableitung: Die Anzahl muss zwischen 1 und 5 liegen.');const pa=ggPrep(a[0]);let nd;
  if(/^[A-Za-z]\w*$/.test(pa)&&env.fns[pa]){nd=ggFnNode(env,pa+'__'+k);if(!env.want&&!env.fns[pa+'__'+k])env.want=pa+'__'+k}else nd=(()=>{let d=ggFnArg(env,a[0]).node;for(let i=0;i<k;i++)d=math.derivative(d,'x');return d})();
  try{nd=math.simplify(nd)}catch(e){}return ggAdd(env,{t:'fn',F:ggMk(nd),src:nd,dv:1,cap:k===1?'Ableitungsfunktion':`${k}. Ableitung`},GG_FN)}
 case 'Tangente':{need(2);let x0,F;try{F=ggFnArg(env,a[1]);try{x0=ggPtArg(env,a[0]).x}catch(e){x0=ggNum(env,a[0])}}catch(e){try{F=ggFnArg(env,a[0]);x0=ggNum(env,a[1]);env.hint='GeoGebra-Reihenfolge: Tangente(Stelle, Funktion)'}catch(e2){throw e}}
  const k=F.d1(x0),y0=F.f(x0),d=y0-k*x0;if(!isFinite(k)||!isFinite(y0))throw ggErr('Tangente: An dieser Stelle ist die Funktion nicht definiert.');
  return ggAdd(env,{t:'line',k,d,F:ggMk(math.parse(`${gC(k)}*x+(${gC(d)})`)),cap:`Tangente bei x = ${gN(x0)}, Steigung k = ${gN(k)}`},GG_FN)}
 case 'Gerade':{need(2);const A=ggPtArg(env,a[0]),B=ggPtArg(env,a[1]);if(Math.abs(A.x-B.x)<1e-12)return ggAdd(env,{t:'vline',v:A.x},GG_FN);const k=(B.y-A.y)/(B.x-A.x),d=A.y-k*A.x;return ggAdd(env,{t:'line',k,d,F:ggMk(math.parse(`${gC(k)}*x+(${gC(d)})`)),cap:`Steigung k = ${gN(k)}`},GG_FN)}
 case 'Steigung':{need(1);const o=env.lines[ggPrep(a[0])];if(!o)throw ggErr('Steigung braucht eine Gerade, z. B. Steigung(g). Für die Steigung einer Kurve an einer Stelle tippst du f\'(2).');if(!env.want&&!env.used.has('m'))env.want='m';return ggAdd(env,{t:'num',v:o.k,cap:'Steigung der Geraden'},GG_NUM)}
 case 'Integral':{need(1,3);const F=ggFnArg(env,a[0]);if(a.length===3){const l=ggNum(env,a[1]),r=ggNum(env,a[2]);return ggAdd(env,{t:'num',v:ggSimpson(F.f,l,r),int:{F,l,r},cap:`Integral von ${gN(l)} bis ${gN(r)}`},GG_NUM)}
  if(a.length===2)throw ggErr(`Integral: Es fehlt eine Grenze. ${ggSyn('Integral')}`);if(!F.poly||!F.coef)throw ggErr('Integral ohne Grenzen geht hier nur bei Polynomen. Mit Grenzen: Integral(f, 0, 4)');
  const nd=math.simplify(math.parse(F.coef.map((c,i)=>c?`(${gC(c/(i+1))})*x^${i+1}`:'').filter(Boolean).join('+')||'0'));return ggAdd(env,{t:'fn',F:ggMk(nd),src:nd,dv:1,cap:'Stammfunktion'},GG_FN)}
 case 'Löse':case 'NLöse':{need(1,2);let eq=ggPrep(a[0]),vn='x';if(!/\bx\b|\dx/.test(eq)&&/\bt\b|\dt/.test(eq)){vn='t';eq=eq.replace(/(\d)t\b/g,'$1*x').replace(/\bt\b/g,'x')}
  const om=eq.match(/<=|>=|<|>|=/);const op=om?om[0]:'=';const parts=om?[eq.slice(0,om.index),eq.slice(om.index+op.length)]:[eq,'0'];if(/<=|>=|<|>|=/.test(parts[1]))throw ggErr('Löse: Bitte nur ein = (oder <, >) in der Gleichung.');
  const nd=ggParse(env,ggDec(env,`(${parts[0]})-(${parts[1]||'0'})`));if(!ggHasX(nd))throw ggErr(`Löse: In der Gleichung kommt kein ${vn} vor.`);const F=ggMk(nd);const [l,r]=F.poly?[-300,300]:[-100,100];const z=ggZeros(F.f,F.d1,l,r);
  if(op==='=')return ggAdd(env,{t:'list',xs:z,vn,cap:z.length?`${z.length} Lösung${z.length>1?'en':''}`:'keine Lösung'},GG_LIST);
  const ok=x=>{const v=F.f(x);return op==='>'?v>0:op==='<'?v<0:op==='>='?v>=0:v<=0};const b=[-Infinity,...z,Infinity],iv=[];for(let i=0;i<b.length-1;i++){const m=!isFinite(b[i])?(isFinite(b[i+1])?b[i+1]-1:0):!isFinite(b[i+1])?b[i]+1:(b[i]+b[i+1])/2;if(ok(m)){if(iv.length&&iv[iv.length-1][1]===b[i]&&(op.length===2||!z.length))iv[iv.length-1][1]=b[i+1];else iv.push([b[i],b[i+1]])}}
  const le=op.length===2?'≤':'<';const txt=iv.map(([p,q])=>!isFinite(p)&&!isFinite(q)?`${vn} ∈ ℝ`:!isFinite(p)?`${vn} ${le} ${gN(q)}`:!isFinite(q)?`${vn} ${op.length===2?'≥':'>'} ${gN(p)}`:`${gN(p)} ${le} ${vn} ${le} ${gN(q)}`);
  return ggAdd(env,{t:'list',iv:txt,vn,cap:txt.length?'Bereiche, in denen die Ungleichung stimmt':'nirgends erfüllt'},GG_LIST)}
 case 'Max':case 'Min':{need(3);const F=ggFnArg(env,a[0]),l=ggNum(env,a[1]),r=ggNum(env,a[2]);if(!(r>l))throw ggErr(`${cmd}: Der Start muss kleiner als das Ende sein.`);const p=ggOpt(F,l,r,cmd==='Max'?1:-1);return ggAdd(env,{t:'pt',x:p.x,y:p.y,cap:`${cmd==='Max'?'größter':'kleinster'} Wert in [${gN(l)}; ${gN(r)}]`},GG_PT)}
 }
 throw ggErr('Diesen Befehl kenne ich nicht.')}
function ggDefFn(env,rhs,nm,isY){const cm=rhs.match(/^([A-Za-zÄÖÜäöüß]+)\s*\(/);if(cm&&GG_MAP[ggKey(cm[1])]){env.want=nm;return ggAny(env,rhs)}
 rhs=ggDec(env,rhs);const node=ggParse(env,rhs);let src;try{src=math.parse(rhs)}catch(e){src=node}
 if(nm)env.want=nm;return ggAdd(env,{t:'fn',F:ggMk(node),src,y:!!isY},GG_FN)}
function ggAny(env,p){
 const m=p.match(/^([A-Za-zÄÖÜäöüß]+)\s*\(([\s\S]*)\)\s*$/);
 if(m&&ggOuter(p.slice(m[1].length).trim())){const cmd=GG_MAP[ggKey(m[1])];if(cmd)return ggCmd(env,cmd,ggSplit(m[2]));
  if(/[äöüÄÖÜß]/.test(m[1])||(m[1].length>3&&!ggFnNode(env,m[1])&&typeof math[m[1]]!=='function'))throw ggErr(`Unbekannter Befehl „${m[1]}“.`+ggSuggest(m[1]))}
 if(ggOuter(p)){const inner=p.slice(1,-1);let q=ggSplit(inner);if(q.length!==2&&inner.includes('|'))q=inner.split('|');if(q.length===2){env.want=env.want||null;return ggAdd(env,{t:'pt',x:ggNum(env,q[0]),y:ggNum(env,q[1])},GG_PT)}}
 if(/[<>]|[^<>=!]=[^=]/.test(p)&&!/^[A-Za-z]\w*\s*=/.test(p)){env.hint=`Gleichungen löst GeoGebra mit Löse(${p})`;return ggCmd(env,'Löse',[p])}
 const s=ggDec(env,p);const node=ggParse(env,s);
 if(ggHasX(node)){let src;try{src=math.parse(s)}catch(e){src=node}return ggAdd(env,{t:'fn',F:ggMk(node),src},GG_FN)}
 let v;try{v=node.evaluate({})}catch(e){throw ggErr('Das kann ich nicht ausrechnen.')}if(typeof v!=='number')throw ggErr('Das Ergebnis ist keine Zahl.');return ggAdd(env,{t:'num',v},GG_NUM)}
function ggExec(env,raw,ei){env.cur={ei};env.forced=((env.forcedMap&&env.forcedMap[ei])||[]).slice();env.want=null;env.note='';env.hint='';
 const p=ggPrep(raw);if(!p)throw ggErr('Die Eingabe ist leer.');let m;
 if((m=p.match(/^x\s*=\s*([^=<>]+)$/))&&!/x/.test(m[1])){const v=ggNum(env,ggDec(env,m[1]));return ggAdd(env,{t:'vline',v},GG_FN)}
 if((m=p.match(/^y\s*=\s*([^=<>]+)$/)))return ggDefFn(env,m[1],null,true);
 if((m=p.match(/^([A-Za-z]\w*)\s*(?:\(\s*([a-z])\s*\))?\s*[:=]\s*([^=][\s\S]*)$/))&&!/^(x|y)$/.test(m[1])){const nm=m[1],v=m[2];let rhs=m[3].trim();
  if(v&&/\b(sin|cos|tan)\s*\(/.test(rhs))env.hint='GeoGebra rechnet sin/cos im Bogenmaß (RAD)';
  if(v){if(v!=='x'){env.hint='GeoGebra rechnet mit x statt '+v+'. Ich habe '+v+' durch x ersetzt'}if(v!=='x')rhs=rhs.replace(new RegExp('(\\d)'+v+'\\b','g'),'$1*x').replace(new RegExp('\\b'+v+'\\b','g'),'x');return ggDefFn(env,rhs,nm)}
  if(/^y\s*=/.test(rhs))return ggDefFn(env,rhs.replace(/^y\s*=/,''),nm,true);
  env.want=nm;return ggAny(env,rhs)}
 return ggAny(env,p)}
function ggShow(o){const n=ggDN(o.n);
 if(o.t==='fn'&&o.dv&&o.F.coef)return `${n}(x) = ${gPoly(o.F.coef)}`;
 if(o.t==='fn')return o.y?`${n}: y = ${gTxt(o.src)}`:`${n}(x) = ${gTxt(o.src)}`;
 if(o.t==='line')return `${n}: y = ${gLin(o.k,o.d)}`;if(o.t==='vline')return `${n}: x = ${gN(o.v)}`;
 if(o.t==='pt')return `${n} = (${gN(o.x)}, ${gN(o.y)})`;if(o.t==='num')return `${n} = ${gN(o.v)}`;
 if(o.t==='list')return `${n} = {${o.iv?o.iv.join(', '):o.xs.map(x=>`${o.vn} = ${gN(x)}`).join(', ')}}`;return n}
function ggTry(lines){const env=ggNewEnv([-10,10]);return lines.map((l,i)=>{const b=env.objs.length;try{ggExec(env,l,i);const made=env.objs.filter(o=>o.ei===i);return made.length?made:env.note||'nichts gefunden'}catch(e){return '⚠ '+(e.gg?e.message:'Fehler')}})}
/* --- Algebra-Ansicht im Plotter --- */
let GGE=null,GGQ=null,ggEnv=null,ggDrawFn=null,ggEdit=-1,ggHist=[],ggHi=-1,ggAcI=0,ggAcW=0;
function ggLoad(){if(!GGE)GGE=(store.get('ggE',[])||[]).filter(e=>e&&typeof e.i==='string').map(e=>({i:e.i,n:e.n||[],h:e.h||[]}))}
function ggSave(){store.set('ggE',GGE.map(e=>({i:e.i,n:e.n,h:e.h})))}
function ggReplay(){ggLoad();const env=ggNewEnv([P.x0,P.x1]);try{env.fns.f={node:math.parse(normExpr(P.expr))};env.used.add('f')}catch(e){}
 env.forcedMap=GGE.map(e=>e.n||[]);GGE.forEach((e,i)=>{e.err='';try{ggExec(env,e.i,i)}catch(er){e.err=er.gg?er.message:'Das kann ich nicht ausführen.'}e.n=env.objs.filter(o=>o.ei===i).map(o=>o.n);e.note=env.note;e.hint=env.hint});ggEnv=env;ggSave()}
function ggColor(i){return GG_COL[i%GG_COL.length]}
function ggRender(){const box=document.getElementById('ggList');if(!box)return;ggLoad();
 box.innerHTML=GGE.map((e,i)=>{const col=ggColor(i),objs=ggEnv?ggEnv.objs.filter(o=>o.ei===i):[];
  const rows=objs.length?objs.map(o=>{const on=!e.h.includes(o.n),canVis=!(o.t==='num'&&!o.int)&&o.t!=='list';return `<div class="ggRow">${canVis?`<button class="vis ${on?'on':''}" data-ggvis="${i}|${esc(o.n)}" style="--c:${col}" aria-pressed="${on}" aria-label="${esc(ggDN(o.n))} ein- oder ausblenden"></button>`:'<span class="ggNoVis"></span>'}<span class="aval" data-gged="${i}" title="Antippen zum Bearbeiten">${esc(ggShow(o))}${o.cap?`<small>${esc(o.cap)}</small>`:''}</span></div>`}).join('')
   :`<div class="ggRow"><span class="ggNoVis">⚠</span><span class="aval ${e.err?'ggErrT':''}" data-gged="${i}">${esc(e.err||e.note||'nichts gefunden')}</span></div>`;
  return `<div class="ai ggItem${ggEdit===i?' editing':''}"><div class="ggRows">${rows}<div class="ggDef">${esc(e.i)}${e.hint?` · <span class="ggHintT">${esc(e.hint)}</span>`:''}</div></div><button type="button" class="ggDel" data-ggdel="${i}" aria-label="Eingabe ${esc(e.i)} löschen" title="Löschen">×</button></div>`}).join('')}
function ggDraw(k){if(!ggEnv)return;const {c,X,Y,H,curve,dot,lbl,nameAt}=k;ggLoad();
 const vis=o=>{const e=GGE[o.ei];return e&&!e.h.includes(o.n)};
 ggEnv.objs.forEach(o=>{if(!vis(o))return;const col=ggColor(o.ei);
  if(o.t==='num'&&o.int){const {F,l,r}=o.int;c.save();c.fillStyle=col;c.globalAlpha=.2;c.beginPath();c.moveTo(X(l),Y(0));for(let i=0;i<=240;i++){const x=l+(r-l)*i/240,y=F.f(x);c.lineTo(X(x),Y(isFinite(y)?y:0))}c.lineTo(X(r),Y(0));c.closePath();c.fill();c.restore()}
  else if(o.F&&(o.t==='fn'||o.t==='line')){curve(o.F.f,col,2.4);nameAt(o.F.f,ggDN(o.n),col)}
  else if(o.t==='vline'){c.strokeStyle=col;c.lineWidth=2.2;c.beginPath();c.moveTo(X(o.v),0);c.lineTo(X(o.v),H);c.stroke()}});
 ggEnv.objs.forEach(o=>{if(o.t==='pt'&&vis(o)&&isFinite(o.y)){const col=ggColor(o.ei);dot(o.x,o.y,col,5.5);lbl(ggDN(o.n),X(o.x)+8,Y(o.y)+20,col)}})}
function ggMsg(t,ok){const m=document.getElementById('ggMsg');if(!m)return;m.className='fb '+(t?ok?'ok':'bad':'');m.textContent=t||''}
function ggRefresh(){ggReplay();ggRender();if(ggDrawFn)ggDrawFn()}
function ggSetF(rhs){const pin=document.getElementById('pin');if(!pin)return;pin.value=rhs.replace(/(\d),(\d)/g,'$1.$2');pin.dispatchEvent(new Event('input'))}
function ggFDef(s){const m=ggPrep(s).match(/^f\s*(?:\(\s*([a-z])\s*\))?\s*[:=]\s*([\s\S]+)$/);if(!m||!m[1]&&!/x/.test(m[2]))return null;let r=m[2];if(/^([A-Za-zÄÖÜäöüß]+)\s*\(/.test(r)&&GG_MAP[ggKey(r.match(/^([A-Za-zÄÖÜäöüß]+)/)[1])])return null;if(m[1]&&m[1]!=='x')r=r.replace(new RegExp('(\\d)'+m[1]+'\\b','g'),'$1*x').replace(new RegExp('\\b'+m[1]+'\\b','g'),'x');return r}
function ggSubmit(){const inp=document.getElementById('ggIn');const s=inp.value.trim();if(!s)return;ggHist.unshift(s);ggHi=-1;ggAcHide();
 const fr=ggFDef(s);if(fr){try{ggMk(math.parse(normExpr(fr)))}catch(e){ggMsg('Diese Funktion kann ich nicht lesen. Beispiel: f(x)=0.5x^3-2x+1',false);return}ggSetF(fr);{const pf=document.getElementById('pfit');if(pf)pf.click()}inp.value='';ggEdit=-1;ggMsg(/\d,\d/.test(fr)?'✓ f wurde geändert. Tipp: GeoGebra schreibt Dezimalzahlen mit Punkt.':'✓ f wurde geändert. Alle Befehle mit f rechnen jetzt mit der neuen Funktion.',true);return}
 ggLoad();const nm=(ggPrep(s).match(/^([A-Za-z]\w*)\s*(?:\(\s*[a-z]\s*\))?\s*[:=](?!=)/)||[])[1];let idx=ggEdit;
 if(idx<0&&nm){const j=GGE.findIndex(e=>e.n.length===1&&e.n[0]===nm);if(j>=0)idx=j;else{const k=GGE.findIndex(e=>e.n.includes(nm));if(k>=0){ggMsg(`⚠ Der Name ${ggDN(nm)} gehört schon zu „${GGE[k].i}“. Nimm einen anderen Namen, z. B. ${/^[A-Z]/.test(nm)?'P':'w'}${s.slice(nm.length)}`,false);return}}}
 const backup=GGE.map(e=>({...e,n:[...e.n],h:[...e.h]}));
 if(idx>=0)GGE[idx]={i:s,n:GGE[idx].n,h:GGE[idx].h};else GGE.push({i:s,n:[],h:[]});const at=idx>=0?idx:GGE.length-1;
 ggReplay();const e=GGE[at];
 if(e.err){GGE=backup;ggReplay();ggRender();ggMsg('⚠ '+e.err,false);return}
 inp.value='';ggEdit=-1;ggRender();if(ggDrawFn)ggDrawFn();ggMsg(e.note?e.note:e.hint?'Tipp: '+e.hint+'.':'',!e.note);if(!e.note){const m=document.getElementById('ggMsg');if(m){m.className='fb ok';m.insertAdjacentHTML('beforeend',`${m.textContent?' ':''}<button class="ggWhy" data-ggwhy="${at}">💬 Was bedeutet das?</button>`)}}ggViewPts(at)}
function ggViewPts(i){if(!ggEnv)return;const xs=ggEnv.objs.filter(o=>o.ei===i&&o.t==='pt'&&isFinite(o.x)).map(o=>o.x);if(!xs.length)return;const lo=Math.min(...xs),hi=Math.max(...xs);if(lo>=P.x0&&hi<=P.x1)return;const pad=Math.max(1,(hi-lo)*.25);P.x0=Math.min(P.x0,lo-pad);P.x1=Math.max(P.x1,hi+pad);const f=document.getElementById('pfit');if(f)f.click()}
function ggAcList(w){const k=ggKey(w),seen=new Set(),out=[];const add=n=>{if(seen.has(n))return;seen.add(n);GG_CMDS.find(c=>c[0]===n)[1].forEach(s=>out.push([n,s]))};GG_CMDS.forEach(([n])=>{if(ggKey(n).startsWith(k))add(n)});Object.entries(GG_ALIAS).forEach(([a,n])=>{if(ggKey(a).startsWith(k))add(n)});return out.slice(0,8)}
function ggAcUpd(){const inp=document.getElementById('ggIn'),ul=document.getElementById('ggAc');if(!inp||!ul)return;const before=inp.value.slice(0,inp.selectionStart);const m=before.match(/(?:^|[^A-Za-zÄÖÜäöüß_'])([A-Za-zÄÖÜäöüß]{2,})$/);if(!m){ggAcHide();return}
 const list=ggAcList(m[1]);if(!list.length||list.every(([n])=>n===m[1]&&inp.value[inp.selectionStart]==='(')){ggAcHide();return}ggAcW=m[1].length;ggAcI=0;
 ul.innerHTML=list.map(([n,s],k)=>`<li role="option" id="ggo${k}" data-ac="${n}" aria-selected="${k===0}" class="${k?'':'on'}"><b>${n}</b>( ${esc(s)} )</li>`).join('');ul.hidden=false;inp.setAttribute('aria-expanded','true')}
function ggAcHide(){const ul=document.getElementById('ggAc');if(ul){ul.hidden=true;ul.innerHTML=''}const inp=document.getElementById('ggIn');if(inp)inp.setAttribute('aria-expanded','false')}
function ggAcMove(d){const li=[...document.querySelectorAll('#ggAc li')];if(!li.length)return;ggAcI=(ggAcI+d+li.length)%li.length;li.forEach((x,k)=>{x.classList.toggle('on',k===ggAcI);x.setAttribute('aria-selected',k===ggAcI)});li[ggAcI].scrollIntoView({block:'nearest'})}
function ggAcPick(n){const inp=document.getElementById('ggIn');const pos=inp.selectionStart,v=inp.value,st=pos-ggAcW;const hasP=v[pos]==='(';inp.value=v.slice(0,st)+n+(hasP?'':'()')+v.slice(pos);const c=st+n.length+1;inp.focus();inp.setSelectionRange(c,c);ggAcHide()}
function ggInject(lines,src){ggLoad();let fChanged=false;const added=[];lines.forEach(l=>{const fr=ggFDef(l);if(fr){ggSetF(fr);fChanged=true;return}const k=l.replace(/\s/g,'');if(!GGE.some(e=>e.i.replace(/\s/g,'')===k))GGE.push({i:l,n:[],h:[]});added.push(GGE.findIndex(e=>e.i.replace(/\s/g,'')===k))});
 ggRefresh();if(fChanged){const f=document.getElementById('pfit');if(f)f.click()}added.forEach(ggViewPts);const errs=added.map(i=>GGE[i]).filter(e=>e&&e.err);
 ggMsg(errs.length?'⚠ '+errs[0].err:(src==='page'?'✓ Eingetragen: ':'✓ Vom Mathe-Bot eingetragen: ')+lines.join('  ·  '),!errs.length);const card=document.querySelector('.ggCard');if(card)card.scrollIntoView({behavior:'smooth',block:'start'})}
function ggSend(lines){if(!document.body.classList.contains('botSplit'))closeBot();if(location.hash==='#werkzeuge'&&document.getElementById('ggIn'))ggInject(lines);else{GGQ=lines;location.hash='#werkzeuge'}}
function ggReset(){ggLoad();if(GGE.length&&!confirm('Alle eigenen Eingaben löschen und zur Standardansicht zurück?'))return;GGE=[];ggSave();ggEdit=-1;P.expr=PRESETS[1][1];store.set('pexpr',P.expr);Object.assign(P,{x0:-2,x1:9,y0:-3,y1:8,tx:2,sa:1,sb:6,show:{f:true,d1:false,d2:false,tan:true,sec:false}});viewTools();const m=document.getElementById('ggMsg');if(m){m.className='fb ok';m.textContent='✓ Zurückgesetzt: Standardfunktion und Standardansicht.'}}
function ggInit(draw){ggDrawFn=draw;ggReplay();ggRender();const inp=document.getElementById('ggIn'),alg=document.getElementById('alg');
 inp.addEventListener('input',()=>{ggAcUpd();if(!inp.value)ggMsg('')});inp.addEventListener('click',ggAcUpd);inp.addEventListener('blur',()=>setTimeout(ggAcHide,150));
 inp.addEventListener('keydown',e=>{const open=!document.getElementById('ggAc').hidden;
  if(open&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();ggAcMove(e.key==='ArrowDown'?1:-1);return}
  if(open&&(e.key==='Enter'||e.key==='Tab')){e.preventDefault();const li=document.querySelectorAll('#ggAc li')[ggAcI];if(li)ggAcPick(li.dataset.ac);return}
  if(e.key==='Escape'){if(open)ggAcHide();else if(ggEdit>=0){ggEdit=-1;inp.value='';ggRender();ggMsg('')}return}
  if(e.key==='Enter'){e.preventDefault();ggSubmit();return}
  if(!open&&e.key==='ArrowUp'&&ggHist.length){e.preventDefault();ggHi=Math.min(ggHist.length-1,ggHi+1);inp.value=ggHist[ggHi]}
  if(!open&&e.key==='ArrowDown'&&ggHi>=0){e.preventDefault();ggHi--;inp.value=ggHi>=0?ggHist[ggHi]:''}});
 document.getElementById('ggAc').addEventListener('mousedown',e=>{const li=e.target.closest('[data-ac]');if(li){e.preventDefault();ggAcPick(li.dataset.ac)}});
 alg.addEventListener('click',e=>{const v=e.target.closest('[data-ggvis]'),d=e.target.closest('[data-ggdel]'),ed=e.target.closest('[data-gged]');
  if(v){const [i,n]=v.dataset.ggvis.split('|');const h=GGE[+i].h;const k=h.indexOf(n);k>=0?h.splice(k,1):h.push(n);ggSave();ggRender();draw();return}
  if(d){GGE.splice(+d.dataset.ggdel,1);if(ggEdit>=0){ggEdit=-1;inp.value=''}ggRefresh();ggMsg('');return}
  if(ed){ggEdit=+ed.dataset.gged;inp.value=GGE[ggEdit].i;ggRender();inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);ggMsg('Bearbeiten: Enter übernimmt die Änderung, Esc bricht ab.',true)}});
 document.getElementById('pin').addEventListener('input',()=>{ggReplay();ggRender();draw()});document.getElementById('ppre').addEventListener('change',()=>{ggReplay();ggRender();draw()});
 document.getElementById('ggReset').onclick=ggReset;
 document.getElementById('ggHelp').onclick=()=>askAbout('GeoGebra','','gg','Welche GeoGebra-Befehle brauche ich für die SA?');
 document.querySelectorAll('[data-ggrun]').forEach(b=>b.addEventListener('click',()=>ggInject(b.dataset.ggrun.split('||'),'page')));
 if(GGQ){const q=GGQ;GGQ=null;setTimeout(()=>ggInject(q),60)}}
/* --- Spickzettel: Du suchst … → Tipp ein … → Lies ab … --- */
const GG_SHEET=[
 ['Funktion eingeben','f(x)=0.08x^3-0.96x^2+3.3x','Der Graph erscheint. Dezimalzahlen mit Punkt, Hochzahl mit ^.',null],
 ['Funktionswert bei x = 3','f(3)','eine Zahl: der y-Wert bei x = 3',['f(3)']],
 ['Ableitungsfunktion','Ableitung(f)',"f'(x) = …",['Ableitung(f)']],
 ['Steigung / momentane Änderungsrate bei x = 2',"f'(2)",'eine Zahl: die Steigung genau bei x = 2',["f'(2)"]],
 ['Mittlere Änderungsrate in [1; 5]','(f(5)-f(1))/(5-1)','eine Zahl: Änderung im Schnitt pro 1 x-Einheit',['(f(5)-f(1))/(5-1)']],
 ['Absolute Änderung von x = 1 bis 5','f(5)-f(1)','eine Zahl (mit der Einheit von f)',['f(5)-f(1)']],
 ['Relative Änderung von x = 1 bis 5','(f(5)-f(1))/f(1)','eine Zahl; mal 100 = Prozent',['(f(5)-f(1))/f(1)']],
 ['Nullstellen','Nullstelle(f)','Punkte auf der x-Achse: der x-Wert ist die Nullstelle',['Nullstelle(f)']],
 ['Hoch- und Tiefpunkte','Extremum(f)','Punkte; darunter steht Hoch- oder Tiefpunkt',['Extremum(f)']],
 ['Wendepunkt','Wendepunkt(f)','der Punkt, an dem die Krümmung wechselt',['Wendepunkt(f)']],
 ['Wo steigt f?',"Löse(f'(x)>0)",'x-Bereiche, in denen f steigt',["Löse(f'(x)>0)"]],
 ['Krümmung bei x = 2',"f''(2)",'plus = positiv gekrümmt ☺, minus = negativ gekrümmt ☹',["f''(2)"]],
 ['Tangente bei x = 2','Tangente(2, f)','die Gerade y = k·x + d',['Tangente(2, f)']],
 ['Wann ist f(x) = 5?','Löse(f(x)=5)','eine Liste mit allen x-Werten',['Löse(f(x)=5)']],
 ['Schnittpunkt mit einer zweiten Funktion','g(x)=2, dann Schnittpunkt(f, g)','die Schnittpunkte als Punkte',['g(x)=2','Schnittpunkt(f, g)']],
 ['Größter Wert zwischen x = 0 und 10','Max(f, 0, 10)','der Punkt mit dem größten y-Wert (Ränder zählen mit)',['Max(f, 0, 10)']],
 ['Weg → Geschwindigkeit → Beschleunigung',"s(x)=5x^2, dann s'(3) und s''(3)","s'(3) = Geschwindigkeit, s''(3) = Beschleunigung (in GeoGebra x statt t)",['s(x)=5x^2',"s'(3)","s''(3)"]],
 ['Fläche unter dem Graphen','Integral(f, 0, 4)','eine Zahl, die Fläche wird eingefärbt',['Integral(f, 0, 4)']]
];
function ggCode(s){return s.split(', dann ').map(x=>x.split(' und ').map(y=>`<code class="ggc">${esc(y)}</code>`).join(' und ')).join(', dann ')}
function ggSheetHTML(mode){if(mode==='form')return `<section class="ggForm"><h4>GeoGebra-Befehle für die SA</h4>${GG_SHEET.map(([w,c,r])=>`<p><b>${esc(w)}:</b> ${ggCode(c)} <small>→ ${esc(r)}</small></p>`).join('')}</section>`;
 return `<div class="ggS">${GG_SHEET.map(([w,c,r,run])=>`<div class="r"><span class="w"><small>Du suchst</small> <b>${esc(w)}</b></span><span><small>Tipp ein</small> ${ggCode(c)}</span><span><small>Lies ab</small> ${esc(r)}</span>${run?(mode==='chat'?`<button data-bgg="${esc(run.join('||'))}" title="Direkt in GeoGebra eintragen" aria-label="${esc(w)} direkt in GeoGebra eintragen">▶</button>`:`<button data-ggrun="${esc(run.join('||'))}" aria-label="${esc(w)} ausprobieren">▶ Ausprobieren</button>`):'<span></span>'}</div>`).join('')}</div>`}
/* --- Mathe-Bot: GeoGebra-Befehls-Übersetzer --- */
const GG_ASK=/geo ?gebra|gegebra|geogebr|\bggb\b|befehl|eintipp|ein ?tippen|was (muss|soll) ich (da |hier |dort )?(eingeben|eintippen|eintragen)|technologie|\bcas\b|(mit|am|im) (rechner|taschenrechner|plotter) (lösen|machen|rechnen)/;
function ggParams(low){const N='-?\\d+(?:[.,]\\d+)?',n=s=>+String(s).replace(',','.');let x0=null,iv=null,val=null,m;
 if((m=low.match(new RegExp('\\[\\s*('+N+')\\s*[;|]\\s*('+N+')\\s*\\]')))||(m=low.match(/\[\s*(-?\d+)\s*,\s*(-?\d+)\s*\]/))||(m=low.match(new RegExp('(?:von|zwischen)\\s+(?:[xt]\\s*=\\s*)?('+N+')\\s+(?:bis|und)\\s+(?:[xt]\\s*=\\s*)?('+N+')'))))iv=[n(m[1]),n(m[2])];
 if((m=low.match(new RegExp('(?:bei|an der stelle|stelle|zeitpunkt|nach|[xt]_?0\\s*=)\\s*(?:[xt]\\s*=\\s*)?('+N+')'))))x0=n(m[1]);
 if((m=low.match(new RegExp('f\\(x\\)\\s*=\\s*('+N+')\\s*\\??\\s*$')))||(m=low.match(new RegExp('(?:wert|höhe|gleich|erreicht|den wert)\\s*(?:von\\s*)?('+N+')'))))val=n(m[1]);
 return{x0,iv,val}}
function ggPlan(k,fs,low,q){const {x0:X,iv,val}=ggParams(low);const x0=X??2,[a,b]=iv||[1,5],v=val??5;const weg=k==='weg';const F=fs||(weg?'5x^2':'x^3-6x^2+9x+1');
 const T={abs:['Absolute Änderung',[`f(${b})-f(${a})`],`Die Zahl ist die absolute Änderung von x = ${a} bis x = ${b} (mit der Einheit von f).`],
  rel:['Relative Änderung',[`(f(${b})-f(${a}))/f(${a})`],'Die Zahl mal 100 ergibt die Änderung in Prozent.'],
  dq:['Mittlere Änderungsrate',[`(f(${b})-f(${a}))/(${b}-${a})`],`Die Zahl ist die mittlere Änderungsrate in [${a}; ${b}]: So viel ändert sich f im Schnitt pro 1 x-Einheit.`],
  mom:['Momentane Änderungsrate',[`f'(${x0})`],`Die Zahl ist die Steigung genau bei x = ${x0}, also die momentane Änderungsrate.`],
  abl:['Ableitung',['Ableitung(f)'],"Das ist f'(x). Danach liefert f'(2) die Steigung an der Stelle 2."],
  tan:['Tangente',[`Tangente(${x0}, f)`],'Das ist die Tangente y = k·x + d. k ist die Steigung, d ist der Schnittpunkt mit der y-Achse.'],
  extrem:['Hoch- und Tiefpunkte',['Extremum(f)'],"Das sind die Hoch- und Tiefpunkte; unter jedem Punkt steht, welcher es ist. Zur Kontrolle f''(x-Wert) eintippen: minus = Hochpunkt, plus = Tiefpunkt."],
  wende:['Wendepunkt',['Wendepunkt(f)'],'Das ist der Wendepunkt: Dort wechselt die Krümmung.'],
  mono:['Monotonie (wo steigt f?)',['Extremum(f)',"Löse(f'(x)>0)"],'Die Liste zeigt die x-Bereiche, in denen f steigt. Dazwischen fällt f. Die Grenzen sind die Extremstellen.'],
  kruem:['Krümmung',[`f''(${x0})`],'Plus → positiv gekrümmt ☺ (Linkskurve), minus → negativ gekrümmt ☹ (Rechtskurve).'],
  nst:['Nullstellen',['Nullstelle(f)'],'Diese Punkte liegen auf der x-Achse. Der x-Wert ist jeweils eine Nullstelle.'],
  schnitt:['Schnittpunkte',['g(x)=2','Schnittpunkt(f, g)'],'Zuerst die zweite Funktion als g(x)=… eintippen (hier als Beispiel g(x)=2). Dann zeigt GeoGebra die Schnittpunkte.'],
  loes:[`Wann ist f(x) = ${v}?`,[`Löse(f(x)=${v})`],`Die Liste zeigt alle x-Werte, an denen f den Wert ${v} hat.`],
  wert:['Funktionswert',[`f(${x0})`],`Die Zahl ist der y-Wert bei x = ${x0}.`],
  global:['Größter und kleinster Wert',[`Max(f, ${a}, ${b})`,`Min(f, ${a}, ${b})`],`Das sind der größte und der kleinste Wert zwischen x = ${a} und x = ${b}; die Ränder zählen mit.`],
  integ:['Integral (Fläche)',[`Integral(f, ${a}, ${b})`],'Die Zahl ist das Integral. GeoGebra färbt die Fläche ein.'],
  weg:['Geschwindigkeit und Beschleunigung',[`s'(${x0})`,`s''(${x0})`],`s'(${x0}) ist die Geschwindigkeit, s''(${x0}) die Beschleunigung nach ${x0} Zeiteinheiten. In GeoGebra heißt die Variable x statt t.`],
  int:['Interpretieren mit GeoGebra',[`f'(${x0})`],'GeoGebra rechnet nur die Zahl aus. Den Satz schreibst du selbst: Wann? Was? Wie viel mit Einheit? Im Mittel oder momentan?']};
 if(k==='quad'){const m=String(q).replace(/−/g,'-').match(/([-+*/^().,\dx\s]*x[-+*/^().,\dx\s]*=[-+*/^().,\dx\s]+)/);const eq=m?m[1].trim().replace(/(\d),(\d)/g,'$1.$2'):'x^2-4x=0';return{t:'Gleichung lösen',lines:[`Löse(${eq})`],read:'Die Liste zeigt alle Lösungen der Gleichung.',ex:!m}}
 const e=T[k]||T.mom;return{t:e[0],lines:[`${weg?'s':'f'}(x)=${F}`,...e[1]],read:e[2],ex:!fs}}
function ggBotTopic(low){if(/tangente/.test(low))return 'tan';if(/wendepunkt|wendestelle/.test(low))return 'wende';if(/nullstell|x-achse schneid/.test(low))return 'nst';
 if(/lös|gleichung/.test(low)&&/x[^=]*=[^=]*\d|\d[^=]*=[^=]*x/.test(low)&&!/f\(x\)\s*=/.test(low))return 'quad';if(/schnittpunkt|schneiden sich|schnitt mit/.test(low))return 'schnitt';if(/integral|fläche/.test(low))return 'integ';
 if(/(größt|kleinst|maximal|minimal|höchst)\w* wert|max\(|min\(/.test(low)&&/\[|zwischen|von .* bis|intervall|rand/.test(low))return 'global';
 if(/wann (ist|hat|erreicht)|den wert \d|erreicht .*\d|f\(x\)\s*=\s*-?\d+(?:[.,]\d+)?\s*\??\s*$/.test(low)&&!/steig|fällt|änderung/.test(low))return 'loes';if(/funktionswert|wert (bei|an)|f\(\d/.test(low))return 'wert';
 if(/steigt|fällt|monoton/.test(low))return 'mono';const t=topicOf(low);if(t==='global')return 'global';if(t==='hoeher')return 'abl';return t?bKey(t)||(t==='quad'?'quad':null):null}
function ggBot(q,low){const all=/alle befehle|welche (geogebra-?)?befehle|übersicht|liste|spickzettel|für die sa\b/.test(low);let k=all?null:ggBotTopic(low);let fs=null;const g=grabFn(q);if(g&&!/^\s*x\s*$/.test(g.f))fs=g.f;
 const r=ctx&&ctx.ref;if(!all&&r&&(!k||!fs)){const t=r.t||r.task,p=r.part||(r.cur?{q:r.cur.q,steps:r.cur.steps||[]}:null);if(!k)k=bTopic(p?strip(p.q||'')+' '+(t?t.t:''):'',t?t.t+' '+((t.parts||[]).map(x=>strip(x.q||'')).join(' ')):'');
  if(!fs){const tc=s=>strip(s||'').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'($1)/($2)').replace(/\{,\}/g,',').replace(/\\cdot/g,'*').replace(/\\(,|;|!|left|right)/g,'').replace(/\\[a-zA-Z]+/g,' ').replace(/[{}]/g,'');const gg=(p&&grabFn(tc(p.q)))||(t&&t.q&&grabFn(tc(t.q)))||null;if(gg)fs=gg.f}}
 if(!k)return `<p><b>🖥️ GeoGebra-Spickzettel für die SA</b></p><p>Immer zuerst die Funktion eintippen, z. B. <code class="ggc">f(x)=0.5x^3-2x</code>. Dann suchst du dir unten aus, was gefragt ist. Mit ▶ trage ich den Befehl direkt in GeoGebra ein.</p>${ggSheetHTML('chat')}<p><small>Frag mich auch gezielt, z. B. „Wie finde ich Hochpunkte in GeoGebra?“ oder „Welchen Befehl brauche ich für die Tangente bei x = 3?“</small></p>`;
 let P=ggPlan(k,fs,low,q);let res=ggTry(P.lines);if(fs&&typeof res[0]==='string'){P=ggPlan(k,null,low,q);res=ggTry(P.lines)}const shown=res.map((x,i)=>({x,i})).filter(o=>!(i0=>/^[fs]\(x\)=/.test(P.lines[i0]))(o.i));
 const out=shown.map(({x})=>typeof x==='string'?esc(x):x.map(o=>esc(ggShow(o))+(o.cap&&o.t==='pt'?` <small>(${esc(o.cap)})</small>`:'')).join(', ')).join(' · ');
 const steps=P.lines.map((l,i)=>`<li><span>Schritt ${i+1}</span>${/^[fsg]\(x\)=/.test(l)?(i===0?'Funktion eintippen':'Zweite Funktion eintippen'):'Befehl eintippen'}: <code class="ggc">${esc(l)}</code></li>`).join('');
 return `<p><b>🖥️ ${esc(P.t)} in GeoGebra</b></p><ol class="zeroSteps">${steps}<li><span>Schritt ${P.lines.length+1}</span>GeoGebra zeigt: <b>${out||'–'}</b><br>${esc(P.read)}</li></ol>${P.ex?'<p><small>Das ist eine Beispiel-Funktion. Tipp statt dessen deine Funktion aus der Angabe ein.</small></p>':''}<p>💡 In GeoGebra: Dezimalzahlen mit <b>Punkt</b> (0.5), Hochzahl mit <b>^</b>, Malpunkt darfst du weglassen (3x).</p>${trapHTML('tech',1)}<div class="bRow"><button data-bgg="${esc(P.lines.join('||'))}">▶ Direkt in GeoGebra eintragen</button><button data-bq="Welche GeoGebra-Befehle brauche ich für die SA?">📋 Alle Befehle</button></div>`}

/* --- GeoGebra-Ergebnis erklären (lokal) --- */
const GG_WHY=[
 [/^extremum|^max|^min/i,'Hoch- und Tiefpunkte','Die Punkte sind die <b>Hoch- und Tiefpunkte</b>: x ist die Stelle, y der Funktionswert dort.','H(x | y) bzw. T(x | y) angeben. Begründung: f′(x) = 0 und f″(x) < 0 (Hochpunkt) bzw. > 0 (Tiefpunkt).','extrem'],
 [/^wendepunkt/i,'Wendepunkt','Der <b>Wendepunkt</b> ist die Stelle, an der sich die Krümmung ändert. Dort ist die Steigung am größten oder am kleinsten.','W(x | y) angeben. Begründung: f″(x) = 0. Im Sachzusammenhang: „Hier steigt/fällt es am stärksten.“','wende'],
 [/^nullstelle/i,'Nullstellen','<b>Nullstellen</b>: Hier schneidet der Graph die x-Achse, also f(x) = 0.','x-Werte angeben (meist auf 2 Nachkommastellen). Im Sachzusammenhang: „Nach … ist der Wert 0.“','quad'],
 [/^tangente/i,'Tangente','Die <b>Tangente</b> ist die Gerade, die den Graphen an dieser Stelle berührt. Ihre Steigung k ist f′ an dieser Stelle.','Tangentengleichung y = k·x + d hinschreiben. k = f′(x₀) ist die momentane Änderungsrate.','tan'],
 [/^ableitung|^\w+'+\s*\(\s*x\s*\)/i,'Ableitung','Das ist die <b>Ableitungsfunktion</b>: Sie sagt dir für jedes x, wie steil f dort ist.','Ableitung hinschreiben, dann die gesuchte Stelle einsetzen.','abl'],
 [/^\w+'+\s*\(\s*-?\d/i,'Steigung an einer Stelle','Der Wert ist die <b>momentane Änderungsrate</b> (Steigung der Tangente) genau an dieser Stelle.','„Zum Zeitpunkt … ändert sich … momentan um … (Einheit) pro (Einheit).“','mom'],
 [/^steigung/i,'Steigung','Das ist die <b>Steigung</b> der Geraden bzw. Tangente.','k = … angeben, mit Einheit „pro …“.','mom'],
 [/^\(\s*\w\(/,'Mittlere Änderungsrate','Das ist die <b>mittlere Änderungsrate</b> (Differenzenquotient): durchschnittliche Änderung pro 1 Einheit im Intervall.','„Im Zeitraum … ändert sich … im Mittel um … pro …“','dq'],
 [/^schnittpunkt/i,'Schnittpunkte','Hier treffen sich die beiden Graphen: gleiche x- und y-Werte.','Punkt(e) S(x | y) angeben und im Sachzusammenhang deuten.','quad'],
 [/^n?löse/i,'Gleichung gelöst','Das sind die <b>Lösungen</b> der Gleichung.','Nur passende Lösungen nehmen (z. B. Zeit ≥ 0) und Antwortsatz schreiben.','quad'],
 [/^integral/i,'Integral','Das Integral ist für diese Schularbeit kein Stoff. Es zeigt die Fläche unter dem Graphen.','In dieser SA nicht nötig.',null]];
function ggWhy(at){const e=GGE[+at];if(!e)return;const row=document.querySelector(`#ggList [data-gged="${+at}"]`);const it=row&&row.closest('.ggItem');const res=it?it.innerText.replace(/[×]/g,'').split(e.i).join('').replace(/\s*\n\s*/g,' · ').replace(/(\s*·\s*)+$/,'').replace(/^(\s*·\s*)+/,'').trim():'';
 const src=e.i.replace(/^\s*[A-Za-z]\w*\s*[:=]\s*(?=[A-ZÄÖÜa-zäöü]+\s*\(|\()/,'');const w=GG_WHY.find(([r])=>r.test(src.trim()));
 openBot();addBot(`<p><b>Deine Eingabe:</b> <code class="ggc">${esc(e.i)}</code></p>${res?`<div class="bQ"><small>GeoGebra zeigt:</small><br>${esc(res)}</div>`:''}${w?`<p><b>Was bedeutet das?</b> ${w[2]}</p><p><b>So schreibst du es in der SA auf:</b> ${w[3]}</p>${w[4]&&FALLEN[w[4]]?trapHTML(w[4],1):''}`:`<p>Das ist ein eigenes Objekt in deiner Algebra-Liste. Frag mich gern konkret, z. B. „Wie finde ich den Hochpunkt in GeoGebra?“.</p>`}<div class="bRow"><button data-bq="Welche GeoGebra-Befehle brauche ich für die SA?">📋 Alle Befehle</button>${w&&w[4]&&BASE[w[4]]?`<button data-bzero="${w[4]}">🧱 Thema erklären</button><button data-plvl="${w[4]}|m">🟡 Übungsaufgabe</button>`:''}</div>`)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ggwhy],[data-ggchip]');if(!b)return;
 if(b.dataset.ggwhy!=null)return ggWhy(b.dataset.ggwhy);const inp=document.getElementById('ggIn');if(!inp)return;inp.value=b.dataset.ggchip;ggSubmit()});
/* ---------- Werkzeuge: Plotter + Taschenrechner ---------- */
const PRESETS=[['eigene',''],['Musterbsp. S. 34','0.08x^3-0.96x^2+3.3x'],['2.38 a','-0.06x^3+0.2x^2+x+3'],['2.38 b','3/64x^3-9/16x^2+15'],['2.38 c','3x^3-5x^2+3'],['2.38 d','x^3+6x+10'],['2.38 e','-0.5x^3+6x^2-22.5x+35'],['2.48 Hochwasser','0.3x^4-4.5x^3+15x^2'],['2.50 Bungee','4/81*(x^5-15x^4+60x^3)'],['2.28 Ampeln','-1/64x^3+15/16x^2'],['1.33 Drohne','-0.00097x^4+0.06x^3-1.203x^2+7.96x+10'],['2.46 Hubschrauber','-1/600x^3+13/80x^2'],['U-Bahn','-1/180x^3+1/2x^2'],['1.07 b','10-x-sin(x^2/10)']];
let P={expr:store.get('pexpr','0.08x^3-0.96x^2+3.3x'),x0:-2,x1:9,y0:-3,y1:8,show:{d1:false,d2:false,tan:true,sec:false},tx:2,sa:1,sb:6};
let pc=null;
function viewTools(){
 render(`<section class="band"><div class="wrap"><h2>Taschenrechner &amp; Funktionsplotter</h2>
 <p class="lead" style="font-size:17px">Funktioniert wie GeoGebra: In der Liste stehen deine Funktion und die <b>Eingabe-Zeile</b> für echte GeoGebra-Befehle, daneben (am Handy darüber) der Graph. Was du hier lernst, tippst du in der SA genauso ins echte <a href="https://www.geogebra.org/calculator" target="_blank" rel="noopener">GeoGebra</a>.</p>
 <div class="ggHow"><ol><li><span>1</span><div><b>Funktion eingeben</b><small>z. B. <code class="ggc">f(x)=0.5x^3-2x</code> (Punkt statt Komma)</small></div></li><li><span>2</span><div><b>Befehl eintippen</b><small>oder unten antippen, z. B. <code class="ggc">Extremum(f)</code></small></div></li><li><span>3</span><div><b>Ergebnis ablesen</b><small>in der Liste links, dann „💬 Was bedeutet das?“</small></div></li></ol>
 <div class="ggBotTip"><b>🤖 Mit dem Mathe-Bot:</b> Frag ihn einfach, was du suchst, z. B. „Wie finde ich den Hochpunkt?“. Er sagt dir den genauen Befehl, und mit <b>▶ Direkt in GeoGebra eintragen</b> landet er hier in der Eingabe-Zeile. <button data-askq="Wie benutze ich GeoGebra für die SA? Erklär mir die wichtigsten Befehle." class="ghost">💬 Bot fragen</button></div></div>
 <div class="tools gg" style="margin-top:16px"><div class="card ggCard">
  <div class="ggHead"><select id="ppre" aria-label="Beispiel aus dem Buch">${PRESETS.map((p,i)=>`<option value="${i}">${esc(p[0])}</option>`).join('')}</select><button id="pfit">Ansicht anpassen</button><button id="ggReset" title="Eigene Eingaben löschen, Standardfunktion und Standardansicht">↺ Zurücksetzen</button><button id="ggHelp">💬 Welcher Befehl?</button><button id="pgg" class="ghost">f kopieren</button><span id="pggok" class="ggok"></span></div>
  <div class="ggMain">
   <div class="alg" id="alg">
    <div class="ai"><button class="vis" data-vis="f" style="--c:var(--c1)" aria-label="f ein- oder ausblenden"></button><label class="ain"><span>f(x) =</span><input id="pin" value="${esc(P.expr)}" spellcheck="false" autocomplete="off"></label></div>
    <div class="fb" id="perr"></div>
    <div id="ggList"></div>
    <div class="ai ggIn"><span class="ggPlus" aria-hidden="true">+</span><div class="ggBox"><input id="ggIn" placeholder="Eingabe …  z. B. Extremum(f)" aria-label="GeoGebra-Eingabe" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" role="combobox" aria-autocomplete="list" aria-controls="ggAc" aria-expanded="false"><ul id="ggAc" class="ggAc" role="listbox" hidden></ul></div></div>
    <div class="fb" id="ggMsg" aria-live="polite"></div>
    <div class="ggChips" aria-label="Ein-Klick-Befehle"><span>Antippen:</span>${[["f'(x)","Ableitung"],['Extremum(f)','Hoch/Tief'],['Wendepunkt(f)','Wendepunkt'],['Nullstellen(f)','Nullstellen'],['Tangente(2, f)','Tangente'],["f'(2)",'Steigung bei 2'],['(f(5)-f(1))/(5-1)','mittlere Änd.']].map(([c,t])=>`<button data-ggchip="${esc(c)}" title="${esc(t)}"><code>${esc(c)}</code></button>`).join('')}</div>
    <div class="ai"><button class="vis" data-vis="d1" style="--c:var(--c2)" aria-label="f′ ein- oder ausblenden"></button><span class="aval">f′(x) = <span id="ad1"></span></span></div>
    <div class="ai"><button class="vis" data-vis="d2" style="--c:var(--c3)" aria-label="f″ ein- oder ausblenden"></button><span class="aval">f″(x) = <span id="ad2"></span></span></div>
    <div class="ai"><button class="vis" data-vis="tan" style="--c:var(--o)" aria-label="Tangente ein- oder ausblenden"></button><span class="aval" id="atan"></span></div>
    <div class="ai sub" id="ptan"><label>x₀<input type="range" id="rtx" step="0.01"></label></div>
    <div class="ai"><button class="vis" data-vis="sec" style="--c:var(--v)" aria-label="Sekante ein- oder ausblenden"></button><span class="aval" id="asec"></span></div>
    <div class="ai sub" id="psec"><label>a<input type="range" id="rsa" step="0.05"></label><label>b<input type="range" id="rsb" step="0.05"></label></div>
    <div class="aiHead">Besondere Punkte (sichtbarer Bereich)</div>
    <ul class="apts" id="plist"></ul>
   </div>
   <div class="plotWrap" id="pw"><canvas id="pcv"></canvas><div class="zoomBtns"><button id="zin" aria-label="Hineinzoomen">+</button><button id="zout" aria-label="Herauszoomen">−</button><button id="zhome" aria-label="Ansicht anpassen" title="Ansicht anpassen">⌂</button></div><div class="info" id="pinfo">ziehen = verschieben</div></div>
  </div>
  <p class="ggHint">Die orangen Punkte (Tangente) und violetten Punkte (Sekante) kannst du direkt im Graphen ziehen. Mausrad oder zwei Finger: zoomen. Eine eigene Zeile antippen = bearbeiten, × = löschen, ↑ = letzte Eingabe.</p>
 </div>
 <details class="card ggSheet"><summary>📋 GeoGebra-Befehle für die SA: Du suchst … → Tipp ein … → Lies ab …</summary>${ggSheetHTML('page')}</details>
 <div class="card"><div class="subtabs" id="ctabs">${['Rechner',"f′(a)",'Gleichung lösen','Wertetabelle'].map((t,i)=>`<button data-ct="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div><div id="cbody"></div></div></div></div></section>`);
 initPlot();calcTab(0);$$('[data-ct]',view).forEach(b=>b.onclick=()=>{$$('[data-ct]',view).forEach(x=>x.classList.toggle('on',x===b));calcTab(+b.dataset.ct)})}
function compileF(s){const ex=normExpr(s);const node=math.parse(ex);const c=node.compile();const f=x=>{try{const v=c.evaluate({x,e:Math.E,pi:Math.PI});return typeof v==='number'?v:NaN}catch(e){return NaN}};let d1=null,d2=null,t1='',t2='';
 try{const n1=math.derivative(node,'x');t1=pretty(n1);const c1=n1.compile();d1=x=>{try{return c1.evaluate({x})}catch(e){return NaN}};const n2=math.derivative(n1,'x');t2=pretty(n2);const c2=n2.compile();d2=x=>{try{return c2.evaluate({x})}catch(e){return NaN}}}catch(e){d1=x=>dnum(f,x);d2=x=>dnum(d1,x)}
 if(!isFinite(f(0.37))&&!isFinite(f(1.3)))throw new Error('x');return{f,d1,d2,t1,t2}}
function pretty(n){let s;try{s=math.rationalize(n).toString({implicit:'hide'})}catch(e){try{s=math.simplify(n).toString({implicit:'hide'})}catch(e2){s=n.toString()}}
 return s.replace(/\d+\.\d+/g,v=>String(+(+v).toPrecision(6)).replace('.',',')).replace(/ \^ /g,'^').replace(/ \* /g,'·').replace(/\+ -/g,'- ').replace(/-/g,'−')}
function roots(g,a,b,n=1600){const r=[];let px=a,pv=g(a);for(let i=1;i<=n;i++){const x=a+(b-a)*i/n,v=g(x);if(isFinite(pv)&&isFinite(v)){if(pv===0)r.push(px);else if(pv*v<0){let lo=px,hi=x,fl=pv;for(let k=0;k<60;k++){const m=(lo+hi)/2,fm=g(m);if(fl*fm<=0)hi=m;else{lo=m;fl=fm}}const z=(lo+hi)/2;if(Math.abs(g(z))<1e-4*(1+Math.abs(pv)+Math.abs(v)))r.push(z)}}px=x;pv=v}return r}
function initPlot(){const cv=$('#pcv'),pw=$('#pw'),ctx2=cv.getContext('2d');let F=null,hover=null,drag=null;
 if(P.show.f===undefined)P.show.f=true;
 const setExpr=s=>{try{F=compileF(s);P.expr=s;store.set('pexpr',s);$('#perr').textContent='';$('#ad1').textContent=F.t1||'–';$('#ad2').textContent=F.t2||'–'}catch(e){$('#perr').className='fb bad';$('#perr').textContent='Diese Eingabe verstehe ich nicht. Beispiel: 0.5x^3-2x+1 (Punkt statt Komma, ^ für Hochzahl)'}};
 setExpr(P.expr);
 function col(n){const d=document.createElement('span');d.style.color=`var(${n})`;document.body.appendChild(d);const c=getComputedStyle(d).color;d.remove();return c}
 const lin=(k,d)=>`y = ${Math.abs(k)<5e-5?'':fmt(k,4)+'x'}${Math.abs(d)<5e-5?(Math.abs(k)<5e-5?'0':''):(Math.abs(k)<5e-5?fmt(d,4):(d<0?' − ':' + ')+fmt(Math.abs(d),4))}`;
 function fit(){if(!F)return;let lo=1e9,hi=-1e9;for(let i=0;i<=200;i++){const y=F.f(P.x0+(P.x1-P.x0)*i/200);if(isFinite(y)){lo=Math.min(lo,y);hi=Math.max(hi,y)}}if(lo>hi)return;const p=(hi-lo)*.15+.5;P.y0=lo-p;P.y1=hi+p;draw()}
 function sliders(){const a=$('#rtx'),sa=$('#rsa'),sb=$('#rsb');[a,sa,sb].forEach(r=>{r.min=P.x0;r.max=P.x1});a.value=P.tx;sa.value=P.sa;sb.value=P.sb}
 const scr=()=>{const W=pw.clientWidth,H=pw.clientHeight;return{W,H,X:x=>(x-P.x0)/(P.x1-P.x0)*W,Y:y=>(P.y1-y)/(P.y1-P.y0)*H}};
 function syncVis(){$$('#alg .vis').forEach(b=>{const on=!!P.show[b.dataset.vis];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('#ptan').classList.toggle('hide',!P.show.tan);$('#psec').classList.toggle('hide',!P.show.sec)}
 function draw(){if(!pw.isConnected){ro.disconnect();return}const {W,H,X,Y}=scr(),dpr=devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;const c=ctx2;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  const sx=niceStep(P.x1-P.x0,W,70),sy=niceStep(P.y1-P.y0,H,50);
  // Gitter wie GeoGebra: feines Nebengitter + Hauptgitter
  c.lineWidth=1;c.strokeStyle=col('--grid');c.globalAlpha=.55;c.beginPath();for(let v=Math.ceil(P.x0/(sx/5))*(sx/5);v<=P.x1;v+=sx/5){const px=Math.round(X(v))+.5;c.moveTo(px,0);c.lineTo(px,H)}for(let v=Math.ceil(P.y0/(sy/5))*(sy/5);v<=P.y1;v+=sy/5){const py=Math.round(Y(v))+.5;c.moveTo(0,py);c.lineTo(W,py)}c.stroke();c.globalAlpha=1;
  c.strokeStyle=col('--line');c.beginPath();for(let v=Math.ceil(P.x0/sx)*sx;v<=P.x1;v+=sx){const px=Math.round(X(v))+.5;c.moveTo(px,0);c.lineTo(px,H)}for(let v=Math.ceil(P.y0/sy)*sy;v<=P.y1;v+=sy){const py=Math.round(Y(v))+.5;c.moveTo(0,py);c.lineTo(W,py)}c.stroke();
  // Achsen mit Pfeilen
  const ink=col('--ink'),ay=Math.min(H-1,Math.max(0,Y(0))),axx=Math.min(W-1,Math.max(0,X(0)));c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=1.4;c.beginPath();c.moveTo(0,ay);c.lineTo(W-2,ay);c.moveTo(axx,H);c.lineTo(axx,2);c.stroke();
  c.beginPath();c.moveTo(W-1,ay);c.lineTo(W-11,ay-5);c.lineTo(W-11,ay+5);c.closePath();c.fill();c.beginPath();c.moveTo(axx,1);c.lineTo(axx-5,11);c.lineTo(axx+5,11);c.closePath();c.fill();
  c.font='italic 15px "Source Sans 3",serif';c.textAlign='right';c.fillText('x',W-6,ay-9);c.textAlign='left';c.fillText('y',axx+9,15);
  c.font='12px "Source Sans 3",sans-serif';c.fillStyle=col('--soft');c.textAlign='center';for(let v=Math.ceil(P.x0/sx)*sx;v<=P.x1-sx*.4;v+=sx)if(Math.abs(v)>1e-9){c.fillText(fmt(v,3),X(v),Math.min(H-4,ay+15));c.fillRect(X(v)-.5,ay-3,1,6)}
  c.textAlign='right';for(let v=Math.ceil(P.y0/sy)*sy;v<=P.y1-sy*.4;v+=sy)if(Math.abs(v)>1e-9){c.fillText(fmt(v,3),Math.max(30,axx-6),Y(v)+4);c.fillRect(axx-3,Y(v)-.5,6,1)}
  if(axx>2&&axx<W-2&&ay>2&&ay<H-2){c.textAlign='right';c.fillText('0',axx-5,ay+15)}
  if(!F)return;
  const curve=(g,cl,w)=>{c.strokeStyle=cl;c.lineWidth=w;c.lineJoin='round';c.beginPath();let pen=false;for(let i=0;i<=W;i++){const x=P.x0+(P.x1-P.x0)*i/W,y=g(x);if(!isFinite(y)||Math.abs(Y(y))>4*H){pen=false;continue}pen?c.lineTo(i,Y(y)):c.moveTo(i,Y(y));pen=true}c.stroke()};
  const lbl=(t,x,y,cl)=>{c.font='bold 14px "Source Sans 3",sans-serif';c.textAlign='left';c.lineWidth=3;c.strokeStyle=col('--paper');c.strokeText(t,x,y);c.fillStyle=cl;c.fillText(t,x,y)};
  const nameAt=(g,name,cl)=>{const xs=P.x0+(P.x1-P.x0)*.86,ys=g(xs);if(isFinite(ys)&&Y(ys)>14&&Y(ys)<H-8)lbl(name,X(xs)+4,Y(ys)-8,cl)};
  if(P.show.d2){curve(F.d2,col('--c3'),2.2);nameAt(F.d2,'f″',col('--c3'))}
  if(P.show.d1){curve(F.d1,col('--c2'),2.2);nameAt(F.d1,'f′',col('--c2'))}
  if(P.show.f){curve(F.f,col('--c1'),3);nameAt(F.f,'f',col('--c1'))}
  const dot=(x,y,cl,r)=>{c.fillStyle=cl;c.strokeStyle=col('--paper');c.lineWidth=1.5;c.beginPath();c.arc(X(x),Y(y),r||5.5,0,7);c.fill();c.stroke()};
  if(P.show.tan){const x=P.tx,y=F.f(x),k=F.d1(x),d=y-k*x;c.strokeStyle=col('--o');c.lineWidth=2;c.beginPath();c.moveTo(0,Y(y+k*(P.x0-x)));c.lineTo(W,Y(y+k*(P.x1-x)));c.stroke();dot(x,y,col('--o'),6.5);lbl('A',X(x)+8,Y(y)+18,col('--o'));
   $('#atan').innerHTML=`t: ${lin(k,d)}<small>A = (${fmt(x,2)} | ${fmt(y,3)}), Steigung f′(${fmt(x,2)}) = ${fmt(k,4)}, Winkel ${fmt(Math.atan(k)*180/Math.PI,1)}°</small>`}else $('#atan').innerHTML='Tangente t';
  if(P.show.sec&&P.sa!==P.sb){const a=P.sa,b=P.sb,fa=F.f(a),fb=F.f(b),k=(fb-fa)/(b-a);c.strokeStyle=col('--v');c.lineWidth=2;c.setLineDash([8,5]);c.beginPath();c.moveTo(0,Y(fa+k*(P.x0-a)));c.lineTo(W,Y(fa+k*(P.x1-a)));c.stroke();c.setLineDash([]);dot(a,fa,col('--v'),6.5);dot(b,fb,col('--v'),6.5);lbl('B',X(a)+8,Y(fa)+18,col('--v'));lbl('C',X(b)+8,Y(fb)+18,col('--v'));
   $('#asec').innerHTML=`s: ${lin(k,fa-k*a)}<small>Δf/Δx = ${fmt(k,4)} in [${fmt(Math.min(a,b),2)}; ${fmt(Math.max(a,b),2)}], absolute Änderung ${fmt(fb-fa,4)}</small>`}else $('#asec').innerHTML='Sekante s';
  try{ggDraw({c,X,Y,W,H,curve,dot,lbl,nameAt,col})}catch(e){console.warn(e)}
  const items=[];if(P.show.f){roots(F.f,P.x0,P.x1).forEach(x=>items.push(['N',x,0,'Nullstelle']));
  roots(F.d1,P.x0,P.x1).forEach(x=>{const v=F.d2(x);items.push([v<0?'H':v>0?'T':'S',x,F.f(x),v<0?'Hochpunkt':v>0?'Tiefpunkt':'Sattelpunkt'])});
  roots(F.d2,P.x0,P.x1).forEach(x=>items.push(['W',x,F.f(x),'Wendepunkt']))}
  const cnt={};items.forEach(it=>{cnt[it[0]]=(cnt[it[0]]||0)+1});const seen={};items.forEach(it=>{if(cnt[it[0]]>1){seen[it[0]]=(seen[it[0]]||0)+1;it[0]=it[0]+'_'+seen[it[0]]}});
  const pc=col('--ink');items.forEach(it=>{dot(it[1],it[2],pc,4.5);lbl(it[0].replace('_',''),X(it[1])+7,Y(it[2])-9,pc)});
  $('#plist').innerHTML=items.length?items.map(it=>{const [n,i]=it[0].split('_');return `<li><span class="pdot"></span><span><b>${n}${i?`<sub>${i}</sub>`:''}</b> = (${fmt(it[1],3)} | ${fmt(it[2],3)})<small>${it[3]}</small></span></li>`}).join(''):'<li class="none">Keine im sichtbaren Bereich. Verschiebe oder zoome den Graphen.</li>';
  if(hover!=null&&P.show.f&&!drag){const y=F.f(hover);if(isFinite(y)){dot(hover,y,col('--c1'),4);const t=`(${fmt(hover,2)} | ${fmt(y,3)})`,tx=Math.min(X(hover)+8,W-c.measureText(t).width-30);c.font='13px "JetBrains Mono",monospace';c.textAlign='left';c.lineWidth=3;c.strokeStyle=col('--paper');c.strokeText(t,tx,Y(y)-10);c.fillStyle=col('--c1');c.fillText(t,tx,Y(y)-10)}}}
 const ro=new ResizeObserver(draw);ro.observe(pw);
 $('#pin').addEventListener('input',e=>{setExpr(e.target.value);$('#ppre').value=0;draw()});
 $('#ppre').addEventListener('change',e=>{const p=PRESETS[+e.target.value];if(!p[1])return;$('#pin').value=p[1];setExpr(p[1]);const r={'2.48 Hochwasser':[-0.5,6],'2.50 Bungee':[-0.5,6.5],'2.28 Ampeln':[-2,42],'1.33 Drohne':[-1,31],'2.46 Hubschrauber':[-5,85],'U-Bahn':[-5,65],'1.07 b':[0,10],'2.38 b':[-6,12],'2.38 c':[-1.5,2.5],'2.38 d':[-3,3],'2.38 e':[0,8],'2.38 a':[-4,9]}[p[0]]||[-1,9];P.x0=r[0];P.x1=r[1];P.tx=(r[0]+r[1])/3;P.sa=r[0]+(r[1]-r[0])*.2;P.sb=r[0]+(r[1]-r[0])*.7;sliders();fit()});
 $$('#alg .vis').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.vis;P.show[k]=!P.show[k];syncVis();draw()}));syncVis();
 $('#rtx').addEventListener('input',e=>{P.tx=+e.target.value;draw()});$('#rsa').addEventListener('input',e=>{P.sa=+e.target.value;draw()});$('#rsb').addEventListener('input',e=>{P.sb=+e.target.value;draw()});
 $('#pfit').onclick=fit;$('#zhome').onclick=()=>{P.x0=-2;P.x1=9;sliders();fit()};
 const zoom=(f,cx,cy)=>{const mx=P.x0+(P.x1-P.x0)*cx,my=P.y1-(P.y1-P.y0)*cy;P.x0=mx-(mx-P.x0)*f;P.x1=mx+(P.x1-mx)*f;P.y0=my-(my-P.y0)*f;P.y1=my+(P.y1-my)*f;sliders();draw()};
 $('#zin').onclick=()=>zoom(.7,.5,.5);$('#zout').onclick=()=>zoom(1/.7,.5,.5);
 pw.addEventListener('wheel',e=>{e.preventDefault();const r=pw.getBoundingClientRect();zoom(e.deltaY>0?1.12:1/1.12,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});
 const ptrs=new Map();let last=null,pinch=null;
 const grab=(e)=>{if(!F)return null;const r=pw.getBoundingClientRect(),{X,Y}=scr(),mx=e.clientX-r.left,my=e.clientY-r.top,near=(x)=>Math.hypot(X(x)-mx,Y(F.f(x))-my)<(e.pointerType==='touch'?26:14);
  if(P.show.tan&&near(P.tx))return 'tx';if(P.show.sec&&near(P.sa))return 'sa';if(P.show.sec&&near(P.sb))return 'sb';return null};
 cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,[e.clientX,e.clientY]);last=[e.clientX,e.clientY];drag=ptrs.size===1?grab(e):null;cv.style.cursor=drag?'grabbing':'grabbing';if(ptrs.size===2){drag=null;const [a,b]=[...ptrs.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 cv.addEventListener('pointermove',e=>{const r=pw.getBoundingClientRect();const mx=P.x0+(P.x1-P.x0)*(e.clientX-r.left)/r.width;if(F)$('#pinfo').textContent=`x = ${fmt(mx,2)}   f(x) = ${fmt(F.f(mx),3)}`;
  if(!ptrs.has(e.pointerId)){if(e.pointerType==='mouse'){hover=mx;cv.style.cursor=grab(e)?'pointer':'grab';draw()}return}
  ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(pinch/d,((a[0]+b[0])/2-r.left)/r.width,((a[1]+b[1])/2-r.top)/r.height);pinch=d;return}
  if(drag){P[drag]=Math.min(P.x1,Math.max(P.x0,mx));const s={tx:'#rtx',sa:'#rsa',sb:'#rsb'}[drag];$(s).value=P[drag];draw();return}
  const dx=(e.clientX-last[0])/r.width*(P.x1-P.x0),dy=(e.clientY-last[1])/r.height*(P.y1-P.y0);P.x0-=dx;P.x1-=dx;P.y0+=dy;P.y1+=dy;last=[e.clientX,e.clientY];draw()});
 const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(ptrs.size===1)last=[...ptrs.values()][0];if(!ptrs.size){drag=null;cv.style.cursor='grab'}sliders()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('pointerleave',()=>{hover=null;draw()});
 $('#pgg').onclick=async()=>{try{await navigator.clipboard.writeText('f(x)='+normExpr(P.expr));$('#pggok').textContent='Kopiert. In GeoGebra einfügen, dann z. B. Extremum(f) eingeben.'}catch(e){$('#pggok').textContent='f(x)='+normExpr(P.expr)}};
 sliders();fit();ggInit(draw)}
let ans=0,deg=store.get('deg',false);const hist=[];
try{math.import({sinD:x=>Math.sin(x*Math.PI/180),cosD:x=>Math.cos(x*Math.PI/180),tanD:x=>Math.tan(x*Math.PI/180),asinD:x=>Math.asin(x)*180/Math.PI,acosD:x=>Math.acos(x)*180/Math.PI,atanD:x=>Math.atan(x)*180/Math.PI,ln:x=>Math.log(x)},{override:true})}catch(e){}
function calcPrep(s){s=normExpr(s).replace(/\bAns\b/gi,'ans').replace(/\blog\(/g,'log10(').replace(/π/g,'pi');if(deg)s=s.replace(/\b(a?(?:sin|cos|tan))\(/g,'$1D(');return s}
function calcTab(i){const b=$('#cbody');
 if(i===0){const keys=['7','8','9','÷','(','4','5','6','×',')','1','2','3','−','^','0',',','π','+','√(','sin(','cos(','tan(','ln(','e','x²','Ans','⌫','C','='];
  b.innerHTML=`<div class="calcDisp"><input id="cin" aria-label="Rechnung" spellcheck="false" autocomplete="off" placeholder="z. B. (6,13-4,44)/20"><div class="calcRes" id="cres">0</div><div class="cnote" id="cnote" aria-live="polite"></div></div>
  <div class="row" style="margin-bottom:8px;justify-content:space-between"><button id="cdeg" style="min-height:34px;font-size:13px">${deg?'DEG (Grad)':'RAD (Bogenmaß)'}</button><span style="font-size:13px;color:var(--soft)">Komma oder Punkt · Enter rechnet</span></div>
  <div class="keys">${keys.map(k=>`<button data-k="${k}" class="${k==='='?'eq':''}">${k}</button>`).join('')}</div><div class="hist" id="chist">${hist.map(h=>`<div>${esc(h)}</div>`).join('')}</div>`;
  const inp=$('#cin');const run=()=>{try{const v=math.evaluate(calcPrep(inp.value),{ans,pi:Math.PI,e:Math.E});if(typeof v!=='number')throw 0;ans=v;$('#cres').textContent=fmt(v,10);{const n=$('#cnote');if(n)n.innerHTML=/\b(a?sin|a?cos|a?tan)\s*\(/.test(inp.value)?`⚠️ Modus <b>${deg?'DEG (Grad)':'RAD (Bogenmaß)'}</b>: ${deg?'richtig für Winkel in Grad. Für Funktionen wie sin(x²/10) auf RAD stellen.':'richtig für Funktionen wie sin(x²/10). Für Winkel in Grad auf DEG stellen.'}`:''}hist.unshift(inp.value+' = '+fmt(v,10));if(hist.length>20)hist.pop();$('#chist').innerHTML=hist.map(h=>`<div>${esc(h)}</div>`).join('')}catch(e){$('#cres').textContent='Fehler'}};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')run()});
  $('#cdeg').onclick=()=>{deg=!deg;store.set('deg',deg);$('#cdeg').textContent=deg?'DEG (Grad)':'RAD (Bogenmaß)'};
  $$('[data-k]',b).forEach(k=>k.onclick=()=>{const v=k.dataset.k;if(v==='=')return run();if(v==='C'){inp.value='';$('#cres').textContent='0';return}if(v==='⌫'){inp.value=inp.value.slice(0,-1);return}inp.value+=({'x²':'^2','e':'e','Ans':'Ans'}[v]||v);if(!matchMedia('(pointer:coarse)').matches)inp.focus()});
  $('#chist').onclick=e=>{const d=e.target.closest('div div');if(d)inp.value=d.textContent.split(' = ')[0]}}
 if(i===1){b.innerHTML=`<p>Ableitung und Differentialquotient an einer Stelle (wie <code>f'(2)</code> in GeoGebra).</p><label>f(x) =<input id="dfx" style="width:100%" value="0.08x^3-0.96x^2+3.3x"></label><div class="row" style="margin-top:8px"><label>a =<input id="dfa" style="width:7em" value="2" inputmode="text"></label><button class="main" id="dgo">Berechnen</button></div><div id="dres" style="margin-top:10px"></div>`;
  $('#dgo').onclick=()=>{try{const F=compileF($('#dfx').value),a=parseNum($('#dfa').value);$('#dres').innerHTML=`f′(x) = <code>${esc(F.t1)}</code><br>f″(x) = <code>${esc(F.t2)}</code><br>f(${fmt(a)}) = <b>${fmt(F.f(a),6)}</b><br>f′(${fmt(a)}) = <b>${fmt(F.d1(a),6)}</b><br>f″(${fmt(a)}) = <b>${fmt(F.d2(a),6)}</b>`}catch(e){$('#dres').textContent='Eingabe prüfen (Punkt statt Komma, ^ für Hochzahl).'}}}
 if(i===2){b.innerHTML=`<p>Löst f(x) = g(x) numerisch im Intervall (z. B. f′(x) = 0 für Extremstellen).</p><label>linke Seite<input id="eql" style="width:100%" value="0.24x^2-1.92x+3.3"></label><label>rechte Seite<input id="eqr" style="width:100%" value="0"></label><div class="row" style="margin-top:8px"><label>von<input id="eqa" style="width:6em" value="-10" inputmode="text"></label><label>bis<input id="eqb" style="width:6em" value="10" inputmode="text"></label><button class="main" id="eqgo">Lösen</button></div><div id="eqres" style="margin-top:10px"></div>`;
  $('#eqgo').onclick=()=>{try{const L=compileF($('#eql').value).f,Rr=compileF($('#eqr').value||'0').f,a=parseNum($('#eqa').value),c=parseNum($('#eqb').value);const r=roots(x=>L(x)-Rr(x),a,c,4000);$('#eqres').innerHTML=r.length?r.map((x,k)=>`x<sub>${k+1}</sub> ≈ <b>${fmt(x,6)}</b>`).join('<br>'):'Keine Lösung in diesem Intervall gefunden.'}catch(e){$('#eqres').textContent='Eingabe prüfen.'}}}
 if(i===3){b.innerHTML=`<label>f(x) =<input id="wfx" style="width:100%" value="0.3x^4-4.5x^3+15x^2"></label><div class="row" style="margin-top:8px"><label>von<input id="wa" style="width:5em" value="0"></label><label>bis<input id="wb" style="width:5em" value="5"></label><label>Schritt<input id="ws" style="width:5em" value="0.5"></label><button class="main" id="wgo">Tabelle</button></div><div id="wres" class="tblwrap" style="margin-top:10px"></div>`;
  $('#wgo').onclick=()=>{try{const f=compileF($('#wfx').value).f,a=parseNum($('#wa').value),c=parseNum($('#wb').value),s=Math.abs(parseNum($('#ws').value));let r='';for(let x=a,n=0;x<=c+1e-9&&n<200;x+=s,n++)r+=`<tr><td>${fmt(x,4)}</td><td>${fmt(f(x),5)}</td></tr>`;$('#wres').innerHTML=`<table class="mt nums"><tr><th>x</th><th>f(x)</th></tr>${r}</table>`}catch(e){$('#wres').textContent='Eingabe prüfen.'}}}}
/* ---------- Claude-Zeichen: zu jedem Teil, Schritt, Kasten, jeder Karte fragen ---------- */
const SPARK='<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l1.7 6.4 5.5-3.7-3.7 5.5 6.4 1.7-6.4 1.7 3.7 5.5-5.5-3.7L12 22.2l-1.7-6.4-5.5 3.7 3.7-5.5L2.1 12.3l6.4-1.7-3.7-5.5 5.5 3.7z"/></svg>';
const askBtn=(attr,title)=>`<button class="askBtn" ${attr} title="${title}" aria-label="${title}">${SPARK}<span>Frag den Bot</span></button>`;
const stepHTML=(s,i)=>`<div class="step" data-si="${i}">${s}<button class="askStep" data-askstep title="Mathe-Bot erklärt dir diesen Schritt" aria-label="Mathe-Bot erklärt dir diesen Schritt">${SPARK}</button></div>`;
const QUICK={
 allg:['📅 Was lerne ich heute?|Was soll ich heute lernen?','🧱 Bei Null anfangen|Ich verstehe das nicht, fang bei Null an','🟢 Leichte Aufgabe|Gib mir eine ganz leichte Übungsaufgabe','📘 Beispiel zu Extrempunkten|Gib mir ein Beispiel zu Extrempunkten','∑ Formeln|Zeig mir die Formelsammlung','🖥️ GeoGebra-Befehle|Welche GeoGebra-Befehle brauche ich für die SA?','⚠️ Typische Fallen|Was sind typische Fehler bei der SA?','🟡 Mittlere Aufgabe|Gib mir eine mittlere Übungsaufgabe','🔴 Schwere Aufgabe|Gib mir eine schwere Übungsaufgabe','🃏 Lernkarte|Frag mich eine Lernkarte ab','🧮 Ableiten|leite 0,3x^4-4,5x^3+15x^2 ab','🎯 SA-Stoff|Was kommt zur Schularbeit?'],
 task:['💡 Erster Tipp|Gib mir einen Tipp','🪜 Ganze Lösung|Zeig mir die ganze Lösung','🔄 Neues Beispiel|Gib mir eine ähnliche Aufgabe','📚 Was muss ich können?|Was muss ich dafür können?'],
 chapter:['📝 Zusammenfassung|Fass das Kapitel zusammen','🔢 Beispiel mit Zahlen|Gib mir ein Beispiel mit Zahlen','🎯 Wie kommt das zur SA?|Wie kommt das bei der SA vor?','❓ Prüfungsfrage|Stell mir eine Prüfungsfrage dazu'],
 part:['💡 Erster Tipp|Gib mir nur einen Tipp, nicht die Lösung','🚀 Wie fange ich an?|Wie fange ich hier an?','🧭 Was muss ich machen?|Was muss ich da genau machen?','🪜 Schritt für Schritt|Erklär mir die Lösung Schritt für Schritt','🧱 Bei Null anfangen|Ich verstehe das nicht, fang bei Null an','❓ Warum so?|Warum rechnet man das so?','✍️ Antwortsatz|Wie schreibe ich den Antwortsatz?','🖥️ In GeoGebra?|Was muss ich hier in GeoGebra eingeben?','⚠️ Typische Fehler|Welche typischen Fehler passieren hier?','🔄 Neues Beispiel|Gib mir eine ähnliche Aufgabe','✅ Ergebnis prüfen|Prüf meinen Rechenweg'],
 step:['🤔 Einfacher erklären|Erklär mir diesen Schritt noch einfacher','🔢 Woher kommt die Zahl?|Woher kommt diese Zahl?','➡️ Nächster Schritt|Was ist der nächste Schritt?','✅ Ergebnis prüfen|Prüf meinen Rechenweg'],
 box:['🤔 Einfacher erklären|Erklär mir das einfacher','🔢 Beispiel mit Zahlen|Gib mir ein Beispiel mit Zahlen','🎯 Wie kommt das zur SA?|Wie kommt das bei der SA vor?','❓ Prüfungsfrage|Stell mir eine Prüfungsfrage dazu'],
 card:['🤔 Genauer erklären|Erklär mir diese Karte genauer','🔢 Beispiel dazu|Gib mir ein Beispiel dazu','🧠 Merkhilfe|Hast du eine Merkhilfe?','❓ Ähnliche Frage|Frag mich etwas Ähnliches ab'],
 sel:['🤔 Erklär mir das|Erklär mir das','🔢 Beispiel dazu|Gib mir ein Beispiel dazu','🎯 Wie kommt das zur SA?|Wie kommt das bei der SA vor?'],
 gg:['📋 Alle Befehle|Welche GeoGebra-Befehle brauche ich für die SA?','⛰️ Hoch-/Tiefpunkte|Wie finde ich Hoch- und Tiefpunkte in GeoGebra?','📈 Tangente|Wie mache ich die Tangente bei x = 3 in GeoGebra?','➗ Mittlere Änderungsrate|Wie rechne ich die mittlere Änderungsrate in [1; 5] mit GeoGebra?','🎯 Nullstellen|Wie finde ich Nullstellen in GeoGebra?','⤴️ Wo steigt f?|Wie finde ich in GeoGebra heraus, wo f steigt?'],
 train:['💡 Erster Tipp|Gib mir nur einen Tipp','🚀 Wie fange ich an?|Wie fange ich hier an?','🪜 Schritt für Schritt|Erklär mir die Lösung Schritt für Schritt','🔄 Neues Beispiel|Gib mir eine ähnliche Aufgabe','✅ Ergebnis prüfen|Prüf meinen Rechenweg']};
function partCtx(t,p,i){const head=t.exam?`Probeschularbeit ${t.exam}, Aufgabe ${t.num}`:`Aufgabe ${tNum(t)}`;
 return{label:`${head}${p.l?' '+p.l+')':''}`,text:`${head} – ${t.t}. Angabe: ${strip(fixMath(t.q||''))} | Teilaufgabe ${p.l||''}: ${strip(p.q||'')} | Musterlösung (nur zum Erklären, nicht sofort verraten, wenn nach einem Tipp gefragt wird): ${p.steps.map((s,k)=>`(${k+1}) ${strip(s)}`).join(' ')}`}}
function askAbout(label,text,kind,question,prefill,ref){setCtx(label,text,kind,ref);openBot();if(question)setTimeout(()=>send(question),60);else if(prefill){$('#botTxt').value=prefill;$('#botTxt').focus()}}
function addAsk(root){if(!root||!root.querySelectorAll)return;
 $$('.part',root).forEach(pe=>{if(!pe.querySelector(':scope>.askBtn'))pe.insertAdjacentHTML('afterbegin',askBtn('data-askpart','Mathe-Bot zu dieser Teilaufgabe fragen'))});
 $$('.chapter .def,.chapter .ex,.chapter .warn',root).forEach(b=>{if(!b._src)b._src=b.textContent.replace(/\s+/g,' ').trim();if(!b.querySelector(':scope>.askBtn'))b.insertAdjacentHTML('afterbegin',askBtn('data-askbox','Mathe-Bot zu diesem Kasten fragen'))})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-askpart],[data-askstep],[data-askbox],[data-askcard],[data-askcur]');if(!b)return;e.preventDefault();e.stopPropagation();
 if(b.dataset.askbox!==undefined){const box=b.parentElement,ch=box.closest('.chapter'),tt=ch?ch.querySelector('h2').textContent:'Theorie';const h=box.querySelector('h4');return askAbout(`Theorie: ${tt}${h?' – '+h.textContent:''}`,'','box',null,null,{box:box._src||strip(box.innerHTML),chId:ch&&ch.id})}
 if(b.dataset.askcard!==undefined){const c=CARDS.find(x=>x.id===KS.cur);if(!c)return;return askAbout('Lernkarte','','card',null,null,{card:c})}
 if(b.dataset.askcur!==undefined){const c=window._cur;if(!c)return;return askAbout('Trainingsaufgabe','','train',null,null,{cur:c})}
 const pe=b.closest('.part'),d=b.closest('details.task');if(!pe||!d)return;const k=pe.dataset.k.split('|'),t=findT(d.dataset.id),i=+k[1],p=t.parts[i],head=t.exam?`Probe-SA ${t.exam.replace('Gruppe ','')} · Aufgabe ${t.num}`:`Aufgabe ${tNum(t)}`,label=`${head}${p.l?' '+p.l+')':''}`;
 if(b.dataset.askpart!==undefined)return askAbout(label,'','part',null,null,{t,part:p});
 const si=+b.closest('.step').dataset.si;askAbout(`${label} · Schritt ${si+1}`,'','step',`Erklär mir Schritt ${si+1} genau`,null,{t,part:p,si})},true);
/* Text markieren → Claude fragen */
(function(){const pop=document.createElement('div');pop.className='selPop';pop.hidden=true;pop.innerHTML=`<button data-sel="ex">${SPARK}Erklären</button><button data-sel="ask">Frage dazu</button>`;document.body.appendChild(pop);let txt='',tm;
 const hide=()=>{pop.hidden=true};
 const check=()=>{const s=getSelection();const t=s&&String(s).replace(/\s+/g,' ').trim();if(!t||t.length<2||t.length>600||!s.rangeCount){hide();return}const n=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement);if(!n||!n.closest('#view')||n.closest('input,textarea,select,button')){hide();return}
  const r=s.getRangeAt(0).getBoundingClientRect();if(!r.width&&!r.height){hide();return}txt=t;pop.hidden=false;const w=pop.offsetWidth,h=pop.offsetHeight,coarse=matchMedia('(pointer:coarse)').matches;
  let top=coarse?r.bottom+12:r.top-h-8;if(top<(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr'))||90))top=r.bottom+12;pop.style.top=Math.min(innerHeight-h-8,top)+'px';pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px'};
 document.addEventListener('selectionchange',()=>{clearTimeout(tm);tm=setTimeout(check,350)});
 addEventListener('scroll',hide,{passive:true});
 pop.addEventListener('mousedown',e=>e.preventDefault());
 pop.addEventListener('click',e=>{const b=e.target.closest('[data-sel]');if(!b)return;const where=ctx&&ctx.label&&ctx.label!=='Allgemein'?ctx:{label:'Markierter Text',text:''};hide();
  const text=`Markierter Text: „${txt}“${where.text?' | Zusammenhang: '+where.text:''}`;
  if(b.dataset.sel==='ex')askAbout('Markierter Text','','sel',`Erklär mir das: „${txt}“`,null,{sel:txt});else askAbout('Markierter Text','','sel',null,`Zu „${txt.slice(0,120)}“: `,{sel:txt});try{getSelection().removeAllRanges()}catch(_){}})})();
let askRaf=0;new MutationObserver(()=>{if(askRaf)return;askRaf=requestAnimationFrame(()=>{askRaf=0;addAsk(view)})}).observe(view,{childList:true,subtree:true});

/* ---------- Lernkarten ---------- */
const KS={deck:store.get('kDeck','all'),known:new Set(store.get('kKnown',[])),only:store.get('kOnly',false),queue:[],i:0,cur:null,flip:false};
function kBuild(shuffle){let cs=CARDS.filter(c=>KS.deck==='all'||c.d===KS.deck);if(KS.only)cs=cs.filter(c=>!KS.known.has(c.id));KS.queue=cs.map(c=>c.id);if(shuffle)for(let i=KS.queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[KS.queue[i],KS.queue[j]]=[KS.queue[j],KS.queue[i]]}KS.i=0;KS.flip=false}
function viewKarten(){kBuild(false);
 const cnt=d=>{const cs=CARDS.filter(c=>d==='all'||c.d===d);return `${cs.filter(c=>KS.known.has(c.id)).length}/${cs.length}`};
 render(`<section class="band"><div class="wrap kWrap">
 <h2>Lernkarten</h2><p class="lead" style="font-size:17px">Lies die Frage, überleg dir die Antwort und dreh die Karte um. Weißt du es, klick auf „Gewusst“. Wenn nicht, kommt die Karte ein paar Karten später nochmal. Tastatur: Leertaste dreht um, 1 = Nochmal, 2 = Gewusst.</p>
 <div class="filters kDecks" id="kDecks"><button data-deck="all" class="${KS.deck==='all'?'on':''}">Alle <small>${cnt('all')}</small></button>${DECKS.map(d=>`<button data-deck="${d.id}" class="${KS.deck===d.id?'on':''}">${esc(d.t)} <small>${cnt(d.id)}</small></button>`).join('')}</div>
 <div class="row kOpts"><label><input type="checkbox" id="kOnly"${KS.only?' checked':''}> Nur noch nicht gewusste</label><button id="kShuf">Mischen</button><button class="ghost" id="kReset">Fortschritt zurücksetzen</button></div>
 <div class="kProg"><div class="bar"><i id="kBar"></i></div><span id="kCount"></span></div>
 <div id="kStage"></div></div></section>`);
 $$('#kDecks button',view).forEach(b=>b.addEventListener('click',()=>{KS.deck=b.dataset.deck;store.set('kDeck',KS.deck);viewKarten();enterAnim(view)}));
 $('#kOnly').addEventListener('change',e=>{KS.only=e.target.checked;store.set('kOnly',KS.only);kBuild(false);kShow()});
 $('#kShuf').addEventListener('click',()=>{kBuild(true);kShow()});
 $('#kReset').addEventListener('click',()=>{if(!confirm('Alle Karten wieder als „nicht gewusst“ markieren?'))return;KS.known.clear();store.set('kKnown',[]);viewKarten()});
 kShow();setCtx('Lernkarten','')}
function kProg(){const cs=CARDS.filter(c=>KS.deck==='all'||c.d===KS.deck),k=cs.filter(c=>KS.known.has(c.id)).length;const bar=$('#kBar');if(bar)bar.style.width=(cs.length?k/cs.length*100:0)+'%';const ct=$('#kCount');if(ct)ct.textContent=`${k} von ${cs.length} gewusst`}
function kShow(){const st=$('#kStage');if(!st)return;kProg();
 if(KS.i>=KS.queue.length){KS.cur=null;const cs=CARDS.filter(c=>KS.deck==='all'||c.d===KS.deck),open=cs.filter(c=>!KS.known.has(c.id)).length;
  st.innerHTML=`<div class="card kDone"><h3>${open?'Stapel durch!':'Alles gewusst! 🎉'}</h3><p>${open?`Noch ${open} Karte${open>1?'n':''} in diesem Stapel nicht gewusst.`:'Du kannst alle Karten in diesem Stapel. Nimm dir den nächsten vor oder probier die Probe-SA.'}</p><div class="row" style="justify-content:center">${open?'<button class="main" id="kAgainOpen">Nicht gewusste üben</button>':''}<button id="kAgainAll">Alle nochmal</button></div></div>`;
  const a=$('#kAgainOpen');if(a)a.onclick=()=>{KS.only=true;store.set('kOnly',true);$('#kOnly').checked=true;kBuild(true);kShow()};$('#kAgainAll').onclick=()=>{KS.only=false;store.set('kOnly',false);$('#kOnly').checked=false;kBuild(true);kShow()};pop(st);return}
 const c=CARDS.find(x=>x.id===KS.queue[KS.i]);KS.cur=c.id;KS.flip=false;const dk=DECKS.find(d=>d.id===c.d);
 st.innerHTML=`<div class="kMeta"><span>Karte ${KS.i+1} von ${KS.queue.length}</span><span>${esc(dk.t)}${KS.known.has(c.id)?' · <b class="kKnown">gewusst ✓</b>':''}</span></div>
 <div class="fc" id="fc" tabindex="0" role="button" aria-label="Karte umdrehen"><div class="fcIn"><div class="fcFace fcF"><div class="fcLab">Frage</div><div class="fcTxt">${fixMath(c.f)}</div><div class="fcHint">Tippen zum Umdrehen</div></div><div class="fcFace fcB"><div class="fcLab">Antwort</div><div class="fcTxt">${fixMath(c.b)}</div></div></div></div>
 <div class="row kBtns"><button class="main" id="kFlip">Umdrehen</button><button id="kNo" class="kNo" hidden>Nochmal</button><button id="kYes" class="kYes main" hidden>Gewusst ✓</button>${askBtn('data-askcard','Mathe-Bot zu dieser Karte fragen')}</div>`;
 typeset(st);pop(st.querySelector('.fc'));
 const fc=$('#fc');fc.addEventListener('click',kFlip);fc.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();kFlip()}});$('#kFlip').onclick=kFlip;$('#kNo').onclick=()=>kRate(false);$('#kYes').onclick=()=>kRate(true)}
function kFlip(){const fc=$('#fc');if(!fc)return;KS.flip=!KS.flip;fc.classList.toggle('flipped',KS.flip);$('#kFlip').textContent=KS.flip?'Frage zeigen':'Umdrehen';$('#kFlip').classList.toggle('main',!KS.flip);$('#kNo').hidden=!KS.flip;$('#kYes').hidden=!KS.flip}
function kRate(ok){const id=KS.queue[KS.i];if(ok)KS.known.add(id);else{KS.known.delete(id);KS.queue.splice(Math.min(KS.queue.length,KS.i+4),0,id)}store.set('kKnown',[...KS.known]);KS.i++;kShow()}
addEventListener('keydown',e=>{if(location.hash!=='#karten'||e.target.closest('input,textarea,select')||$('#bot').classList.contains('open'))return;if(e.key===' '){e.preventDefault();kFlip()}else if(KS.flip&&e.key==='1')kRate(false);else if(KS.flip&&e.key==='2')kRate(true)});

/* ---------- Mathe-Bot (läuft komplett im Browser, keine Anmeldung) ---------- */
const R2=String.raw;
const KB={
 abs:{t:'Absolute Änderung',a:R2`Die <b>absolute Änderung</b> sagt, um wie viel sich eine Größe insgesamt geändert hat: \[f(b)-f(a)\] Endwert minus Anfangswert. Die Einheit ist dieselbe wie bei \(f\) (z. B. €).`,ex:R2`Preis 1990: 1,42 €, 2001: 2,03 € → \(2{,}03-1{,}42=0{,}61\) €. „Von 1990 bis 2001 stieg der Preis um € 0,61.“`,tip:'Absolut = „um wie viel“, ohne Teilen.',jump:'t-aenderung',mode:'dq',deck:'aen'},
 rel:{t:'Relative Änderung',a:R2`Die <b>relative (prozentuelle) Änderung</b> vergleicht die Änderung mit dem <b>Anfangswert</b>: \[\frac{f(b)-f(a)}{f(a)}=\frac{f(b)}{f(a)}-1\] Ergebnis mal 100 ergibt Prozent.`,ex:R2`Von 80 auf 92: \(\frac{92-80}{80}=0{,}15=15\,\%\).`,tip:'Relativ = „um wie viel Prozent“. Immer durch den ANFANGSwert teilen.',jump:'t-aenderung',mode:'dq',deck:'aen'},
 dq:{t:'Mittlere Änderungsrate (Differenzenquotient)',a:R2`Die <b>mittlere Änderungsrate</b> oder der <b>Differenzenquotient</b> von \(f\) im Intervall \([a;b]\) ist \[\frac{f(b)-f(a)}{b-a}\] Sie sagt, um wie viel sich \(f\) <b>im Mittel pro Einheit</b> von \(x\) ändert. Geometrisch ist sie die <b>Steigung der Sekante</b> durch \((a\,|\,f(a))\) und \((b\,|\,f(b))\).`,ex:R2`\(f(2)=10,\ f(6)=22\Rightarrow\frac{22-10}{6-2}=3\). Satz: „Von 2 bis 6 nimmt f im Mittel um 3 pro Einheit zu.“`,tip:'„Mittel“ = Durchschnitt = Sekante = Differenzenquotient. Immer mit Einheit „pro …“ und „im Mittel“.',jump:'t-aenderung',mode:'dq',deck:'aen'},
 mom:{t:'Momentane Änderungsrate (Differentialquotient)',a:R2`Der <b>Differentialquotient</b> ist der Grenzwert von Differenzenquotienten: \[f'(x)=\lim_{z\to x}\frac{f(z)-f(x)}{z-x}\] Er heißt auch <b>momentane</b> oder <b>lokale Änderungsrate</b> und gibt an, wie schnell sich \(f\) <b>genau an einer Stelle</b> ändert. Geometrisch: <b>Steigung der Tangente</b>. Praktisch rechnest du ihn so: ableiten und die Stelle einsetzen.`,ex:R2`\(s(t)=5t^2\Rightarrow s'(t)=10t\Rightarrow s'(2)=20\) m/s: Nach 2 s ist die Momentangeschwindigkeit 20 m/s.`,tip:'Mittlere Rate = Durchschnitt über ein Intervall (Sekante). Momentane Rate = Tacho an einer Stelle (Tangente).',jump:'t-momentan',mode:'dqx',deck:'mom'},
 limit:{t:'Grenzwert (Limes)',a:R2`Beim Grenzwert lässt man das Intervall immer kleiner werden (\(z\to x\)). Die mittleren Änderungsraten nähern sich dann einer Zahl, der momentanen Änderungsrate. Beispiel freier Fall: Intervalle \([2;2{,}1]\), \([2;2{,}01]\), … ergeben 20,5; 20,05; … → 20 m/s.`,ex:R2`\(\lim_{z\to2}\frac{5(z^2-4)}{z-2}=\lim_{z\to2}5(z+2)=20\)`,tip:'Den Grenzwert musst du bei der SA meist nur erklären können, rechnen tust du mit den Ableitungsregeln.',jump:'t-momentan',deck:'mom'},
 notation:{t:'Schreibweisen',a:R2`\(\frac{\Delta f}{\Delta x}\) = Differenzenquotient (mittlere Änderung). \(f'(x)=\frac{df}{dx}\) = Differentialquotient (Änderung an einer Stelle), gesprochen „df nach dx“. \(\frac{ds}{dt}\) ist dasselbe wie \(s'(t)\).`,jump:'t-momentan',deck:'mom'},
 tan:{t:'Tangente',a:R2`Die Tangente berührt den Graphen an der Stelle \(x_0\) und hat dort die Steigung \(k=f'(x_0)\). So stellst du sie auf:<br>1) \(k=f'(x_0)\)<br>2) Punkt \(P(x_0\,|\,f(x_0))\)<br>3) in \(y=k\cdot x+d\) einsetzen und \(d\) ausrechnen.`,ex:R2`\(f(x)=x^3-6x^2+9x+1\), \(x_0=0\): \(k=f'(0)=9\), \(P(0|1)\Rightarrow t: y=9x+1\).`,tip:'Ich kann Tangenten ausrechnen, schreib z. B. „Tangente an x^2+1 bei x=2“.',jump:'t-momentan',mode:'dqx',deck:'mom'},
 int:{t:'Interpretieren im Sachzusammenhang',a:R2`Ein guter Satz enthält: <b>Zeitpunkt oder Zeitraum</b>, <b>was sich ändert</b>, <b>Zahl mit Einheit</b> und <b>„im Mittel“</b> (Differenzenquotient) bzw. <b>„momentan“</b> (Ableitung). Die Einheit von \(f'\) ist „Einheit von \(f\) <b>pro</b> Einheit von \(x\)“.`,ex:R2`\(T'(10)=-1{,}5\) (°C, min): „10 Minuten nach Beginn sinkt die Temperatur momentan mit 1,5 °C pro Minute.“<br>\(\frac{T(10)-T(4)}{6}=-2\): „Von Minute 4 bis 10 sinkt die Temperatur im Mittel um 2 °C pro Minute.“`,tip:'Checkliste: Wann? Was? Wie viel mit Einheit? „im Mittel“ oder „momentan“?',jump:'t-interpret',mode:'int',deck:'int'},
 abl:{t:'Ableitungsregeln',a:R2`<b>Potenzregel:</b> \((x^n)'=n\cdot x^{n-1}\) (Hochzahl nach vorne, Hochzahl minus 1)<br><b>Konstante:</b> \((c)'=0\)<br><b>Faktorregel:</b> \((c\cdot g)'=c\cdot g'\)<br><b>Summenregel:</b> \((g\pm h)'=g'\pm h'\), jeden Summanden einzeln<br>Außerdem: \(\left(\frac1x\right)'=-\frac1{x^2}\), \((\sqrt x)'=\frac1{2\sqrt x}\), \((e^x)'=e^x\)`,ex:R2`\(f(x)=0{,}2x^3-1{,}4x^2+45{,}2x+6{,}5\Rightarrow f'(x)=0{,}6x^2-2{,}8x+45{,}2\)`,tip:'Ich leite dir jede Funktion Schritt für Schritt ab: schreib z. B. „leite 3x^4-2x^2+7 ab“.',jump:'t-regeln',mode:'abl',deck:'abl'},
 hoeher:{t:'Höhere Ableitungen',a:R2`Leitet man \(f'\) nochmal ab, entsteht \(f''\) (2. Ableitung), dann \(f'''\) usw. Eine Polynomfunktion vom Grad \(n\) hat genau \(n\) Ableitungen, die nicht 0 sind.`,ex:R2`\(x^4\to4x^3\to12x^2\to24x\to24\to0\)`,jump:'t-regeln',mode:'abl',deck:'abl'},
 weg:{t:'Weg – Geschwindigkeit – Beschleunigung',a:R2`\[v(t)=s'(t)\qquad a(t)=v'(t)=s''(t)\] Mittlere Geschwindigkeit: \(\frac{s(t_2)-s(t_1)}{t_2-t_1}\). Stillstand: \(v(t)=0\). \(a<0\): wird langsamer. Umrechnen: m/s · 3,6 = km/h.`,ex:R2`\(s(t)=20t-t^2\Rightarrow v(t)=20-2t,\ a=-2\) m/s². Stillstand bei \(t=10\) s, Bremsweg \(s(10)=100\) m.`,tip:'Weg → ableiten → Geschwindigkeit → ableiten → Beschleunigung.',jump:'t-weg',mode:'bew',deck:'weg'},
 mono:{t:'Monotonie',a:R2`\(f'(x)>0\) in einem Intervall → \(f\) ist dort <b>streng monoton steigend</b>. \(f'(x)<0\) → <b>streng monoton fallend</b>. Das Monotonieverhalten kann sich nur an Extremstellen ändern, also: Extremstellen berechnen, dann Intervalle dazwischen angeben.`,ex:R2`\(f(x)=x^3-6x^2+9x+1\): steigend in \((-\infty;1]\) und \([3;\infty)\), fallend in \([1;3]\).`,tip:'Ich gebe dir die Monotonieintervalle aus, schreib z. B. „Monotonie von x^3-6x^2+9x+1“.',jump:'t-monotonie',mode:'graph',deck:'kurv'},
 kruem:{t:'Krümmung',a:R2`\(f''(x)>0\): <b>positiv gekrümmt</b> (linksgekrümmt) ☺, die Tangenten werden steiler. \(f''(x)<0\): <b>negativ gekrümmt</b> (rechtsgekrümmt) ☹. Eselsbrücke: Mit dem Auto den Graphen entlangfahren, bei positiver Krümmung lenkst du nach links.`,ex:R2`\(T''(10)>0\): „10 Minuten nach Beginn nimmt die momentane Änderungsrate \(T'\) zu.“`,tip:'Lachender Mund = positiv, trauriger Mund = negativ gekrümmt.',jump:'t-monotonie',mode:'graph',deck:'kurv'},
 extrem:{t:'Extrempunkte (Hoch- und Tiefpunkte)',a:R2`1) \(f'(x)\) und \(f''(x)\) bilden<br>2) \(f'(x)=0\) lösen (waagrechte Tangente)<br>3) Stellen in \(f''\) einsetzen: \(f''<0\) → <b>Hochpunkt</b>, \(f''>0\) → <b>Tiefpunkt</b><br>4) y-Wert: die Stelle in \(f\) (nicht in \(f'\)!) einsetzen.`,ex:R2`\(f(x)=x^3-6x^2+9x+1\): \(f'(x)=3x^2-12x+9=0\Rightarrow x=1;3\). \(f''(1)=-6<0\Rightarrow H(1|5)\), \(f''(3)=6>0\Rightarrow T(3|1)\).`,tip:'Ich rechne dir Extrempunkte aus: „Extrempunkte von x^3-6x^2+9x+1“.',jump:'t-extrem',mode:'ext',deck:'kurv'},
 wende:{t:'Wendepunkt',a:R2`Eine <b>Wendestelle</b> ist eine Stelle, an der der Graph sein Krümmungsverhalten ändert. Berechnung: \(f''(x)=0\) lösen, y-Wert aus \(f\). (Die Kontrolle mit \(f'''\) lasst ihr laut Lehrkraft weg.) An der Wendestelle ist die Steigung am größten oder kleinsten, z. B. „wächst am schnellsten“.`,ex:R2`\(f(x)=x^3-6x^2+9x+1\): \(f''(x)=6x-12=0\Rightarrow x=2\), \(W(2|3)\).`,tip:'„am schnellsten wachsen / am stärksten zunehmen“ → Wendestelle → f″ = 0.',jump:'t-extrem',mode:'ext',deck:'kurv'},
 global:{t:'Globale Extremstellen',a:R2`Mit \(f'(x)=0\) findest du nur <b>lokale</b> Extremstellen. Für <b>globale</b> musst du zusätzlich die <b>Ränder</b> der Definitionsmenge einsetzen und alle Funktionswerte vergleichen.`,jump:'t-extrem',deck:'kurv'},
 quad:{t:'Quadratische Gleichungen',a:R2`\[ax^2+bx+c=0\Rightarrow x_{1,2}=\frac{-b\pm\sqrt{b^2-4ac}}{2a}\] Tipp: Vorher durch einen gemeinsamen Faktor dividieren macht es einfacher. Fehlt \(c\), kannst du \(x\) herausheben.`,ex:R2`\(3x^2-12x+9=0\ |:3\Rightarrow x^2-4x+3=0\Rightarrow x=2\pm1\)`,tip:'Ich löse Gleichungen auch: „löse x^2-4x+3=0“.',jump:'t-extrem',deck:'kurv'},
 tech:{t:'Technologie (GeoGebra, TI)',a:R2`GeoGebra: <code>f(x)=0.08x^3-0.96x^2+3.3x</code>, dann <code>f'(2)</code>, <code>Nullstelle(f)</code>, <code>Extremum(f)</code>, <code>Wendepunkt(f)</code>, <code>Tangente(2,f)</code>. TI: <code>nDeriv(Y1,X,2)</code>, 2nd CALC zero/max/min. Dezimalpunkt statt Komma!`,jump:'t-tech',deck:'tech'},
 sa:{t:'Schularbeit',a:R2`Stoff: Änderungsmaße, Differenzen- und Differentialquotient, Interpretieren, Ableitungsregeln, Weg–Geschwindigkeit–Beschleunigung, Monotonie, Krümmung, Extrem- und Wendepunkte. Theorie ist meist nur 10–20 %. <b>Lernplan:</b> 1) Theorie kurz lesen, 2) Buchaufgaben rechnen, 3) Lernkarten, 4) Probe-SA mit Timer, 5) Training für Sicherheit.`,go:[['#probe','Probe-SA starten'],['#karten','Lernkarten'],['#aufgaben','Buchaufgaben']]}
};
const TOPICS=[['int',/interpret|antwortsatz|sachzusammenhang|deute/],['quad',/lösungsformel|quadratisch|mitternacht|abc-formel|pq-formel/],['global',/global|ränder|randwert/],['wende',/wende|am schnellsten|am stärksten (zu|ab)/],['extrem',/extrem|hochpunkt|tiefpunkt|maximum|minimum|maximal|minimal|am größten|am höchsten|am kleinsten/],['kruem',/krümm|gekrümmt|linkskurve|rechtskurve|zweite ableitung|f''|f″/],['mono',/monoton|steigend|fallend/],['weg',/geschwindigkeit|beschleunigung|weg-zeit|km\/h|m\/s|bremsweg|bremst|stillstand/],['tan',/tangente/],['limit',/grenzwert|limes|\blim\b/],['notation',/df\/dx|df nach dx|schreibweise/],['mom',/momentan|differentialquotient|lokale änderungsrate|\b[a-z]\s*['′]\s*\(|steigung an/],['dq',/mittlere|differenzenquotient|sekante|durchschnitt|im mittel/],['rel',/relativ|prozent|%/],['abs',/absolut/],['int',/interpret|antwortsatz|sachzusammenhang|einheit|was bedeutet|deute/],['hoeher',/höhere ableitung|dritte ableitung|f'''|f‴/],['abl',/ableit|potenzregel|summenregel|faktorregel|ableitungsregel|konstante|wurzel|e\^x|1\/x/],['tech',/geogebra|\bti\b|ti-8|nderiv|technologie/],['sa',/schularbeit|\bsa\b|prüfung|lernplan|wie lerne|was kommt/],['dq',/änderungsrate|änderungsmaß|änderung/]];
const CH_TOPIC={'t-aenderung':'dq','t-momentan':'mom','t-interpret':'int','t-weg':'weg','t-regeln':'abl','t-monotonie':'mono','t-extrem':'extrem','t-tech':'tech'};
const topicMain=s=>topicOf(String(s).replace(/interpretiere[^.|]*|im sachzusammenhang|antwortsatz/gi,''))||topicOf(s);
const topicOf=s=>{s=String(s).toLowerCase();for(const [k,r] of TOPICS)if(r.test(s))return k;return null};
const SITE=[[/probe|probeschularbeit|timer|note|notenschlüssel/,'Probeschularbeit',`Unter <b>Probe-SA</b> gibt es Gruppe A und B (je 40 Punkte, 6 Aufgaben). Im Übungsmodus siehst du Lösungen, mit „Als echte SA starten“ läuft ein 50-Minuten-Timer und die Lösungen sind bis zur Abgabe versteckt. Danach bekommst du Punkte und Note.`,[['#probe','Zur Probe-SA']]],
 [/lernkarte|karteikarte|karten/,'Lernkarten',`Unter <b>Lernkarten</b> gibt es 65 Karten in 8 Stapeln. Karte antippen zum Umdrehen, dann „Gewusst“ oder „Nochmal“. Leertaste = umdrehen, 1 = Nochmal, 2 = Gewusst.`,[['#karten','Zu den Lernkarten']]],
 [/plotter|graph zeichnen|zeichnen|geogebra-ansicht|funktionsplotter/,'Plotter',`Im <b>Plotter</b> gibst du f(x) ein und siehst den Graphen, f′, f″, Tangente, Sekante und alle besonderen Punkte. Tangenten- und Sekantenpunkte kannst du im Graphen ziehen.`,[['#werkzeuge','Zum Plotter']]],
 [/taschenrechner|rechner|wertetabelle|gleichung lösen/,'Taschenrechner',`Unter <b>Taschenrechner &amp; Plotter</b> gibt es einen Rechner (DEG/RAD), f′(a), einen Gleichungslöser und eine Wertetabelle. Ich kann aber auch direkt rechnen: schreib einfach z. B. „3,5^2*4“.`,[['#werkzeuge','Zum Taschenrechner']]],
 [/training|zufall|übungsaufgabe/,'Training',`Im <b>Training</b> gibt es unendlich viele neue Zufallsaufgaben in 8 Arten (Ableiten, Differenzenquotient, Extrema, Graphen, Bewegung, Interpretieren …) mit Punktestand.`,[['#training','Zum Training']]],
 [/erledigt|fortschritt|gespeichert/,'Fortschritt',`Dein Fortschritt (erledigte Aufgaben, gewusste Lernkarten, Training) wird in diesem Browser gespeichert.`,[]],
 [/wo finde|welche seite|navigation|menü|was kann (die|diese) seite|was gibt es/,'Die Seite',`Oben im Menü: <b>Theorie</b> (wie im Buch), <b>Buchaufgaben</b> (alle aus dem Stoff mit Lösungsweg), <b>Probe-SA</b>, <b>Lernkarten</b>, <b>Training</b>, <b>Taschenrechner &amp; Plotter</b>. Das ✷ neben jeder Teilaufgabe und jedem Lösungsschritt fragt mich direkt dazu.`,[['#theorie','Theorie'],['#aufgaben','Buchaufgaben'],['#probe','Probe-SA'],['#karten','Lernkarten']]],
 [/was kannst du|wer bist du|hilfe|help|bot/,'Mathe-Bot',null,[]]];
/* --- Mathe-Helfer --- */
const num=s=>parseFloat(String(s).replace(',','.'));
const NUMRE='-?\\d+(?:[.,]\\d+)?';
function texNum(s){return String(s).replace(/(\d+\.\d{6,})/g,v=>String(+(+v).toPrecision(8))).replace(/(\d)\.(\d)/g,'$1{,}$2')}
function tex(n){try{const node=typeof n==='string'?math.parse(normExpr(n)):n;return texNum(node.toTex({parenthesis:'auto',implicit:'hide'})).replace(/\\cdot\s*(?=[a-z\\(])/g,'').replace(/~/g,'\\,')}catch(e){return esc(String(n))}}
function polyCoef(g){const ok=v=>typeof v==='number'&&isFinite(v);for(let n=0;n<=8;n++){const xs=[...Array(n+1)].map((_,i)=>i-Math.floor(n/2)),ys=xs.map(g);if(!ys.every(ok))return null;
  const M=xs.map((x,i)=>[...Array(n+1)].map((_,k)=>x**k).concat(ys[i]));for(let c=0;c<=n;c++){let p=c;for(let r=c+1;r<=n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<=n;r++)if(r!==c){const f=M[r][c]/M[c][c];for(let k=c;k<=n+1;k++)M[r][k]-=f*M[c][k]}}
  const co=M.map((r,i)=>r[n+1]/r[i]).map(v=>Math.abs(v)<1e-10?0:+v.toPrecision(10));const P=x=>co.reduce((s,c,k)=>s+c*x**k,0);
  if([0.37,1.91,-2.3,3.7].every(x=>{const v=g(x);return ok(v)&&Math.abs(P(x)-v)<=1e-7*Math.max(1,Math.abs(v))}))return co}return null}
function pTex(co,v){v=v||'x';let s='';for(let k=co.length-1;k>=0;k--){const c=co[k];if(!c)continue;const a=Math.abs(c),num=String(+a.toPrecision(10)).replace('.','{,}');s+=(s?(c<0?'-':'+'):(c<0?'-':''))+(k&&a===1?'':num)+(k?(k===1?v:`${v}^{${k}}`):'')}return s||'0'}
function fTex(n,v){try{const node=typeof n==='string'?math.parse(normExpr(n)):n,c=node.compile(),co=polyCoef(x=>{try{const r=c.evaluate({x});return typeof r==='number'?r:NaN}catch(e){return NaN}});if(co)return pTex(co,v);return tex(node)}catch(e){return tex(n)}}
function simp(node){try{return math.simplify(node)}catch(e){return node}}
function cleanFn(s){return String(s).replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁴/g,'^4').replace(/−/g,'-').replace(/\s+hoch\s+/gi,'^').replace(/\s/g,'').replace(/[,.;:!?]+$/,'')}
function grabFn(s){let src=String(s).replace(/−/g,'-').replace(/²/g,'^2').replace(/³/g,'^3').replace(/\s+hoch\s+/gi,'^');const m=src.match(/[a-z]\s*\(\s*[xt]\s*\)\s*=\s*(.+)/i);if(m)src=m[1];
 const runs=(src.match(/[-+*/^().,\dxt√\s]+/g)||[]).map(r=>r.trim().replace(/^[,.;]+|[,.;]+$/g,'').trim()).filter(r=>/[xt]/.test(r)&&r.length>=2&&/[\d^√]|[xt]\s*[-+*/]|[-+*/]\s*[xt]/.test(r));
 if(!runs.length)return null;let f=runs.sort((a,b)=>b.length-a.length)[0];const v=/x/.test(f)?'x':'t';if(v==='t')f=f.replace(/t/g,'x');f=cleanFn(f).replace(/(\d),(\d)/g,'$1.$2');try{compileF(f);return{f,v}}catch(e){return null}}
function splitTerms(e){const out=[];let d=0,cur='';for(let i=0;i<e.length;i++){const ch=e[i];if(ch==='(')d++;if(ch===')')d--;if(d===0&&(ch==='+'||ch==='-')&&i>0&&!/[\^*/(eE]/.test(e[i-1])){out.push(cur);cur=ch==='-'?'-':''}else cur+=ch}out.push(cur);return out.map(x=>x.trim()).filter(x=>x&&x!=='+')}
function termRule(t){if(!/x/.test(t))return 'Konstante fällt weg';if(/sqrt|√/.test(t))return 'Wurzel: \\((\\sqrt x)\'=\\frac1{2\\sqrt x}\\)';if(/e\^/.test(t))return '\\((e^x)\'=e^x\\)';if(/\/\s*\(?x/.test(t))return 'als Potenz mit negativer Hochzahl schreiben, dann Potenzregel';const m=t.match(/x\^\(?(-?[\d.\/]+)\)?/);if(m)return `Potenzregel: Hochzahl ${fmt(num(m[1]))} nach vorne, Hochzahl minus 1`;return 'aus \\(a\\cdot x\\) wird \\(a\\)'}
function derivSteps(f,v){const V=v==='t'?'t':'x',e=normExpr(f).replace(/\s/g,''),node=math.parse(e),terms=splitTerms(e),sv=s=>V==='t'?s.replace(/x/g,'t'):s;let h=`\\[${V==='t'?'s(t)':'f(x)'}=${fTex(node,V)}\\]<p>Jeden Summanden einzeln ableiten (Summenregel):</p><ul>`;
 for(const t of terms){let d;try{d=math.derivative(math.parse(t),'x')}catch(err){d=null}h+=`<li>\\(${fTex(t,V)}\\;\\to\\;${d?fTex(d,V):'?'}\\) <small>(${sv(termRule(t))})</small></li>`}
 const d1=math.derivative(node,'x');h+=`</ul><p><b>Ergebnis:</b></p>\\[${V==='t'?"s'(t)":"f'(x)"}=${fTex(d1,V)}\\]`;return{h,d1}}
const pt=(x,y)=>`(${fmt(x,3)}\\,|\\,${fmt(y,3)})`;
function findX(s){let m=s.match(new RegExp("[fsv]\\s*['′]+\\s*\\(\\s*("+NUMRE+")\\s*\\)"));if(m)return num(m[1]);m=s.match(new RegExp("(?:stelle|bei|punkt|x\\s*=|x0\\s*=|x₀\\s*=|t\\s*=|zeitpunkt)\\s*(?:x\\s*=\\s*|t\\s*=\\s*|[xt]\\s+)?("+NUMRE+")","i"));return m?num(m[1]):null}
function findIv(s){let m=s.match(new RegExp("\\[\\s*("+NUMRE+")\\s*[;|]\\s*("+NUMRE+")\\s*\\]"));if(!m)m=s.match(new RegExp("von\\s+(?:x\\s*=\\s*|t\\s*=\\s*)?("+NUMRE+")\\s+bis\\s+(?:x\\s*=\\s*|t\\s*=\\s*)?("+NUMRE+")","i"));return m?[num(m[1]),num(m[2])]:null}
function analyze(f){const F=compileF(f);const ex=roots(F.d1,-60,60,24000).map(x=>{const v=F.d2(x);return{x,y:F.f(x),k:v<-1e-9?'H':v>1e-9?'T':'S',v}});const w=roots(F.d2,-60,60,24000).map(x=>({x,y:F.f(x)}));const n=roots(F.f,-60,60,24000);return{F,ex,w,n}}
const fnBtns=f=>`<div class="bRow">${[['Ableitung','leite '+f+' ab'],['Extrempunkte','Extrempunkte von '+f],['Wendepunkt','Wendepunkt von '+f],['Nullstellen','Nullstellen von '+f],['Monotonie','Monotonie von '+f]].map(([l,q])=>`<button data-bq="${esc(q)}">${l}</button>`).join('')}<button data-bplot="${esc(f)}">Im Plotter zeigen</button></div>`;
function ansFn(q,low,g){const f=g.f,F=compileF(f),T=g.v==='t',fx=`${T?'s(t)':'f(x)'}=${fTex(f,T?'t':'x')}`;const x0=findX(q),iv=findIv(q),V=T?'t':'x',fn=T?'s':'f';
 const D1=()=>fTex(math.derivative(math.parse(normExpr(f)),'x'),V),D2=()=>fTex(math.derivative(math.derivative(math.parse(normExpr(f)),'x'),'x'),V);
 if(/stillstand|v\s*\(\s*t\s*\)\s*=\s*0|geschwindigkeit (ist |gleich |=\s*)?(0|null)|v ?= ?0/.test(low)){const r=roots(F.d1,-60,60,24000).filter(x=>!T||x>=-1e-9);return `<p><b>Stillstand:</b> \\(v(t)=s'(t)=0\\)</p><ol><li>\\(s'(t)=${D1()}\\)</li><li>\\(s'(t)=0\\) lösen: ${r.length?r.map(x=>`\\(t=${fmt(x,4)}\\)`).join(', '):'keine Lösung (mit t ≥ 0)'}</li>${r.length?`<li>Weg dort: ${r.map(x=>`\\(s(${fmt(x,3)})=${fmt(F.f(x),4)}\\)`).join(', ')}</li>`:''}</ol>`+fnBtns(f)}
 if(/beschleunigung/.test(low)){return `<p><b>Beschleunigung</b> \\(a(t)=v'(t)=s''(t)\\):</p>\\[s'(t)=${fTex(math.derivative(math.parse(normExpr(f)),'x'),'t')}\\]\\[s''(t)=${fTex(math.derivative(math.derivative(math.parse(normExpr(f)),'x'),'x'),'t')}\\]`+(x0!=null?`<p>\\(a(${fmt(x0)})=s''(${fmt(x0)})=${fmt(F.d2(x0),4)}\\) ${F.d2(x0)<0?'→ wird langsamer (bremst)':F.d2(x0)>0?'→ wird schneller':''}</p>`:'')+fnBtns(f)}
 if(/winkel/.test(low)&&x0!=null){const k=F.d1(x0),al=Math.atan(k)*180/Math.PI;return `<p><b>Steigungswinkel</b> an der Stelle \\(${V}=${fmt(x0)}\\):</p><ol><li>\\(k=${fn}'(${fmt(x0)})=${fmt(k,4)}\\)</li><li>\\(\\tan\\alpha=k\\Rightarrow\\alpha=\\arctan(${fmt(k,4)})\\approx${fmt(al,2)}^\\circ\\)</li></ol>`+fnBtns(f)}
 if(/wertetabelle|tabelle/.test(low)){const [a0,b0]=iv||[-2,4],st=Math.max(1,Math.round((b0-a0)/8)),xs=[];for(let x=a0;x<=b0+1e-9&&xs.length<13;x+=st)xs.push(x);return `<p><b>Wertetabelle</b> von \\(${fx}\\):</p><div class="tw"><table class="mt"><tr><th>\\(${V}\\)</th>${xs.map(x=>`<td>${fmt(x)}</td>`).join('')}</tr><tr><th>\\(${fn}(${V})\\)</th>${xs.map(x=>`<td>${fmt(F.f(x),3)}</td>`).join('')}</tr></table></div>`+fnBtns(f)}
 if(/y-achse/.test(low)){return `<p>Schnittpunkt mit der <b>y-Achse</b>: \\(x=0\\) einsetzen → \\(f(0)=${fmt(F.f(0),4)}\\), also \\(S_y(0\\,|\\,${fmt(F.f(0),4)})\\).</p>`+fnBtns(f)}
 if(/dritte|f'''/.test(low)){const d3=math.derivative(math.derivative(math.derivative(math.parse(normExpr(f)),'x'),'x'),'x');return `<p>\\(${fx}\\)</p>\\[${fn}'(${V})=${D1()}\\]\\[${fn}''(${V})=${D2()}\\]\\[${fn}'''(${V})=${fTex(d3,V)}\\]`+fnBtns(f)}
 if(x0!=null&&!/tangente|['′]|momentan|steigung|änderungsrate|differentialquot|ableit|geschwindigkeit|zweite|extrem|wende|monoton|nullstell/.test(low)){const y=F.f(x0),k=F.d1(x0);return `<p>An der Stelle \\(${V}=${fmt(x0)}\\) für \\(${fx}\\):</p><ul><li><b>Funktionswert:</b> \\(${fn}(${fmt(x0)})=${fmt(y,4)}\\) → Punkt \\(P${pt(x0,y)}\\)</li><li><b>Steigung</b> (momentane Änderungsrate): \\(${fn}'(${fmt(x0)})=${fmt(k,4)}\\) → ${k>0?'steigt':k<0?'fällt':'waagrechte Tangente'}</li><li><b>Krümmung:</b> \\(${fn}''(${fmt(x0)})=${fmt(F.d2(x0),4)}\\)</li></ul>`+fnBtns(f)}
 if(/tangente/.test(low)){if(x0==null)return `Für die Tangente brauche ich die Stelle, z. B. „Tangente an ${esc(f)} bei x=2“.`;const y=F.f(x0),k=F.d1(x0),d=y-k*x0;
  return `<p><b>Tangente</b> an \\(${fx}\\) an der Stelle \\(x_0=${fmt(x0)}\\):</p><ol><li>Ableitung: \\(f'(x)=${fTex(math.derivative(math.parse(normExpr(f)),'x'))}\\)</li><li>Steigung: \\(k=f'(${fmt(x0)})=${fmt(k,4)}\\)</li><li>Berührpunkt: \\(f(${fmt(x0)})=${fmt(y,4)}\\Rightarrow P${pt(x0,y)}\\)</li><li>\\(${fmt(y,4)}=${fmt(k,4)}\\cdot${fmt(x0)}+d\\Rightarrow d=${fmt(d,4)}\\)</li></ol><p><b>\\(t:\\ y=${fmt(k,4)}x${d<0?'-':'+'}${fmt(Math.abs(d),4)}\\)</b></p>`+fnBtns(f)}
 if(iv&&/mittler|differenzenquot|sekante|durchschnitt|im mittel|änderungsrate|absolut|relativ/.test(low)){const [a,b]=iv,fa=F.f(a),fb=F.f(b);
  return `<p>\\(${fx}\\) im Intervall \\([${fmt(a)};${fmt(b)}]\\):</p><ul><li>\\(f(${fmt(a)})=${fmt(fa,4)}\\), \\(f(${fmt(b)})=${fmt(fb,4)}\\)</li><li><b>absolute Änderung:</b> \\(f(${fmt(b)})-f(${fmt(a)})=${fmt(fb-fa,4)}\\)</li><li><b>mittlere Änderungsrate:</b> \\(\\frac{${fmt(fb,4)}-${fa<0?'('+fmt(fa,4)+')':fmt(fa,4)}}{${fmt(b)}-${a<0?'('+fmt(a)+')':fmt(a)}}=${fmt((fb-fa)/(b-a),4)}\\)</li>${Math.abs(fa)>1e-12?`<li><b>relative Änderung:</b> \\(\\frac{${fmt(fb-fa,4)}}{${fmt(fa,4)}}\\approx${fmt((fb-fa)/fa*100,2)}\\,\\%\\)</li>`:''}</ul><p>Satz: „Im Intervall von ${fmt(a)} bis ${fmt(b)} ${(fb-fa)>=0?'nimmt':'sinkt'} f <b>im Mittel</b> um ${fmt(Math.abs((fb-fa)/(b-a)),4)} pro Einheit ${(fb-fa)>=0?'zu':''}.“</p>`}
 if(/extrem|hoch|tief|maxim|minim|kurvendiskussion|untersuch/.test(low)){const A=analyze(f);const d1=math.derivative(math.parse(normExpr(f)),'x'),d2=math.derivative(d1,'x');let h=`<p><b>Extrempunkte</b> von \\(${fx}\\):</p><ol><li>\\(f'(x)=${fTex(d1)}\\), \\(f''(x)=${fTex(d2)}\\)</li><li>\\(f'(x)=0\\) lösen: ${A.ex.length?A.ex.map((e,i)=>`\\(x_${i+1}=${fmt(e.x,4)}\\)`).join(', '):'keine Lösung, also keine Extremstellen'}</li>`;
  if(A.ex.length)h+=`<li>In \\(f''\\) einsetzen: ${A.ex.map(e=>`\\(f''(${fmt(e.x,3)})=${fmt(e.v,3)}${e.k==='H'?'<0':e.k==='T'?'>0':'=0'}\\)`).join('; ')}</li><li>y-Werte aus \\(f\\): ${A.ex.map(e=>`<b>${e.k==='H'?'Hochpunkt':e.k==='T'?'Tiefpunkt':'Sattelpunkt'} \\(${e.k}${pt(e.x,e.y)}\\)</b>`).join(', ')}</li>`;
  h+='</ol>';if(/kurvendiskussion|untersuch/.test(low))h+=`<p><b>Wendepunkt:</b> ${A.w.length?A.w.map(w=>`\\(W${pt(w.x,w.y)}\\)`).join(', '):'keiner'}<br><b>Nullstellen:</b> ${A.n.length?A.n.map(x=>`\\(${fmt(x,4)}\\)`).join('; '):'keine'}</p>`;return h+fnBtns(f)}
 if(/wende/.test(low)){const A=analyze(f);const d1=math.derivative(math.parse(normExpr(f)),'x'),d2=math.derivative(d1,'x');return `<p><b>Wendepunkt</b> von \\(${fx}\\):</p><ol><li>\\(f''(x)=${fTex(d2)}\\)</li><li>\\(f''(x)=0\\): ${A.w.length?A.w.map(w=>`\\(x=${fmt(w.x,4)}\\)`).join(', '):'keine Lösung, also kein Wendepunkt'}</li>${A.w.length?`<li>y-Wert aus \\(f\\): <b>${A.w.map(w=>`\\(W${pt(w.x,w.y)}\\)`).join(', ')}</b></li>`:''}</ol><p><small>Die Kontrolle mit \\(f'''\\) lasst ihr laut Lehrkraft weg.</small></p>`+fnBtns(f)}
 if(/nullstelle|schneidet die x|f\(x\)\s*=\s*0(?![.,\d])/.test(low)){const A=analyze(f);return `<p><b>Nullstellen</b> von \\(${fx}\\): \\(f(x)=0\\)</p><p>${A.n.length?A.n.map((x,i)=>`\\(x_${i+1}\\approx${fmt(x,4)}\\)`).join(', '):'keine reellen Nullstellen gefunden (im Bereich −60 bis 60).'}</p><p><small>Händisch: bei quadratischen Gleichungen die Lösungsformel, sonst \\(x\\) herausheben oder Technologie.</small></p>`+fnBtns(f)}
 if(/monoton|steigt|fällt|steigend|fallend/.test(low)){const A=analyze(f),xs=A.ex.map(e=>e.x).sort((a,b)=>a-b),pts=[-Infinity,...xs,Infinity];let h=`<p><b>Monotonie</b> von \\(${fx}\\): Extremstellen ${xs.length?xs.map(x=>fmt(x,3)).join('; '):'keine'}.</p><ul>`;
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],m=!isFinite(a)?b-1:!isFinite(b)?a+1:(a+b)/2,s=F.d1(isFinite(m)?m:0);h+=`<li>\\(${!isFinite(a)?'(-\\infty':'['+fmt(a,3)};${!isFinite(b)?'\\infty)':fmt(b,3)+']'}\\): \\(f'(${fmt(m,2)})=${fmt(s,3)}\\) → <b>streng monoton ${s>0?'steigend':'fallend'}</b></li>`}return h+'</ul>'+fnBtns(f)}
 if(/zweite|2\.\s*ableitung|f''|f″/.test(low)){const d1=math.derivative(math.parse(normExpr(f)),'x'),d2=math.derivative(d1,'x');return `<p>\\(${fx}\\)</p>\\[f'(x)=${fTex(d1)}\\]\\[f''(x)=${fTex(d2)}\\]`+(x0!=null?`<p>\\(f''(${fmt(x0)})=${fmt(F.d2(x0),4)}\\) → ${F.d2(x0)>0?'positiv gekrümmt':F.d2(x0)<0?'negativ gekrümmt':'mögliche Wendestelle'}</p>`:'')+fnBtns(f)}
 if(x0!=null&&(/['′]|momentan|steigung|änderungsrate|differentialquot|ableitung an|geschwindigkeit/.test(low))){const r=derivSteps(f,g.v);return r.h+`<p>Stelle einsetzen: \\(${g.v==='t'?"s'":"f'"}(${fmt(x0)})=${fmt(F.d1(x0),4)}\\)</p><p><small>Das ist die momentane Änderungsrate an der Stelle ${fmt(x0)} (Steigung der Tangente).</small></p>`+fnBtns(f)}
 let m=q.match(new RegExp("\\b[fs]\\s*\\(\\s*("+NUMRE+")\\s*\\)"));if(m){const a=num(m[1]);return `<p>\\(f(${fmt(a)})=${fmt(F.f(a),6)}\\)</p><p><small>Funktionswert: x-Wert einsetzen und ausrechnen.</small></p>`+fnBtns(f)}
 const r=derivSteps(f,g.v);return r.h+fnBtns(f)}
/* --- Aufgaben finden --- */
function taskCard(t,full){const head=t.exam?`Probe-SA ${t.exam}, Aufgabe ${t.num}`:`Aufgabe ${tNum(t)}${t.sec==='aen3'?' (3. Kl.)':''}`;
 return `<p><b>${head}: ${esc(t.t)}</b>${t.p?` <small>(S. ${t.p})</small>`:''}</p>${full?`<div class="bQ">${t.q||''}</div>`:''}${t.parts.map((p,i)=>`<details class="bSol"><summary>${p.l?p.l+') ':''}${esc(strip(p.q||'Lösung').slice(0,90))}${strip(p.q||'').length>90?'…':''}</summary>${p.q&&full?`<div class="bQ">${p.q}</div>`:''}<ol>${p.steps.map(s=>`<li>${s}</li>`).join('')}</ol></details>`).join('')}<div class="bRow"><button data-bopen="${esc(t.id)}">Aufgabe öffnen</button></div>`}
function findTasks(q){const low=q.toLowerCase();const out=[];const all=TASKS.concat(EXAM_T);
 const pm=low.match(/(?:probe|gruppe)[^\d]*?\b([ab])\b.*?(?:aufgabe|nr\.?|nummer)?\s*(\d)/)||low.match(/(?:aufgabe|nr\.?)\s*(\d)\b.*(?:gruppe|probe)\s*([ab])\b/);
 if(pm){const g=/[ab]/.test(pm[1])?pm[1]:pm[2],n=/[ab]/.test(pm[1])?pm[2]:pm[1];const t=EXAM_T.find(t=>t.exam==='Gruppe '+g.toUpperCase()&&t.num===n);if(t)return[t]}
 const m=low.match(/\b([12])\s*[.,]\s*(\d{2})\b/);if(m){const n=m[1]+'.'+m[2],k3=/3\.\s*kl|dritte|3\. klasse/.test(low);const c=all.filter(t=>!t.exam&&(t.num===n||tNum(t)===n||t.id===n||t.id==='M'+n||t.id==='K3-'+n||t.id==='K3-M'+n));c.sort((a,b)=>((a.sec==='aen3')===k3?-1:1)-((b.sec==='aen3')===k3?-1:1));if(c.length)return c.slice(0,2)}
 const words=low.replace(/[^a-zäöüß0-9\- ]/g,' ').split(/\s+/).filter(w=>w.length>=5&&!/aufgabe|zeige|erkläre|lösung|bitte|beispiel|welche|kannst/.test(w));if(!words.length)return out;
 return all.map(t=>{const s=(t.t+' '+strip(t.q||'')).toLowerCase();let sc=0;words.forEach(w=>{if(t.t.toLowerCase().includes(w))sc+=3;else if(s.includes(w))sc+=1});return[sc,t]}).filter(x=>x[0]>=3).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1])}
/* --- Kontext (Teilaufgabe, Schritt, Kasten, Karte) --- */
function ruleExplain(s){const r=[],t=String(s);
 if(/\\lim/.test(t))r.push('<b>Grenzwert:</b> Das Intervall wird immer kleiner gemacht (z → x). So wird aus der mittleren Änderungsrate die momentane.');
 if(/\\frac\{[^{}]*\([^{}]*\)\s*-\s*[^{}]*\}\{/.test(t)||/\\frac\{\d[\d{},]*\s*-\s*\d/.test(t))r.push('<b>Differenzenquotient:</b> (Endwert − Anfangswert) geteilt durch (Ende − Anfang). Ergibt die mittlere Änderungsrate.');
 if(/(['′]\s*\(\s*[a-z]\s*\)\s*=)|ableit|Potenzregel/i.test(t))r.push('<b>Ableiten:</b> Potenzregel (Hochzahl nach vorne, Hochzahl minus 1), Faktoren bleiben stehen, Konstanten fallen weg.');
 if(/\\pm|x_\{1,2\}|Lösungsformel/.test(t))r.push('<b>Quadratische Gleichung:</b> mit der Lösungsformel \\(x_{1,2}=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}\\) lösen.');
 if(/(''|″)\s*\(/.test(t)&&/[<>]\s*0/.test(t))r.push('<b>Art bestimmen:</b> \\(f\'\'<0\\) → Hochpunkt (negativ gekrümmt), \\(f\'\'>0\\) → Tiefpunkt (positiv gekrümmt).');
 if(/(['′])\s*\(\s*[a-z]\s*\)\s*=\s*0|=0\\Rightarrow/.test(t)&&!/''/.test(t))r.push('<b>Waagrechte Tangente:</b> An Extremstellen ist die Steigung 0, deshalb \\(f\'(x)=0\\) setzen.');
 if(/''\s*\(\s*[a-z]\s*\)\s*=\s*0|″\(x\)=0/.test(t))r.push('<b>Wendestelle:</b> Dort ändert sich die Krümmung, deshalb \\(f\'\'(x)=0\\) setzen.');
 if(/3\{,\}6|3,6|km\/h/.test(t))r.push('<b>Umrechnen:</b> m/s mal 3,6 ergibt km/h.');
 if(/%/.test(t))r.push('<b>Prozent:</b> Dezimalzahl mal 100 ergibt Prozent (0,15 = 15 %).');
 if(/\by\s*=|d\s*=|k\s*=|Achsenabschnitt|Steigung k/.test(t))r.push('<b>Gerade</b> \\(y=k\\cdot x+d\\): \\(k\\) ist die Steigung, \\(d\\) bekommst du, indem du den Punkt einsetzt.');
 if(/im Mittel|momentan|pro (Minute|Woche|Jahr|Sekunde|Stunde)|Interpretation/.test(t))r.push('<b>Antwortsatz:</b> Zeitpunkt/Zeitraum, was sich ändert, Zahl mit Einheit, „im Mittel“ bzw. „momentan“.');
 if(!r.length&&/\d/.test(t))r.push('<b>Einsetzen und ausrechnen:</b> Die Werte aus der Angabe bzw. den vorigen Schritten werden eingesetzt und mit dem Taschenrechner ausgerechnet.');
 return r}
function partTopicText(t,p){return (t.t+' '+strip(t.q||'')+' '+strip(p.q||'')+' '+(p.steps||[]).map(strip).join(' '))}
function partMode(t,p){const s=partTopicText(t,p).toLowerCase(),k=topicMain(strip(p.q||'')+' '+t.t)||topicMain(s);return(KB[k]&&KB[k].mode)||((p.chk||[]).some(c=>c.expr)?'abl':'mix')}
function similar(mode){const g=gen(mode||'mix');let h=`<p><b>Ähnliche Übungsaufgabe:</b></p><div class="bQ">${g.q}${g.fig?fig(g.fig):''}</div>`;
 if(g.mc)h+=`<p>${g.mc.map((o,i)=>`${String.fromCharCode(97+i)}) ${esc(o)}`).join('<br>')}</p>`;
 h+=`<details class="bSol"><summary>Lösung zeigen</summary>${g.inputs?`<p>${g.inputs.map(i=>`${esc(i.lab)} <b>${i.expr!=null?esc(i.expr):fmt(i.v,4)}</b>`).join('<br>')}</p>`:''}${g.signs?`<p>Vorzeichen f, f′, f″: <b>${g.signs.join(' , ')}</b></p>`:''}${g.mc&&g.sol!=null?`<p>Richtig: <b>${esc(g.mc[g.sol])}</b></p>`:''}<ol>${(g.steps||[]).map(s=>`<li>${s}</li>`).join('')}</ol></details><div class="bRow"><button data-bq="Gib mir eine ähnliche Aufgabe">Noch eine</button><a class="btn" href="#training">Zum Training</a></div>`;return h}
function kbHTML(k,what){const e=KB[k];if(!e)return '';let h=`<p><b>${e.t}</b></p>`;if(what==='ex')h+=e.ex?`<p><b>Beispiel:</b> ${e.ex}</p>`:'';else if(what==='tip')h+=`<p>💡 ${e.tip||'Lies dir den Kasten im Theorieteil nochmal durch und rechne ein Beispiel.'}</p>`;else h+=`<p>${e.a}</p>${e.ex?`<p><b>Beispiel:</b> ${e.ex}</p>`:''}`;
 h+='<div class="bRow">';if(e.jump)h+=`<a class="btn" href="#theorie" data-jump="${e.jump}">Im Theorieteil ansehen</a>`;if(e.mode)h+=`<button data-bmode="${e.mode}">Übungsaufgabe dazu</button>`;if(e.deck)h+=`<button data-bcard="${e.deck}">Lernkarte dazu</button>`;(e.go||[]).forEach(([hh,l])=>h+=`<a class="btn" href="${hh}">${l}</a>`);return h+'</div>'}
function cardQuiz(deck){const cs=CARDS.filter(c=>!deck||c.d===deck);const c=cs[Math.floor(Math.random()*cs.length)];return `<p><b>Lernkarte${deck?' ('+esc(DECKS.find(d=>d.id===c.d).t)+')':''}:</b></p><div class="bQ">${c.f}</div><details class="bSol"><summary>Antwort zeigen</summary>${c.b}</details><div class="bRow"><button data-bcard="${c.d}">Noch eine Karte</button></div>`}
function checkResult(q,p){if(!p||!p.chk)return null;const nums=(q.replace(/−/g,'-').replace(/[a-zäöü]\s*['′]*\s*\(\s*-?\d+(?:[.,]\d+)?\s*\)/gi,'').match(/-?\d+(?:[.,]\d+)?/g)||[]).map(num);const g=grabFn(q);
 const res=p.chk.map(c=>{if(c.expr)return[c.lab,g?sameExpr(g.f,c.expr):null];const tol=c.tol!=null?c.tol:Math.max(0.011,Math.abs(c.v)*0.006);return[c.lab,nums.length?nums.some(v=>Math.abs(v-c.v)<=tol):null]});
 const given=res.filter(r=>r[1]!==null);if(!given.length)return '<p>Ich habe in deiner Nachricht kein Ergebnis gefunden. Schreib z. B. „Mein Ergebnis: 4,5“.</p>';const all=given.every(r=>r[1]);
 return `<p>${all?'✅ <b>Stimmt!</b>':'Ich habe dein Ergebnis mit der Lösung verglichen:'}</p><ul>${res.map(r=>`<li>${esc(r[0])}: ${r[1]===null?'<small>(nicht angegeben)</small>':r[1]?'✅ richtig':'❌ noch nicht'}</li>`).join('')}</ul>${all?'':'<p>Tipp: Lass dir den ersten Schritt zeigen und rechne von dort weiter.</p><div class="bRow"><button data-bq="Wie fange ich hier an?">Ersten Schritt zeigen</button><button data-bq="Erklär mir die Lösung Schritt für Schritt">Ganze Lösung</button></div>'}`}
function ctxAnswer(q,low){const r=ctx.ref;if(!r)return null;
 if(r.task){const t=r.task,k=topicOf(t.t+' '+t.parts.map(p=>strip(p.q||'')).join(' '));
  if(/lösung|ganze|zeig/.test(low))return taskCard(t,false);
  if(/tipp|hinweis/.test(low))return `<p>💡 ${(KB[k]&&KB[k].tip)||'Schreib zuerst auf, was gegeben und was gesucht ist.'}</p><p><small>Tipp: Klick auf ✷ neben einer Teilaufgabe, dann helfe ich dir genau dort.</small></p>`;
  if(/ähnlich|übung/.test(low))return similar(partMode(t,t.parts[0]));
  if(/können|regel|theorie|wissen/.test(low)&&k)return `<p>Dafür brauchst du vor allem:</p>${kbHTML(k)}`}
 if((r.box||r.card||r.sel||r.ch)&&(grabFn(q)||/\b[12][.,]\d{2}\b/.test(low)))return null;
 if(r.part||r.cur){const t=r.t,p=r.part||{q:r.cur.q,steps:r.cur.steps||[],chk:(r.cur.inputs||[]).map(i=>({lab:i.lab,v:i.v,expr:i.expr}))};const steps=p.steps||[];
  if(r.si!=null){const si=r.si;
   if(/nächste|danach|weiter/.test(low)){if(si+1>=steps.length)return '<p>Das war schon der letzte Schritt. 🎉</p>';r.si=si+1;return `<p><b>Schritt ${si+2}:</b></p><div class="bQ">${steps[si+1]}</div><ul>${ruleExplain(steps[si+1]).map(x=>`<li>${x}</li>`).join('')}</ul>${si+2<steps.length?'<div class="bRow"><button data-bq="Was ist der nächste Schritt?">Nächster Schritt</button></div>':''}`}
   if(/woher|zahl|kommt/.test(low))return `<p>Die Zahlen kommen aus der Angabe und den Schritten davor:</p>${t?`<div class="bQ">${p.q||''}</div>`:''}${si?`<ol>${steps.slice(0,si).map(s=>`<li>${s}</li>`).join('')}</ol>`:'<p>Das ist der erste Schritt, die Zahlen stehen direkt in der Angabe.</p>'}`;
   if(/erklär|einfacher|genau|schritt|versteh|warum|wieso/.test(low)){const ex=ruleExplain(steps[si]);return `<p><b>Schritt ${si+1}:</b></p><div class="bQ">${steps[si]}</div><p><b>Was hier passiert:</b></p><ul>${ex.map(x=>`<li>${x}</li>`).join('')}</ul>${si+1<steps.length?'<div class="bRow"><button data-bq="Was ist der nächste Schritt?">Nächster Schritt</button></div>':''}`}}
  if(/versteh|kapier|einfacher|grundlag|zu schwer|check|bei null|von vorne|keine ahnung/.test(low)){const k=topicMain(strip(p.q||'')+' '+(t?t.t:''))||topicMain(steps.map(strip).join(' '));const bk=bTopic(strip(p.q||'')+' '+(t?t.t:''),steps.map(strip).join(' '));if(bk&&BASE[bk])return `<p>Kein Stress, wir machen das ganz in Ruhe. 🙂 Vergiss kurz die Aufgabe. Wir schauen uns zuerst die Idee mit ganz leichten Zahlen an.</p>${baseHTML(bk,true,true)}<p><b>Und jetzt zurück zu deiner Aufgabe.</b> Dein allererster Schritt: ${BASE[bk].first}</p><div class="bRow"><button data-bq="Wie fange ich hier an?">🚀 Ersten Schritt dieser Aufgabe zeigen</button><button data-beasy="${bk}">🟢 Erst eine leichte Aufgabe</button></div>`;const e=KB[k];return `<p><b>Ganz einfach erklärt</b></p>${e?`<div class="bQ"><b>${e.t}:</b> ${e.a}</div>`:''}<p><b>Was du hier machst, in kleinen Schritten:</b></p><ol>${steps.map((s,i)=>`<li>${(ruleExplain(s)[0])||'Rechne den nächsten Wert aus, der in der Angabe gesucht ist.'}</li>`).join('')}</ol>${e&&e.tip?`<p>💡 ${e.tip}</p>`:''}<div class="bRow"><button data-bq="Wie fange ich hier an?">🚀 Ersten Schritt zeigen</button><button data-bq="Gib mir eine ähnliche Aufgabe">🔄 Leichteres Beispiel</button></div>`}
  if(/was muss ich|genau machen|methode|vorgehen|welche formel/.test(low)){const k=topicMain(strip(p.q||'')+' '+(t?t.t:''))||topicMain(steps.map(strip).join(' '));const bk=bTopic(strip(p.q||'')+' '+(t?t.t:''),steps.map(strip).join(' '));if(bk&&BASE[bk]){const B=BASE[bk];return `<p><b>Kurz gesagt:</b> ${B.why}</p><p class="zeroS">Das machst du hier:</p><ol class="zeroSteps">${B.steps.map((s,i)=>`<li><span>Schritt ${i+1}</span>${s}</li>`).join('')}</ol><p>👉 <b>Fang nur mit Schritt 1 an.</b> ${B.first}</p><div class="bRow"><button data-bq="Wie fange ich hier an?">🚀 Ersten Schritt zeigen</button><button data-bq="Ich verstehe das nicht, fang bei Null an">🧱 Versteh ich nicht</button></div>`}return `<p><b>Das ist hier zu tun:</b></p>${k?kbHTML(k):''}<p>Die Lösung hat <b>${steps.length} Schritt${steps.length===1?'':'e'}</b>. Versuch es zuerst selbst.</p><div class="bRow"><button data-bq="Wie fange ich hier an?">🚀 Ersten Schritt zeigen</button><button data-bq="Erklär mir die Lösung Schritt für Schritt">🪜 Alle Schritte</button></div>`}
  if(/anfang|fange|fang |beginn|start|erste/.test(low))return steps.length?`<p><b>So fängst du an:</b></p><div class="bQ">${steps[0]}</div><ul>${ruleExplain(steps[0]).map(x=>`<li>${x}</li>`).join('')}</ul><p>Versuch jetzt selbst weiterzurechnen.</p><div class="bRow"><button data-bq="Was ist der nächste Schritt?">Nächster Schritt</button></div>`:null;
  if(/tipp|hinweis|hilf/.test(low)){const k=topicMain(strip(p.q||'')+' '+(t?t.t:''))||topicMain(partTopicText(t||{t:'',q:''},p));return `<p>💡 <b>Tipp</b> (ohne Lösung):</p><p>${(KB[k]&&KB[k].tip)||'Schreib zuerst auf, was gegeben und was gesucht ist.'}</p>${KB[k]?`<p><small>Passende Regel: ${KB[k].t}</small></p>`:''}<div class="bRow"><button data-bq="Wie fange ich hier an?">Ersten Schritt zeigen</button></div>`}
  if(/nächste/.test(low)){const shown=r.next||1;r.next=shown+1;return shown<steps.length?`<p><b>Schritt ${shown+1}:</b></p><div class="bQ">${steps[shown]}</div><ul>${ruleExplain(steps[shown]).map(x=>`<li>${x}</li>`).join('')}</ul>${shown+1<steps.length?'<div class="bRow"><button data-bq="Was ist der nächste Schritt?">Nächster Schritt</button></div>':''}`:'<p>Das war schon der letzte Schritt. 🎉</p>'}
  if(/lösung|schritt für schritt|ganze|vorrechnen|rechenweg zeigen/.test(low))return `<p><b>Lösung Schritt für Schritt:</b></p><ol class="bSteps">${steps.map(s=>`<li>${s}<ul>${ruleExplain(s).map(x=>`<li>${x}</li>`).join('')}</ul></li>`).join('')}</ol>`;
  if(/antwortsatz|satz|interpret|formulier/.test(low)){const last=steps.filter(s=>/im Mittel|momentan|Nach |Genau |Von |In den/.test(s));return `${kbHTML('int')}${last.length?`<p><b>Antwortsatz für diese Aufgabe:</b></p><div class="bQ">${last[last.length-1]}</div>`:''}`}
  if(/ähnlich|noch eine|übung|üben/.test(low))return similar(r.cur?r.cur.m:partMode(t,p));
  if(/prüf|ergebnis|stimmt|richtig|kontrollier|habe|hab|mein/.test(low)){if(!/\d|x/.test(q.replace(/prüf.*?(rechenweg|ergebnis)/i,'')))return '<p>Schreib mir dein Ergebnis, z. B. „Mein Ergebnis: 4,5“ oder „f′(x)=3x^2-12x+9“. Ich vergleiche es mit der Lösung.</p>';return checkResult(q,p)||'<p>Zu dieser Teilaufgabe gibt es kein Ergebnis zum Vergleichen. Vergleiche deinen Satz mit der Lösung.</p>'}
  if(/warum|wieso|weshalb|regel|theorie/.test(low)){const k=topicMain(strip(p.q||'')+' '+(t?t.t:''))||topicMain(steps.map(strip).join(' '));return k?`<p>Dahinter steckt diese Regel:</p>${kbHTML(k)}`:null}}
 if(r.box||r.card||r.sel||r.ch){const src=r.box||r.sel||(r.card?strip(r.card.f)+' '+strip(r.card.b):'')||r.ch.t;const base=CH_TOPIC[r.chId||(r.ch&&r.ch.id)]||(r.card&&{aen:'dq',mom:'mom',int:'int',abl:'abl',weg:'weg',kurv:null,tech:'tech',fehl:null}[r.card.d])||null;const k=topicOf(low)&&!/^(erklär|gib|wie|hast|frag|stell|fass)/.test(low)?topicOf(low):(topicMain(src)&&(!base||r.sel||r.card)?topicMain(src):base)||topicOf(low);
  if(/beispiel/.test(low))return k?kbHTML(k,'ex')+(KB[k].mode?similar(KB[k].mode):''):null;
  if(/merkhilfe|eselsbrücke|merken/.test(low))return k?kbHTML(k,'tip'):null;
  if(/frag mich|prüfungsfrage|abfragen|ähnliches/.test(low))return cardQuiz(r.card?r.card.d:(k&&KB[k]&&KB[k].deck));
  if(/sa vor|schularbeit|prüfung/.test(low)){const ts=findTasks(src).slice(0,3);const mode=k&&KB[k]&&KB[k].mode;return `<p>Bei der Schularbeit kommt das oft als Rechen- oder Interpretationsaufgabe vor.${ts.length?' Passende Aufgaben aus dem Buch:':''}</p>${ts.map(t=>`<div class="bRow"><button data-bopen="${esc(t.id)}">${esc(t.exam?'Probe-SA '+t.exam+' '+t.num:'Aufgabe '+tNum(t))}: ${esc(t.t)}</button></div>`).join('')}${mode?similar(mode):''}`}
  if(/zusammen|überblick|kapitel/.test(low)&&r.ch){const d=document.createElement('div');d.innerHTML=r.ch.html;const bx=[...d.querySelectorAll('.def')].map(b=>b.innerHTML);return `<p><b>${esc(r.ch.t)} – das Wichtigste:</b></p>${bx.map(b=>`<div class="bQ">${b}</div>`).join('')}<div class="bRow"><a class="btn" href="#theorie" data-jump="${r.ch.id}">Kapitel öffnen</a></div>`}
  if(k)return kbHTML(k)}
 return null}
const FORMELN=R2`<div class="fs"><section><h4>Änderungsmaße</h4><p>absolute Änderung: \(f(b)-f(a)\)</p><p>relative Änderung: \(\frac{f(b)-f(a)}{f(a)}\) (mal 100 → %)</p><p>mittlere Änderungsrate (Differenzenquotient): \(\frac{f(b)-f(a)}{b-a}\) = Sekantensteigung</p><p>momentane Änderungsrate (Differentialquotient): \(f'(x)=\lim\limits_{z\to x}\frac{f(z)-f(x)}{z-x}\) = Tangentensteigung</p></section>
<section><h4>Ableitungsregeln</h4><p>Potenz: \((x^n)'=n\cdot x^{n-1}\)</p><p>Konstante: \((c)'=0\) · Faktor: \((c\cdot f)'=c\cdot f'\) · Summe: \((f\pm g)'=f'\pm g'\)</p><p>\((\sqrt x)'=\frac{1}{2\sqrt x}\) · \(\left(\frac1x\right)'=-\frac1{x^2}\) · \((e^x)'=e^x\)</p></section>
<section><h4>Bewegung</h4><p>\(v(t)=s'(t)\) · \(a(t)=v'(t)=s''(t)\)</p><p>Stillstand: \(v(t)=0\) · \(a<0\): wird langsamer</p><p>m/s \(\cdot 3{,}6\) = km/h</p></section>
<section><h4>Kurvendiskussion</h4><p>Extremstellen: \(f'(x)=0\), dann \(f''<0\) → Hochpunkt, \(f''>0\) → Tiefpunkt</p><p>Wendestelle: \(f''(x)=0\)</p><p>y-Wert immer aus \(f\) (nicht aus \(f'\))</p><p>\(f'>0\): steigend · \(f'<0\): fallend · \(f''>0\): positiv gekrümmt ☺ · \(f''<0\): negativ gekrümmt ☹</p></section>
<section><h4>Tangente</h4><p>\(y=k\cdot x+d\) mit \(k=f'(x_0)\), Punkt \(P(x_0\,|\,f(x_0))\) einsetzen → \(d\)</p></section>
<section><h4>Lösungsformel</h4><p>\(ax^2+bx+c=0\Rightarrow x_{1,2}=\frac{-b\pm\sqrt{b^2-4ac}}{2a}\)</p></section></div>`;
function openForm(){const d=$('#formDlg');if(!d)return;if(!d.dataset.ok){$('#formBody').innerHTML=fixMath(FORMELN)+ggSheetHTML('form');typeset($('#formBody'));d.dataset.ok=1}d.showModal()}
/* --- Freitext verstehen: Normalisieren, Tippfehler, Synonyme --- */
const asc=s=>String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const VOCAB=('ableitung ableitungen ableiten leite erste zweite dritte extrempunkt extrempunkte extremstelle extremstellen hochpunkt hochpunkte tiefpunkt tiefpunkte wendepunkt wendepunkte wendestelle nullstelle nullstellen monotonie monoton steigend fallend krümmung gekrümmt linksgekrümmt rechtsgekrümmt tangente tangenten sekante differenzenquotient differentialquotient änderungsrate änderungsmaß änderung momentane momentan mittlere absolute relative prozentuelle geschwindigkeit beschleunigung bremsweg interpretieren interpretiere interpretation sachzusammenhang antwortsatz aufgabe aufgaben beispiel beispiele schularbeit probeschularbeit lernkarte lernkarten übungsaufgabe übung training taschenrechner plotter grenzwert potenzregel summenregel faktorregel konstante funktion funktionen funktionswert steigung steigungswinkel maximum minimum maximal minimal kurvendiskussion intervall einheit einheiten erklär erkläre erklären bedeutet bedeutung unterschied unterschiede berechne berechnen rechne ausrechnen theorie kapitel lösung lösungen lösungsweg schritt schritte wertetabelle gleichung quadratisch lösungsformel polynomfunktion polynom sattelpunkt stillstand zeitpunkt intervall durchschnittlich global lokale lokal technologie geogebra herausheben differenzieren eselsbrücke merkhilfe krümmungsverhalten momentangeschwindigkeit durchschnittsgeschwindigkeit').split(' ');
const VA=VOCAB.map(asc);
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<mn)mn=c[j]}if(mn>max)return max+1;p=c}return p[b.length]}
const KEEP=new Set('funktioniert funktioniere funktionierts schreibe schreiben schreibt rechnet rechnen brauche brauchst welche welcher welches zeige wieviel kommen kommt punkte fragen frage stimmt richtig falsch verstehe einfach genau nochmal warum wieso danke bitte gerade steigt wächst nimmt zunimmt abnimmt sinkt berechnet ergebnis ergibt einsetzen stelle stellen werte punkt zeichne zeichnen graphen erklärt heißt bedeuten passiert lerne lernen wurzel hilfe schwer schwere leicht schnell langsam kosten gewinn temperatur wasser sekunden minuten stunden meter kilometer zeitraum fläche länge seite seiten gleich wenn immer kannst könntest möchte würde weiter zurück anfangen fange beginne gehen gehört gemacht machen nächste letzte ersten zweiten dritten'.split(' ').map(asc));
function fixWord(w){const lw=w.toLowerCase();if(lw.length<5||/[\d^()=+*\/]/.test(lw))return w;const a=asc(lw);if(KEEP.has(a))return w;let i=VA.indexOf(a);if(i>=0)return VOCAB[i];
 const max=a.length>=9?2:1;let best=null,bd=max+1;for(let k=0;k<VA.length;k++){if(VA[k][0]!==a[0])continue;const d=lev(a,VA[k],max);if(d<bd){bd=d;best=k}}return best!=null&&bd<=max?VOCAB[best]:w}
const SYN=[[/\bdifferenzier\w*/g,'ableiten'],[/\b([fs]) ?zwei ?strich/g,"$1''"],[/\b([fs]) ?strich/g,"$1'"],[/\bx[- ]achse/g,'x-achse'],[/\by[- ]achse/g,'y-achse'],[/\bderivative\b|\bderivat\b/g,'ableitung'],[/\babl\.\s/g,'ableitung '],[/\b1\.\s*ableitung|\berste ableitung/g,'ableitung'],[/\b2\.\s*ableitung/g,'zweite ableitung'],[/\b3\.\s*ableitung/g,'dritte ableitung'],
 [/höchste[nrs]? (punkt|stelle|wert)|scheitel(punkt)?|gipfel/g,'hochpunkt'],[/tiefste[nrs]? (punkt|stelle|wert)/g,'tiefpunkt'],[/schnittpunkte? mit der x-?achse|x-?achsen?schnittp\w*|wo schneidet .* x-?achse/g,'nullstellen'],
 [/wo (steigt|fällt)|wann (steigt|fällt)|steigt oder fällt|zu- ?(oder|und) abnehm\w*/g,'monotonie'],[/durchschnittsgeschwindigkeit/g,'mittlere geschwindigkeit'],[/momentangeschwindigkeit/g,'momentane geschwindigkeit'],
 [/durchschnittliche (änderungsrate|steigung)/g,'mittlere änderungsrate'],[/\bkrümmungsverhalten\b/g,'krümmung'],[/(quadrat)?wurzel ?(aus |von )?x\b|√\s*x\b|sqrt\s*\(?\s*x\s*\)?/g,'√(x)'],[/\bwendestelle/g,'wendepunkt'],[/\bextremstelle/g,'extrempunkt'],[/\bkurvendisk\w*/g,'kurvendiskussion'],[/\bdq\b/g,'differenzenquotient'],
 [/steht .{0,20}(still|ruhig)|bleibt stehen|zum stehen|kommt zum stillstand|hält an|umkehr\w*|kehrt um/g,'stillstand'],[/schneller wird|langsamer wird/g,'beschleunigung'],[/\bwie geht\b/g,'wie funktioniert']];
function normQ(q){let s=String(q).replace(/[’`´]/g,"'").replace(/\s+/g,' ').trim();
 s=s.replace(/[A-Za-zÄÖÜäöüß]{5,}/g,fixWord);
 let low=s.toLowerCase();for(const [r,t] of SYN)low=low.replace(r,t);
 // "aufgabe 114" / "1 14" → 1.14
 low=low.replace(/\b(aufgabe|bsp|beispiel|nr)\.?\s*([12])\s*[ .,\/]?\s*(\d{2})\b/g,'$1 $2.$3');
 // Groß/Klein des Originals bei Formeln behalten: nur Wortteile tauschen
 return low}
/* --- FAQ (häufige freie Fragen) --- */
const FAQ=[
 [/unterschied.*(differenzen|mittler).*(differential|momentan)|unterschied.*(differential|momentan).*(differenzen|mittler)|mittlere.*momentane.*unterschied/,R2`<p><b>Mittlere vs. momentane Änderungsrate</b></p><ul><li><b>Differenzenquotient</b> \(\frac{f(b)-f(a)}{b-a}\): Änderung <b>im Mittel</b> über ein <b>Intervall</b> = Steigung der <b>Sekante</b>.</li><li><b>Differentialquotient</b> \(f'(x_0)\): Änderung <b>an einer Stelle</b> (momentan) = Steigung der <b>Tangente</b>. Er ist der Grenzwert der Differenzenquotienten.</li></ul><p>Im Antwortsatz: „im Mittel“ bzw. „momentan / zu diesem Zeitpunkt“.</p>`,['Was ist der Differenzenquotient?','Was ist der Differentialquotient?']],
 [/unterschied.*absolut.*relativ|unterschied.*relativ.*absolut/,R2`<p><b>Absolut vs. relativ</b></p><ul><li><b>absolut:</b> \(f(b)-f(a)\), Einheit wie \(f\) (z. B. +12 €)</li><li><b>relativ:</b> \(\frac{f(b)-f(a)}{f(a)}\), ohne Einheit, oft in % (z. B. +15 %)</li></ul><p>Beispiel: von 80 € auf 92 € → absolut +12 €, relativ +15 %.</p>`,['Was ist die relative Änderung?']],
 [/unterschied.*stelle.*punkt|unterschied.*punkt.*stelle|extremstelle.*extrempunkt|stelle oder punkt/,R2`<p><b>Stelle vs. Punkt</b></p><p>Die <b>Stelle</b> ist nur der x-Wert (z. B. \(x=2\)). Der <b>Punkt</b> hat x- und y-Wert, z. B. \(H(2\,|\,5)\). Wird nach dem Punkt gefragt, musst du den y-Wert mit \(f(2)\) ausrechnen.</p>`,[]],
 [/unterschied.*(sekante|tangente)|sekante.*tangente/,R2`<p><b>Sekante vs. Tangente</b></p><p>Die <b>Sekante</b> schneidet den Graphen in zwei Punkten, ihre Steigung ist der Differenzenquotient. Die <b>Tangente</b> berührt den Graphen in einem Punkt, ihre Steigung ist \(f'(x_0)\).</p>`,['Wie stelle ich eine Tangente auf?']],
 [/warum.*(f'|ableitung).*(= ?0|null).*(extrem|hoch|tief)|warum.*(extrem|hoch|tief).*(f'|ableitung).*(= ?0|null)|warum.*waagrecht/,R2`<p>Am Hoch- oder Tiefpunkt hört der Graph kurz auf zu steigen bzw. zu fallen. Die Tangente ist dort <b>waagrecht</b>, also Steigung 0. Deshalb gilt an Extremstellen \(f'(x)=0\).</p><p>\(f''\) zeigt dann, welche Art: \(f''<0\) Hochpunkt (☹-Bogen), \(f''>0\) Tiefpunkt (☺-Bogen).</p>`,['Extrempunkte von x^3-6x^2+9x+1']],
 [/kurvendiskussion|vorgehen|rechenschema|schema|reihenfolge/,R2`<p><b>Kurvendiskussion, Schritt für Schritt</b></p><ol><li>\(f'(x)\) und \(f''(x)\) bilden</li><li><b>Nullstellen:</b> \(f(x)=0\)</li><li><b>Extremstellen:</b> \(f'(x)=0\), dann in \(f''\) einsetzen (\(<0\) Hochpunkt, \(>0\) Tiefpunkt), y-Wert aus \(f\)</li><li><b>Wendestelle:</b> \(f''(x)=0\), y-Wert aus \(f\)</li><li><b>Monotonie</b> zwischen den Extremstellen, <b>Krümmung</b> links und rechts der Wendestelle</li></ol><p>Schick mir eine Funktion, z. B. „Kurvendiskussion von x^3-6x^2+9x+1“, dann rechne ich alles vor.</p>`,['Kurvendiskussion von x^3-6x^2+9x+1']],
 [/f''\s*(\(x\))?\s*=\s*0|zweite ableitung (ist )?(=|gleich )?(0|null)/,R2`<p>\(f''(x)=0\) löst man, um <b>Wendestellen</b> zu finden: dort ändert sich die Krümmung (von ☺ nach ☹ oder umgekehrt). An der Wendestelle ist die Steigung am größten oder am kleinsten, z. B. „hier wächst es am schnellsten“.</p>`,['Was ist ein Wendepunkt?']],
 [/(was|wofür|warum).*f'\s*(\(x\))?\s*=\s*0|erste ableitung (ist )?(=|gleich )?(0|null)/,R2`<p>\(f'(x)=0\) heißt: Steigung 0, die Tangente ist <b>waagrecht</b>. So findest du <b>Extremstellen</b> (Hoch-/Tiefpunkte). Ob Hoch- oder Tiefpunkt, entscheidet \(f''\).</p>`,['Extrempunkte von x^3-3x']],
 [/sattelpunkt|terrassenpunkt/,R2`<p><b>Sattelpunkt (Terrassenpunkt)</b>: \(f'(x)=0\), aber kein Hoch- oder Tiefpunkt. Der Graph wird kurz waagrecht und steigt (oder fällt) danach weiter. Beispiel: \(f(x)=x^3\) bei \(x=0\). Dort ist auch \(f''(0)=0\).</p>`,[]],
 [/\bk\b.*\bd\b|was (ist|bedeutet) (das )?[kd]\b|y ?= ?k ?\*? ?x ?\+ ?d/,R2`<p>In \(y=k\cdot x+d\) ist <b>\(k\) die Steigung</b> (wie viel \(y\) pro 1 nach rechts steigt) und <b>\(d\) der Achsenabschnitt</b> (wo die Gerade die y-Achse schneidet). Bei der Tangente gilt \(k=f'(x_0)\), \(d\) bekommst du durch Einsetzen des Berührpunkts.</p>`,['Wie stelle ich eine Tangente auf?']],
 [/(graph|grafisch|zeichnung|skizze).*(ableitung|f')|(ableitung|f').*(graph|grafisch|zeichnen|skizz|ablesen)|ableitungsgraph/,R2`<p><b>Vom Graphen von f zum Graphen von f′</b></p><ul><li>f steigt → f′ liegt <b>über</b> der x-Achse</li><li>f fällt → f′ liegt <b>unter</b> der x-Achse</li><li>Hoch-/Tiefpunkt von f → <b>Nullstelle</b> von f′</li><li>Wendepunkt von f → <b>Extremstelle</b> von f′</li><li>Grad sinkt um 1 (Parabel → Gerade)</li></ul>`,['Gib mir eine Übungsaufgabe zu Graphen']],
 [/(wofür|wozu|was bringt|anschaulich|bildlich|vorstellen).*(ableitung|differential|änderungsrate|f')|(ableitung|differential|änderungsrate)\w* .*(anschaulich|bildlich|wofür|wozu|vorstellen)/,R2`<p>Die <b>Ableitung</b> sagt, wie schnell sich etwas <b>gerade jetzt</b> ändert. Beispiele: \(s'(t)\) ist die Geschwindigkeit, \(K'(x)\) die Kostenzunahme pro Stück, \(T'(t)\) wie schnell die Temperatur gerade steigt. Am Graphen ist sie die Steigung der Tangente.</p>`,['Was ist der Differentialquotient?']],
 [/einheit.*(ableitung|änderungsrate|f')|(ableitung|änderungsrate|f').*einheit/,R2`<p>Einheit der Änderungsrate = <b>Einheit von f pro Einheit von x</b>. Beispiele: m pro s = m/s, € pro Stück, °C pro Minute, Liter pro Stunde.</p>`,['Wie interpretiere ich f′(3)?']],
 [/(negativ|kleiner als 0|minus).*(ableitung|änderungsrate|f')|(ableitung|änderungsrate|f').*(negativ|kleiner als 0)/,R2`<p>Eine <b>negative</b> Änderungsrate heißt: die Größe <b>nimmt ab</b>. Im Satz schreibst du „nimmt … ab“ und die Zahl ohne Minus, z. B. \(f'(3)=-2\): „Nach 3 Stunden nimmt die Temperatur momentan um 2 °C pro Stunde ab.“</p>`,[]],
 [/polynom|grad (der|einer|von)/,R2`<p>Eine <b>Polynomfunktion</b> ist eine Summe von Termen \(a\cdot x^n\) mit natürlichen Hochzahlen, z. B. \(f(x)=2x^3-x+4\). Der <b>Grad</b> ist die höchste Hochzahl (hier 3). Ein Polynom vom Grad \(n\) hat höchstens \(n\) Nullstellen, \(n-1\) Extremstellen und \(n-2\) Wendestellen.</p>`,[]],
 [/wie viele (extrem|hoch|tief|null|wende)/,R2`<p>Bei einer Polynomfunktion vom Grad \(n\): höchstens \(n\) Nullstellen, höchstens \(n-1\) Extremstellen, höchstens \(n-2\) Wendestellen. Eine Funktion 3. Grades hat also höchstens 2 Extremstellen und genau 1 Wendestelle.</p>`,[]],
 [/herausheben|ausklammern/,R2`<p><b>Herausheben</b> hilft, wenn kein Term ohne \(x\) da ist: \(3x^2-12x=0\Rightarrow 3x(x-4)=0\Rightarrow x_1=0,\ x_2=4\). Ein Produkt ist 0, wenn ein Faktor 0 ist.</p>`,['Was ist die Lösungsformel?']],
 [/runde|runden|nachkomma|kommastellen/,R2`<p>Zwischenergebnisse möglichst genau lassen (Taschenrechner), erst das Endergebnis runden. Üblich sind 2 Nachkommastellen, bei Geld auf Cent. Schreib „≈“, wenn du gerundet hast.</p>`,[]],
 [/kettenregel|produktregel|quotientenregel|integral|stammfunktion/,R2`<p>Das gehört <b>nicht</b> zum Stoff dieser Schularbeit. Hier brauchst du nur Potenz-, Konstanten-, Faktor- und Summenregel (plus Wurzel, \(1/x\), \(e^x\) als Sonderfälle).</p>`,['Was sind die Ableitungsregeln?']],
 [/^e\^x|ableitung von e\b|e hoch x/,R2`<p>\((e^x)'=e^x\): die e-Funktion ist ihre eigene Ableitung. Mit Faktor: \((3e^x)'=3e^x\).</p>`,[]],
 [/angst|stress|nervös|panik|schaff (ich|das)|keine ahnung|versteh\w* (gar ?)?(nichts|nix)|gar ?nix|kapier|check (es|das|nix|nichts)|zu schwer|aufgeben|motivation/,R2`<p>Das geht ganz vielen so, und du kannst das trotzdem schaffen. 💪 Die Schularbeit besteht zum Großteil aus denselben paar Rechenwegen. Mach es in kleinen Schritten:</p><ol><li>Heute nur die <b>Ableitungsregeln</b> (10 Minuten Training „Ableiten“).</li><li>Morgen <b>Extrempunkte</b> mit einem Rechenschema.</li><li>Dann eine <b>Probe-SA</b> im Übungsmodus.</li></ol><p>Wenn du bei einer Aufgabe hängst, klick auf ✷ und frag mich nach dem ersten Schritt.</p>`,['Ich verstehe das nicht, fang bei Null an','Gib mir eine ganz leichte Übungsaufgabe','Wie lerne ich am besten?']],
 [/wie lern|lernplan|wie soll ich (lernen|üben)|vorbereiten|vorbereitung/,R2`<p><b>Lernplan bis 10. Dezember</b></p><ol><li><b>Theorie</b> kurz lesen (Änderungsmaße, Ableitung, Interpretieren).</li><li><b>Buchaufgaben</b> rechnen, Lösung erst danach aufklappen.</li><li><b>Lernkarten</b> täglich 10 Minuten.</li><li><b>Training</b> für Ableiten und Extrempunkte, bis es sitzt.</li><li>Zwei Tage vorher: <b>Probe-SA A</b> mit Timer, am Tag davor <b>Gruppe B</b>.</li></ol>`,['Frag mich eine Lernkarte ab']],
 [/wann (ist|schreibw*) (die |wir |man )?(sa|schularbeit)|datum der|an welchem tag/,R2`<p>Die Schularbeit ist am <b>10. Dezember 2026</b>.</p>`,[]],
 [/witz|langweilig|lustig/,R2`<p>Warum hat die Ableitung keine Freunde? Weil sie immer nur an einer Stelle bleibt. 😄 Jetzt aber weiter, z. B. mit einer Übungsaufgabe?</p>`,['Gib mir eine Übungsaufgabe']]
];
function faqHTML(i){const [,h,btn]=FAQ[i];return h+(btn&&btn.length?`<div class="bRow">${btn.map(q=>`<button data-bq="${esc(q)}">${esc(q)}</button>`).join('')}</div>`:'')}
/* --- unscharfe Suche über alles --- */
const STOP=new Set('aber alle also auch bitte dann dass denn deine diese dieser dieses einem einen einer eines etwas gibt habe haben hast immer kann kannst machen mache mehr mein meine mich mir nicht noch oder sein sind über unter wann warum weil welche welcher wenn werden wieso wird wofür woher zeig zeige erklär erkläre erklären bitte schon sowas genau einfach'.split(' '));
const stem=w=>{w=asc(w);for(const s of ['ungen','ung','en','er','es','e','n','s','t'])if(w.length-s.length>=5&&w.endsWith(s))return w.slice(0,-s.length);return w};
const toks=s=>[...new Set(String(s).toLowerCase().split(/[^a-zäöüß0-9']+/).filter(w=>w.length>=4&&!STOP.has(w)).map(stem))];
let IDX=null;
function buildIdx(){IDX=[];
 for(const k in KB)IDX.push({t:toks(KB[k].t+' '+KB[k].t+' '+strip(KB[k].a)),go:()=>kbHTML(k),lab:KB[k].t,q:'Was ist '+KB[k].t.replace(/\s*\(.*\)/,'')+'?'});
 FAQ.forEach((f,i)=>IDX.push({t:toks(strip(f[1])),go:()=>faqHTML(i),lab:strip(f[1]).slice(0,60),q:null}));
 for(const c of CARDS)IDX.push({t:toks(strip(c.f)+' '+strip(c.f)+' '+strip(c.b)),go:()=>`<p>Dazu passt diese Lernkarte:</p><div class="bQ"><b>${c.f}</b></div><div class="bQ">${c.b}</div>`,lab:strip(c.f).slice(0,70),q:null});
 for(const ch of THEORY){const d=document.createElement('div');d.innerHTML=ch.html;d.querySelectorAll('.def,.ex,.warn').forEach(b=>{const h=b.querySelector('h4');IDX.push({t:toks((h?h.textContent+' '+h.textContent+' ':'')+ch.t+' '+b.textContent),go:()=>`<p><b>${esc(ch.t)}${h?' – '+esc(h.textContent):''}</b></p><div class="bQ">${b.innerHTML.replace(/<h4[^>]*>.*?<\/h4>/,'')}</div><div class="bRow"><a class="btn" href="#theorie" data-jump="${ch.id}">Zum Kapitel</a></div>`,lab:(h?h.textContent:ch.t),q:null})})}
 const df={};IDX.forEach(d=>d.t.forEach(w=>df[w]=(df[w]||0)+1));IDX.forEach(d=>d.w=new Map(d.t.map(w=>[w,Math.log(1+IDX.length/df[w])])))}
function fuzzy(q){if(!IDX)buildIdx();const qt=toks(q);if(!qt.length)return [];
 const sc=IDX.map(d=>{let s=0;for(const w of qt){if(d.w.has(w)){s+=d.w.get(w);continue}if(w.length>=6)for(const [x,v] of d.w)if(x.length>=6&&(x.startsWith(w.slice(0,6))||w.startsWith(x.slice(0,6)))){s+=v*0.6;break}}return[s,d]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);
 return sc}
function fuzzyAnswer(q){const sc=fuzzy(q);if(!sc.length||sc[0][0]<1.6)return null;const [s,d]=sc[0];const more=sc.slice(1).filter(x=>x[0]>=s*0.55&&x[1].lab!==d.lab).slice(0,3);
 return `${d.go()}${more.length?`<p><small>Oder meintest du:</small></p><div class="bRow">${more.map(([,m])=>`<button data-bq="${esc(m.q||m.lab)}">${esc(m.lab.length>48?m.lab.slice(0,46)+'…':m.lab)}</button>`).join('')}</div>`:''}`}
/* --- letzte Funktion merken --- */
let LASTF=store.get('lastF',null);
const FOLLOW=/^(und|was ist mit|wie ist|wie sieht|dann|jetzt|noch|auch|davon|dazu)\b|\b(davon|dazu|dieser funktion|der funktion|die funktion|gleiche funktion|selbe funktion)\b/;

/* --- Bei Null anfangen: ultra-einfache Zugänge --- */
const BASE={
 abs:{t:'Absolute Änderung',why:'Wie viel ist es mehr oder weniger geworden? Ganz einfach: <b>neu minus alt</b>.',steps:['Such den <b>alten</b> Wert (Anfang).','Such den <b>neuen</b> Wert (Ende).','Rechne <b>neu − alt</b>. Minus heißt: weniger geworden.'],mini:R2`Ein Kakao kostet zuerst 2 €, später 3 €. \(3-2=1\) → er ist <b>1 € teurer</b> geworden.`,first:'Schau nur in die Angabe: Welcher Wert ist der Anfang, welcher das Ende? Schreib dir beide auf.',easy:[{q:'Ein Handy kostete 200 €, jetzt kostet es 150 €. Wie groß ist die absolute Änderung?',s:[R2`neu − alt: \(150-200=-50\)`,'Minus heißt billiger: Das Handy ist <b>50 € billiger</b> geworden.']},{q:'Eine Pflanze war 12 cm hoch, jetzt 20 cm. Absolute Änderung?',s:[R2`\(20-12=8\)`,'Die Pflanze ist <b>8 cm</b> gewachsen.']}]},
 rel:{t:'Relative Änderung (Prozent)',why:'Wie viel <b>Prozent</b> mehr oder weniger? Man vergleicht die Änderung mit dem Anfangswert.',steps:['Änderung ausrechnen: <b>neu − alt</b>.','Durch den <b>alten</b> Wert teilen.','Mal 100 → Prozent.'],mini:R2`Von 2 € auf 3 €: Änderung \(1\). \(1:2=0{,}5\) → <b>50 %</b> teurer.`,first:'Rechne zuerst nur neu − alt. Das Teilen kommt erst danach.',easy:[{q:'Ein Preis steigt von 10 € auf 12 €. Um wie viel Prozent?',s:[R2`Änderung: \(12-10=2\)`,R2`\(2:10=0{,}2\)`,R2`\(0{,}2\cdot100=\) <b>20 %</b> teurer.`]},{q:'Von 50 Schülern auf 40 Schüler. Relative Änderung?',s:[R2`\(40-50=-10\)`,R2`\(-10:50=-0{,}2\)`,'<b>−20 %</b>, also 20 % weniger.']}]},
 dq:{t:'Mittlere Änderungsrate (Durchschnitt)',why:'Das ist ein <b>Durchschnitt</b>: Wie viel ändert sich etwas <b>pro 1 Schritt</b> (pro Jahr, pro Sekunde …) im Mittel?',steps:['Werte am <b>Anfang</b> und am <b>Ende</b> holen.','Oben: <b>Ende − Anfang</b> (wie viel hat sich geändert?).','Unten: <b>wie lange</b> hat es gedauert?','Oben durch unten teilen.'],mini:'Ein Auto fährt in 2 Stunden 100 km. 100 : 2 = <b>50 km pro Stunde</b> im Schnitt. Genau das ist eine mittlere Änderungsrate.',first:'Schreib dir nur die zwei Zeitpunkte (Anfang und Ende) und die dazugehörigen Werte auf.',easy:[{q:R2`\(f(1)=3\) und \(f(4)=9\). Wie groß ist die mittlere Änderungsrate im Intervall \([1;4]\)?`,s:[R2`Oben: \(9-3=6\)`,R2`Unten: \(4-1=3\)`,R2`\(6:3=\) <b>2</b> → im Mittel +2 pro Schritt.`]},{q:'Ein Sparschwein hat im Jänner 20 €, im April (3 Monate später) 35 €. Wie viel kommt im Mittel pro Monat dazu?',s:[R2`Oben: \(35-20=15\)`,'Unten: 3 Monate','15 : 3 = <b>5 € pro Monat</b> im Mittel.']}]},
 mom:{t:'Momentane Änderungsrate (Ableitung an einer Stelle)',why:'Nicht der Durchschnitt, sondern <b>genau jetzt</b>, wie beim Tacho im Auto.',steps:['Ableitung \\(f\'(x)\\) bilden.','Die Stelle (die Zahl) einsetzen.','Fertig: Das ist die Änderung genau in diesem Moment.'],mini:R2`\(s(t)=t^2\) (Meter). Ableitung \(s'(t)=2t\). Nach 3 Sekunden: \(s'(3)=6\) → <b>genau in diesem Moment 6 m pro Sekunde</b>.`,first:'Bilde zuerst nur die Ableitung (Hochzahl nach vorne, Hochzahl minus 1). Die Zahl setzt du erst danach ein.',easy:[{q:R2`\(f(x)=x^2\). Berechne \(f'(4)\).`,s:[R2`Ableitung: \(f'(x)=2x\)`,R2`Einsetzen: \(f'(4)=2\cdot4=\) <b>8</b>`]},{q:R2`\(f(x)=3x\). Wie groß ist \(f'(5)\)?`,s:[R2`\(f'(x)=3\) (bei \(3x\) bleibt nur die 3)`,R2`\(f'(5)=\) <b>3</b>: eine Gerade hat überall dieselbe Steigung.`]}]},
 abl:{t:'Ableiten',why:'Ableiten heißt: aus der Funktion eine neue machen, die sagt, <b>wie steil</b> es überall ist. Dafür gibt es einen einfachen Trick.',steps:['Die <b>Hochzahl nach vorne</b> holen und mit der Zahl davor malnehmen.','Die <b>Hochzahl um 1 kleiner</b> machen.','Eine Zahl <b>ohne x</b> fällt weg (wird 0).','Bei <b>x allein</b> bleibt nur die Zahl davor.'],mini:R2`<br>\(x^3\to3x^2\)<br>\(5x^2\to10x\)<br>\(4x\to4\)<br>\(7\to0\)`,first:'Nimm dir nur den ersten Teil vor (z. B. 3x^4): Hochzahl nach vorne (4·3 = 12), Hochzahl minus 1 → 12x^3. Dann der nächste Teil.',easy:[{q:R2`Leite ab: \(f(x)=x^2+3x+5\)`,s:[R2`\(x^2\to2x\)`,R2`\(3x\to3\)`,R2`\(5\to0\)`,R2`<b>\(f'(x)=2x+3\)</b>`]},{q:R2`Leite ab: \(f(x)=2x^3-x\)`,s:[R2`\(2x^3\to3\cdot2x^2=6x^2\)`,R2`\(-x\to-1\)`,R2`<b>\(f'(x)=6x^2-1\)</b>`]}]},
 tan:{t:'Tangente',why:'Eine Gerade, die die Kurve an <b>einem</b> Punkt nur berührt. Sie hat die Form \\(y=k\\cdot x+d\\): \\(k\\) ist die Steigung, \\(d\\) der Punkt auf der y-Achse.',steps:['Steigung: \\(k=f\'(x_0)\\) (ableiten, Stelle einsetzen).','Punkt: \\(y=f(x_0)\\) ausrechnen.','Beides in \\(y=k\\cdot x+d\\) einsetzen und \\(d\\) ausrechnen.'],mini:R2`\(f(x)=x^2\) bei \(x_0=1\): \(k=2\cdot1=2\), \(y=1\). \(1=2\cdot1+d\Rightarrow d=-1\). Tangente: <b>\(y=2x-1\)</b>.`,first:'Rechne zuerst nur die Steigung k aus: Ableitung bilden und die Stelle einsetzen.',easy:[{q:R2`Tangente an \(f(x)=x^2\) bei \(x_0=2\).`,s:[R2`\(f'(x)=2x\Rightarrow k=4\)`,R2`\(f(2)=4\) → Punkt \((2\,|\,4)\)`,R2`\(4=4\cdot2+d\Rightarrow d=-4\)`,R2`<b>\(y=4x-4\)</b>`]}]},
 int:{t:'Interpretieren (Antwortsatz)',why:'Einen Satz schreiben, den auch deine Oma versteht: <b>wann</b>, <b>was</b>, <b>wie viel</b> (mit Einheit).',steps:['<b>Wann?</b> Zeitpunkt oder Zeitraum.','<b>Was</b> ändert sich?','<b>Zahl + Einheit</b> (z. B. °C pro Stunde).','<b>„im Mittel“</b> (Durchschnitt) oder <b>„momentan“</b> (Ableitung).'],mini:R2`\(T'(3)=2\), \(T\) in °C, \(t\) in Stunden: „Nach 3 Stunden steigt die Temperatur <b>momentan</b> um 2 °C pro Stunde.“`,first:'Schreib einfach den Anfang hin: „Nach … (Zeit) …“ oder „Im Zeitraum von … bis …“. Den Rest füllst du dann aus.',easy:[{q:'Mittlere Änderungsrate der Pflanzenhöhe (cm) in [0;4] Wochen ist 5. Schreib den Satz.',s:['Wann: in den ersten 4 Wochen','Was: die Höhe der Pflanze','„In den ersten 4 Wochen wächst die Pflanze <b>im Mittel um 5 cm pro Woche</b>.“']}]},
 weg:{t:'Weg, Geschwindigkeit, Beschleunigung',why:'<b>s</b> = wo bin ich (Weg). <b>v</b> = wie schnell (Tacho). <b>a</b> = wie stark werde ich schneller oder langsamer. Von einem zum nächsten kommst du immer durch <b>einmal ableiten</b>.',steps:['\\(s(t)\\) ableiten → \\(v(t)\\)','\\(v(t)\\) ableiten → \\(a(t)\\)','Die Zeit einsetzen.'],mini:R2`\(s(t)=5t^2\) → \(v(t)=10t\) → \(v(2)=20\) m/s. \(a(t)=10\) m/s².`,first:'Leite s(t) einmal ab. Das ist schon die Geschwindigkeit v(t).',easy:[{q:R2`\(s(t)=3t^2\) (Meter, Sekunden). Wie schnell ist es nach 4 s?`,s:[R2`\(v(t)=s'(t)=6t\)`,R2`\(v(4)=24\) → <b>24 m/s</b>`]}]},
 mono:{t:'Monotonie (steigt oder fällt?)',why:'Stell dir vor, du gehst den Graphen von links nach rechts entlang: <b>bergauf = steigend</b>, <b>bergab = fallend</b>.',steps:['\\(f\'(x)=0\\) lösen: Dort dreht der Graph um.','Zwischen diesen Stellen eine Testzahl in \\(f\'\\) einsetzen.','Plus → steigend, Minus → fallend.'],mini:R2`\(f(x)=x^2\): \(f'(x)=2x=0\Rightarrow x=0\). \(f'(-1)=-2\) → links fallend. \(f'(1)=2\) → rechts steigend.`,first:'Bilde f′(x) und setz es gleich 0. So findest du die Stellen, an denen der Graph umdreht.',easy:[{q:R2`Wo steigt \(f(x)=x^2-4x\)?`,s:[R2`\(f'(x)=2x-4=0\Rightarrow x=2\)`,R2`\(f'(3)=2>0\) → rechts von 2 <b>steigend</b>`,R2`\(f'(0)=-4<0\) → links von 2 fallend`]}]},
 kruem:{t:'Krümmung',why:'Ist der Bogen ein <b>lachender Mund ☺</b> (positiv gekrümmt) oder ein <b>trauriger ☹</b> (negativ gekrümmt)? Das verrät dir \\(f\'\'\\).',steps:['Zweimal ableiten.','Nur aufs <b>Vorzeichen</b> von \\(f\'\'\\) schauen.','Plus → ☺, Minus → ☹.'],mini:R2`\(f(x)=x^2\): \(f''(x)=2>0\) → ☺ positiv gekrümmt.`,first:'Leite zweimal ab und schau nur, ob f″ plus oder minus ist.',easy:[{q:R2`Wie ist \(f(x)=-x^2+3\) gekrümmt?`,s:[R2`\(f'(x)=-2x\), \(f''(x)=-2\)`,'Minus → ☹ <b>negativ gekrümmt</b>.']}]},
 extrem:{t:'Hoch- und Tiefpunkte',why:'<b>Hochpunkt</b> = Bergspitze, <b>Tiefpunkt</b> = Talsohle. Genau dort ist der Graph kurz <b>ganz flach</b>, die Steigung ist 0.',steps:['\\(f\'(x)\\) bilden.','\\(f\'(x)=0\\) lösen → die x-Werte.','x in \\(f\'\'\\) einsetzen: Minus → Hochpunkt, Plus → Tiefpunkt.','x in \\(f\\) einsetzen → der y-Wert.'],mini:R2`\(f(x)=x^2-2x\): \(f'(x)=2x-2=0\Rightarrow x=1\). \(f''=2>0\) → Tiefpunkt. \(f(1)=-1\) → <b>\(T(1\,|\,-1)\)</b>.`,first:'Bilde f′(x) und setz es gleich 0. Mehr musst du im ersten Schritt nicht tun.',easy:[{q:R2`Hoch- oder Tiefpunkt von \(f(x)=-x^2+4x\)?`,s:[R2`\(f'(x)=-2x+4=0\Rightarrow x=2\)`,R2`\(f''(x)=-2<0\) → Hochpunkt`,R2`\(f(2)=-4+8=4\) → <b>\(H(2\,|\,4)\)</b>`]}]},
 wende:{t:'Wendepunkt',why:'Die Stelle, an der der Graph vom ☺-Bogen in den ☹-Bogen wechselt (oder umgekehrt). Dort gilt \\(f\'\'(x)=0\\).',steps:['Zweimal ableiten.','\\(f\'\'(x)=0\\) lösen → x.','x in \\(f\\) einsetzen → y.'],mini:R2`\(f(x)=x^3\): \(f''(x)=6x=0\Rightarrow x=0\), \(f(0)=0\) → <b>\(W(0\,|\,0)\)</b>.`,first:'Leite zweimal ab und setz f″(x) gleich 0.',easy:[{q:R2`Wendepunkt von \(f(x)=x^3-3x^2\)?`,s:[R2`\(f'(x)=3x^2-6x\), \(f''(x)=6x-6\)`,R2`\(6x-6=0\Rightarrow x=1\)`,R2`\(f(1)=1-3=-2\) → <b>\(W(1\,|\,-2)\)</b>`]}]},
 quad:{t:'Gleichungen mit x²',why:'Kommt \\(x^2\\) vor, gibt es zwei Wege: <b>herausheben</b> (wenn keine Zahl ohne x dasteht) oder die <b>Lösungsformel</b>.',steps:['Alles auf eine Seite, rechts steht 0.','Keine Zahl ohne x? → x herausheben.','Sonst: Lösungsformel oder Taschenrechner.'],mini:R2`\(x^2-4x=0\Rightarrow x(x-4)=0\Rightarrow x=0\) oder \(x=4\).`,first:'Bring alles auf eine Seite, sodass rechts 0 steht.',easy:[{q:R2`Löse \(x^2-9=0\).`,s:[R2`\(x^2=9\)`,R2`<b>\(x=3\) oder \(x=-3\)</b>`]}]}
};
const BMAP={limit:'mom',notation:'mom',global:'extrem',hoeher:'abl'};
const bKey=k=>BASE[k]?k:BMAP[k]||null;
let easyI={};
const ST=Object.assign({on:false,res:{}},store.get('st',{}));
function stSave(){store.set('st',{on:ST.on,res:ST.res})}
function stBar(){const b=document.getElementById('stBar');if(!b)return;const btn=document.getElementById('stBtn');if(btn){btn.classList.toggle('on',ST.on);btn.setAttribute('aria-pressed',ST.on);btn.textContent=ST.on?'🙈 Selbsttest läuft':'🙈 Selbsttest'}
 const ks=Object.keys(ST.res),r=ks.filter(k=>ST.res[k]).length,w=ks.length-r;
 if(ST.on){b.innerHTML=`<div class="stBox"><div><b>🙈 Selbsttest läuft.</b> Lösungswege, Einstiegshilfen und der Mathe-Bot sind versteckt. Rechne selbst und tippe deine Ergebnisse ein, mit „Prüfen“ siehst du nur richtig oder falsch.<div class="stCnt"><span>✅ ${r} richtig</span><span>❌ ${w} falsch</span></div></div><button class="main" id="stEnd">Beenden &amp; auswerten</button></div>`;return}
 if(!ks.length){b.innerHTML='';return}
 const wrong=ks.filter(k=>!ST.res[k]).map(k=>{const [id,i]=k.split('|');const t=findT(id);return t&&t.parts[+i]?{k,id,i:+i,t,p:t.parts[+i]}:null}).filter(Boolean);
 const topics={};wrong.forEach(x=>{const k=bTopic(strip(x.p.q||'')+' '+x.t.t,partTopicText(x.t,x.p));if(k)topics[k]=(topics[k]||0)+1});
 b.innerHTML=`<div class="stBox done"><div><b>Auswertung Selbsttest:</b> ${r} von ${ks.length} geprüften Teilaufgaben richtig${ks.length?` (${Math.round(r/ks.length*100)} %)`:''}.${wrong.length?'':' Stark! 🎉'}
  ${wrong.length?`<p class="stSub">Das schaust du dir jetzt an (Lösungsweg ist wieder sichtbar):</p><ul class="stList">${wrong.map(x=>`<li><span><b>${esc(tNum(x.t))} ${String.fromCharCode(97+x.i)})</b> ${esc(x.t.t)}</span><span class="row"><button data-stopen="${esc(x.k)}">🪜 Lösung ansehen</button><button data-stask="${esc(x.k)}">💬 Wo ist mein Fehler?</button></span></li>`).join('')}</ul>`:''}
  ${Object.keys(topics).length?`<p class="stSub">Häufigste Fallen in deinen Themen:</p>${Object.keys(topics).slice(0,2).map(k=>trapHTML(k,1,'Falle: '+TRAP_LAB[k])).join('')}`:''}</div>
  <div class="stBtns"><button class="main" id="stNew">Neuer Selbsttest</button><button class="ghost" id="stClear">Auswertung schließen</button></div></div>`;
 typeset(b)}
function stToggle(on){ST.on=on;if(on)ST.res={};stSave();document.body.classList.toggle('selftest',on&&location.hash==='#aufgaben');if(on)closeBot();stBar()}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#stBtn,#stEnd,#stNew,#stClear,[data-stopen],[data-stask]');if(!t)return;
 if(t.id==='stBtn'){if(ST.on){if(confirm('Selbsttest beenden und auswerten?'))stToggle(false)}else stToggle(true);return}
 if(t.id==='stEnd'){stToggle(false);document.getElementById('stBar').scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.id==='stNew'){stToggle(true);return}if(t.id==='stClear'){ST.res={};stSave();stBar();return}
 const k=(t.dataset.stopen||t.dataset.stask).split('|'),tt=findT(k[0]);if(!tt)return;const d=document.querySelector(`details.task[data-id="${CSS.escape(k[0])}"]`);
 if(t.dataset.stopen){if(d){d.open=true;mountFigs(d);const pe=d.querySelectorAll('.part')[+k[1]];if(pe){const al=pe.querySelector('[data-act=all]')||pe.querySelector('[data-act=next]');if(al)al.click();pe.scrollIntoView({behavior:'smooth',block:'start'})}}return}
 askAbout('Aufgabe '+tNum(tt)+' '+String.fromCharCode(97+ +k[1])+')','','part',"Ich habe hier einen Fehler gemacht. Was ist die typische Falle und wie geht es richtig?",null,{t:tt,part:tt.parts[+k[1]]})});
const bTopic=(...ss)=>{for(let i=0;i<ss.length;i++){const s=String(ss[i]||'').toLowerCase();const ks=TOPICS.filter(([k,r])=>k!=='int'&&k!=='sa'&&r.test(s)).map(([k])=>bKey(k)).filter(k=>k&&BASE[k]);if(ks.length)return ks.includes('wende')&&ks.includes('extrem')?'extrem':ks[0];if(i===0&&/interpret|antwortsatz|deute|sachzusammenhang/.test(s))return 'int'}for(const s of ss){const k=bKey(topicMain(s));if(k&&BASE[k])return k}return null};
function easyHTML(k,chat){k=bKey(k);const b=BASE[k];if(!b)return '';if(chat)return pracHTML(k,'e');const i=(easyI[k]=((easyI[k]??-1)+1)%b.easy.length),e=b.easy[i];
 return `<div class="easy"><p><b>🟢 Leichte Einstiegsaufgabe</b></p><div class="bQ">${e.q}</div><details class="bSol"><summary>Lösung zeigen</summary><ol class="bSteps">${e.s.map(x=>`<li>${x}</li>`).join('')}</ol></details>${chat?`<div class="bRow">${b.easy.length>1?`<button data-beasy="${k}">🟢 Noch eine leichte</button>`:''}${KB[k]&&KB[k].mode?`<button data-bmode="${KB[k].mode}">🎯 Jetzt SA-Niveau</button>`:''}</div>`:''}</div>`}
function baseHTML(k,chat,noEasy){k=bKey(k);const b=BASE[k];if(!b)return '';
 return `<div class="zero"><p class="zeroT">🧱 Wir fangen bei Null an: <b>${b.t}</b></p><p>${b.why}</p><p class="zeroS">So geht's:</p><ol class="zeroSteps">${b.steps.map((s,i)=>`<li><span>Schritt ${i+1}</span>${s}</li>`).join('')}</ol><div class="zeroEx"><b>Mini-Beispiel:</b> ${b.mini}</div></div>${noEasy?'':easyHTML(k,chat)}`}

const ZERO=/bei null|von null|von vorne|ganz (einfach|leicht)|leicht(e|es|er)? (beispiel|aufgabe|einstieg)|einfach(e|es|er)? (beispiel|aufgabe)|(versteh|check|kapier|blick)\w*\b[^?.!]{0,30}\b(nichts|nix|nicht)\b|keine ahnung|grundlagen?|anfänger/;
const ZKEYS=[['abl','Ableiten'],['dq','Mittlere Änderungsrate'],['mom','Momentane Änderungsrate'],['extrem','Hoch- und Tiefpunkte'],['tan','Tangente'],['weg','Weg und Geschwindigkeit'],['int','Antwortsätze'],['mono','Steigt oder fällt?'],['wende','Wendepunkt'],['abs','Absolute Änderung'],['rel','Prozent-Änderung']];
function zeroPick(){return `<p>Kein Problem, dafür bin ich da. 🙂 Wir fangen ganz von vorne an, ohne Fachchinesisch und mit kleinen Zahlen.</p><p><b>Womit willst du starten?</b> Wenn du unsicher bist: nimm <b>Ableiten</b>, das brauchst du fast überall.</p><div class="bRow">${ZKEYS.map(([k,l])=>`<button data-bzero="${k}">${l}</button>`).join('')}</div>`}
function zeroAns(k){return `<p>Alles gut, das kriegen wir hin. 🙂 Wir schauen uns zuerst nur die Idee an, mit ganz leichten Zahlen.</p>${baseHTML(k,true)}`}
/* --- Übungskarten im Bot: 🟢 leicht, 🟡 mittel, 🔴 schwer --- */
const EASY_A={'abs|0':{in:[['Änderung in €',-50]]},'abs|1':{in:[['Änderung in cm',8]]},'rel|0':{in:[['Änderung in %',20]],pct:1},'rel|1':{in:[['Änderung in %',-20]],pct:1},
 'dq|0':{in:[['Ergebnis',2]]},'dq|1':{in:[['€ pro Monat',5]]},'mom|0':{in:[["f′(4) =",8]]},'mom|1':{in:[["f′(5) =",3]]},
 'abl|0':{in:[["f′(x) =",'2x+3']]},'abl|1':{in:[["f′(x) =",'6x^2-1']]},'tan|0':{in:[['y =','4x-4']]},'weg|0':{in:[['v(4) in m/s',24]]},
 'mono|0':{mc:['steigend','fallend'],a:1},'kruem|0':{mc:['positiv gekrümmt ☺','negativ gekrümmt ☹'],a:1},
 'extrem|0':{in:[['x =',2],['y =',4]]},'wende|0':{in:[['x =',1],['y =',-2]]},'quad|0':{in:[['x₁ =',3],['x₂ =',-3]],any:1},'int|0':{self:1}};
const LV={e:['🟢','Leicht','lvE'],m:['🟡','Mittel','lvM'],h:['🔴','Schwer','lvH']};
const LVM={abs:['dq','int'],rel:['dq','int'],dq:['dq','bew'],mom:['dqx','bew'],abl:['abl','dqx'],hoeher:['abl','bew'],tan:['dqx','ext'],int:['int','int'],weg:['dqx','bew'],mono:['dqx','ext'],kruem:['dqx','ext'],extrem:['dqx','ext'],wende:['dqx','ext'],quad:['dq','ext'],limit:['dqx','bew'],notation:['dqx','int']};
function lvRow(k,cur){return `<div class="bRow lvRow"><span class="lvLab">Neue Aufgabe:</span>${Object.entries(LV).map(([l,[i,t]])=>`<button data-plvl="${k}|${l}" class="${l===cur?'on':''}">${i} ${t}</button>`).join('')}</div>`}
function pracCard(k,l,q,spec,steps,title){const [ic,lt,cls]=LV[l];let body='';
 if(spec.mc){const ord=spec.mc.map((_,i)=>i).sort(()=>Math.random()-.5);body=`<div class="pOpt">${ord.map(i=>`<button data-popt="${i===spec.a?1:0}">${esc(spec.mc[i])}</button>`).join('')}</div>`}
 else if(spec.self)body=`<div class="pIn"><textarea rows="2" placeholder="Schreib deinen Antwortsatz …" aria-label="Deine Antwort"></textarea><button class="main" data-pchk>Vergleichen</button></div>`;
 else body=`<div class="pIn"${spec.any?' data-any="1"':''}${spec.pct?' data-pct="1"':''}>${spec.in.map(([lab,v])=>`<label>${esc(lab)}<input ${typeof v==='number'?`data-v="${v}"`:`data-expr="${esc(v)}"`} inputmode="${typeof v==='number'?'decimal':'text'}" autocomplete="off" spellcheck="false"></label>`).join('')}<button class="main" data-pchk>Prüfen</button></div>`;
 return `<div class="prac ${cls}" data-pk="${k}"><p class="pHead"><span class="lvB">${ic} ${lt}</span> ${esc(title||TRAP_LAB[k]||(BASE[k]&&BASE[k].t)||'Übung')}</p><div class="bQ">${q}</div>${body}<div class="pfb" aria-live="polite"></div><details class="bSol"><summary>Lösung zeigen</summary><ol class="bSteps">${steps.map(x=>`<li>${x}</li>`).join('')}</ol></details>${lvRow(k,l)}</div>`}
function genAR(k,l){const a=rnd(4,30)*10,p=pick([10,15,20,25,30,40,-10,-20,-25]),b=a*(1+p/100);
 if(k==='rel'&&l==='m')return{q:`Ein Fahrrad kostet zuerst ${a} €, später ${fmt(b)} €. Berechne die relative Änderung in Prozent.`,inputs:[{lab:'Änderung in %',v:p}],pct:1,steps:[`Änderung: ${fmt(b)} − ${a} = ${fmt(b-a)} €`,`Durch den alten Wert: ${fmt(b-a)} : ${a} = ${fmt(p/100)}`,`Mal 100: <b>${p>0?'+':''}${p} %</b> (${p>0?'teurer':'billiger'})`]};
 if(k==='rel'){const p2=pick([10,20,-10,-20,25]),c=b*(1+p2/100),t=(c/a-1)*100;return{q:`Ein Preis von ${a} € steigt zuerst um ${p} % und ändert sich danach um ${p2} %. Um wie viel Prozent hat er sich insgesamt verändert? (Falle: Prozente nicht einfach addieren!)`,inputs:[{lab:'Gesamt in %',v:+t.toFixed(4)}],pct:1,steps:[`Nach Schritt 1: ${a} · ${fmt(1+p/100)} = ${fmt(b)} €`,`Nach Schritt 2: ${fmt(b)} · ${fmt(1+p2/100)} = ${fmt(c)} €`,`(${fmt(c)} − ${a}) : ${a} = ${fmt(c/a-1,4)} → <b>${fmt(t,2)} %</b>, nicht ${p+p2} %!`]}}
 const P=randPoly(),x1=rnd(0,2),x2=x1+rnd(2,4),f1=pval(P.terms,x1),f2=pval(P.terms,x2);
 if(l==='m')return{q:`Die Temperatur steigt von ${a/10} °C auf ${fmt(b/10)} °C. Wie groß ist die absolute Änderung?`,inputs:[{lab:'Änderung in °C',v:+(b/10-a/10).toFixed(6)}],steps:[`neu − alt: ${fmt(b/10)} − ${a/10} = <b>${fmt(b/10-a/10)} °C</b>`]};
 return{q:R`Berechne die absolute Änderung von \(f(x)=${polyTex(P.terms,P.dec)}\) im Intervall \([${x1};${x2}]\).`,inputs:[{lab:'f(b) − f(a) =',v:+(f2-f1).toFixed(6)}],steps:[R`\(f(${x2})=${fmt(f2)}\), \(f(${x1})=${fmt(f1)}\)`,R`\(f(${x2})-f(${x1})=\) <b>${fmt(f2-f1)}</b>`]}}
function pracHTML(k,l){k=bKey(k)||k;if(l==='e'){const b=BASE[k];if(!b)return pracHTML('abl','e');const i=(easyI[k]=((easyI[k]??-1)+1)%b.easy.length),e=b.easy[i];return pracCard(k,'e',e.q,EASY_A[k+'|'+i]||{self:1},e.s)}
 if(k==='abs'||k==='rel'){const c=genAR(k,l);return pracCard(k,l,c.q,{in:c.inputs.map(i=>[i.lab,i.v]),pct:c.pct},c.steps)}
 const mm=(LVM[k]||['dq','mix'])[l==='m'?0:1];let c;for(let n=0;n<6;n++){c=gen(mm);if(!c.signs)break}if(c.signs)c=gen('dqx');
 const spec=c.mc?{mc:c.mc,a:c.sol}:{in:c.inputs.map(i=>[i.lab,i.expr!=null?i.expr:+(+i.v).toFixed(6)])};
 return pracCard(k,l,c.q,spec,c.steps,(MODES.find(x=>x.id===c.m)||{}).t)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-plvl],[data-pchk],[data-popt]');if(!b)return;const card=b.closest('.prac');
 if(b.dataset.plvl){const [k,l]=b.dataset.plvl.split('|');addBot(pracHTML(k,l));return}
 const k=card.dataset.pk,fb=$('.pfb',card);let ok=true,hint='';
 if(b.dataset.popt!=null){$$('[data-popt]',card).forEach(x=>{x.disabled=true;x.classList.toggle('ok',x.dataset.popt==='1');x.classList.toggle('bad',x===b&&x.dataset.popt!=='1')});ok=b.dataset.popt==='1'}
 else{const ta=$('textarea',card);if(ta){fb.className='pfb';fb.innerHTML='Vergleiche mit dem Musterweg unten: Steht bei dir <b>Zeitraum</b>, <b>Zahl</b>, <b>Einheit</b> und „im Mittel“ bzw. „momentan“?';$('details',card).open=true;return}
  const ins=$$('input',card),box=$('.pIn',card),want=ins.map(x=>x.dataset.expr!=null?null:+x.dataset.v);let used=[];
  ins.forEach((x,i)=>{let r;const raw=x.value;if(x.dataset.expr!=null)r=sameExpr(raw,x.dataset.expr);else{const v=parseNum(raw),tol=Math.max(0.011,Math.abs(want[i])*0.006);
   if(box.dataset.any){const j=want.findIndex((w,jj)=>!used.includes(jj)&&Math.abs(v-w)<=tol);r=j>=0;if(r)used.push(j)}else r=Math.abs(v-want[i])<=tol;
   if(!r&&isFinite(v)&&!hint){if(Math.abs(Math.abs(v)-Math.abs(want[i]))<=tol&&want[i]!==0)hint='⚠️ <b>Vorzeichen-Falle:</b> Die Zahl stimmt, aber das Vorzeichen nicht. Rechne „neu − alt“ bzw. achte auf das Minus.';
    else if(box.dataset.pct&&Math.abs(v*100-want[i])<=tol)hint='⚠️ <b>Prozent-Falle:</b> Du hast die Dezimalzahl. Noch <b>mal 100</b>, dann hast du Prozent.';
    else if(Math.abs(v-want[i])<=Math.max(0.06,Math.abs(want[i])*0.02))hint='⚠️ <b>Runden-Falle:</b> Fast richtig. Rechne mit vollen Werten weiter und runde erst am Schluss.'}}
   if(!raw.trim())r=false;x.classList.toggle('ok',r);x.classList.toggle('bad',!r);ok=ok&&r})}
 fb.className='pfb '+(ok?'ok':'bad');
 const nx=card.classList.contains('lvE')?'m':'h';
 fb.innerHTML=ok?`✅ <b>Richtig!</b> ${nx==='h'&&card.classList.contains('lvH')?'Das ist SA-Niveau. Stark! 💪':'Bereit für die nächste Stufe?'} <button data-plvl="${k}|${card.classList.contains('lvH')?'h':nx}">${card.classList.contains('lvH')?'🔴 Noch eine schwere':(nx==='m'?'🟡 Mittlere Aufgabe':'🔴 Schwere Aufgabe')}</button>`
  :`❌ <b>Noch nicht.</b> ${hint||'Rechne nochmal nach oder deck die Lösung Schritt für Schritt auf.'}${!hint&&FALLEN[k]?' '+trapLine(k):''}`});
/* --- Lernplan / Stand (lokal aus dem Fortschritt) --- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fbask]');if(!b)return;e.stopPropagation();const k=b.dataset.fbask.split('|'),t=findT(k[0]);if(!t)return;const p=t.parts[+k[1]];
 askAbout((t.exam?'Probe-SA, Aufgabe '+t.num:'Aufgabe '+tNum(t))+' '+String.fromCharCode(97+ +k[1])+')','','part','Mein Ergebnis: '+b.dataset.vals,null,{t,part:p})},true);
const PLANQ=/was (soll|sollte|muss) ich (heute |jetzt |als nächstes |noch )*(lernen|üben|machen|wiederholen)|lernplan|wo stehe ich|wie gut bin ich|mein stand|was fehlt mir|wo bin ich schwach|meine schwächen|was kann ich noch nicht/;
function planAnswer(){const t=new Date(),sa=new Date(2026,11,10),d=Math.round((new Date(sa.getFullYear(),sa.getMonth(),sa.getDate())-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5);
 const n=TASKS.length,dn=TASKS.filter(x=>done.has(x.id)).length,rv=[...rev].map(findT).filter(Boolean);
 const weak={};const addW=(k,v)=>{if(k)weak[k]=(weak[k]||0)+v};
 Object.entries(ST.res||{}).forEach(([key,ok])=>{if(ok)return;const [id,i]=key.split('|'),tt=findT(id);if(tt&&tt.parts[+i])addW(bTopic(strip(tt.parts[+i].q||'')+' '+tt.t,partTopicText(tt,tt.parts[+i])),1)});
 if(EX.graded)Object.entries(EX.ans||{}).forEach(([key,v])=>{const [id,i]=key.split('|'),tt=findT(id),p=tt&&tt.parts[+i];if(!p||!p.pt||v.p==null)return;const lost=p.pt-(parseFloat(v.p)||0);if(lost>0)addW(bTopic(strip(p.q||'')+' '+tt.t,partTopicText(tt,p)),lost)});
 const ws=Object.entries(weak).filter(([k])=>FALLEN[k]||BASE[k]).sort((x,y)=>y[1]-x[1]).map(([k])=>k).slice(0,3);
 const head=d>1?`Noch <b>${d} Tage</b> bis zur Schularbeit.`:d===1?'<b>Morgen</b> ist die Schularbeit.':d===0?'<b>Heute</b> ist die Schularbeit. Nur noch kurz wiederholen!':'Die Schularbeit ist vorbei.';
 const steps=[];
 if(ws.length)steps.push(`<li><b>Schwächen zuerst:</b> ${ws.map(k=>esc(TRAP_LAB[k]||k)).join(', ')}. Starte mit einer 🟡 mittleren Aufgabe.<div class="bRow">${ws.map(k=>`<button data-plvl="${k}|m">🟡 ${esc(TRAP_LAB[k]||k)}</button>`).join('')}</div></li>`);
 if(rv.length)steps.push(`<li><b>Deine „Noch üben“-Aufgaben</b> (${rv.length}): ${rv.slice(0,4).map(x=>esc(tNum(x))).join(', ')}${rv.length>4?' …':''}<div class="bRow"><button data-bopen="${esc(rv[0].id)}">📖 ${esc(tNum(rv[0]))} öffnen</button></div></li>`);
 if(dn<n)steps.push(`<li><b>Buchaufgaben:</b> ${dn} von ${n} verstanden. ${dn<n/3?'Nimm dir heute 3 neue vor.':'Noch '+(n-dn)+' offen, mach 2 bis 3 davon.'}<div class="bRow"><button data-bq="Welche Aufgaben kommen sicher zur SA?">🎯 Was ist am wichtigsten?</button></div></li>`);
 steps.push(EX.graded?`<li><b>Probe-SA:</b> schon gemacht 👍 Probier die andere Gruppe oder mit 50 Minuten Zeitdruck.</li>`:`<li><b>Probe-SA</b> als Selbsttest, ${d<=3?'am besten heute':'spätestens 2 Tage vor der SA'}: zeigt dir ehrlich, wo du stehst.<div class="bRow"><button data-selftest="A">🙈 Selbsttest Gruppe A</button></div></li>`);
 steps.push(`<li><b>Zum Schluss 5 Minuten:</b> typische Fallen durchlesen.<div class="bRow"><button data-bq="Was sind typische Fehler bei der SA?">⚠️ Fallen ansehen</button></div></li>`);
 return `<p>${head} Hier ist dein Plan, passend zu deinem Fortschritt:</p><ol class="bSteps planList">${steps.slice(0,d<=1?3:5).join('')}</ol>${!ws.length&&!rv.length&&!dn?'<p><small>Ich kenne deinen Stand noch nicht. Markiere Aufgaben mit „Verstanden“ oder „Noch üben“, dann wird der Plan genauer.</small></p>':''}`}
/* --- Typische Fehler & Fallen --- */
const FALLEN={
 abs:[['Reihenfolge','alt − neu','immer <b>neu − alt</b>, sonst stimmt das Vorzeichen nicht'],['Einheit und Richtung','nur „50“','„50 € weniger“: Zahl, Einheit und ob mehr oder weniger']],
 rel:[['Durch welchen Wert teilen?','durch den neuen Wert','durch den <b>alten</b> Wert (Anfangswert)'],['Prozent','0,2 % hinschreiben','0,2 = <b>20 %</b> (mal 100)'],['Abnahme','+20 % bei einer Abnahme','Abnahme ist negativ: <b>−20 %</b>']],
 dq:[['Oben und unten gleich herum','(f(b) − f(a)) : (a − b)','(f(b) − f(a)) : (<b>b − a</b>), beide Male „Ende minus Anfang“'],['Einheit','nur „5“','Einheit von f <b>pro</b> Einheit von x, z. B. 5 cm pro Woche'],['Im Antwortsatz','„wächst um 5 cm“','„wächst <b>im Mittel</b> um 5 cm <b>pro Woche</b>“']],
 mom:[['Reihenfolge','zuerst einsetzen, dann ableiten','zuerst <b>ableiten</b>, dann die Stelle in f′ einsetzen'],['f oder f′?','f(2) als Steigung angeben','Steigung = <b>f′(2)</b>; f(2) ist nur der y-Wert'],['Im Antwortsatz','„im Mittel“','bei f′(…) heißt es „<b>momentan</b>“ (genau zu diesem Zeitpunkt)']],
 abl:[['Zahl ohne x','7 → 7','7 → <b>0</b>: eine Zahl allein fällt weg'],['Hochzahl','x³ → 3x³','x³ → 3x<b>²</b>: Hochzahl um 1 kleiner'],['Minus','−2x³ → 6x²','−2x³ → <b>−6x²</b>: das Minus bleibt'],['Bruch und Wurzel','1/x direkt ableiten','zuerst umschreiben: 1/x = x⁻¹, √x = x^0,5']],
 tan:[['Der Punkt','y-Wert aus f′ nehmen','Punkt (x₀ | <b>f(x₀)</b>): y aus f, Steigung aus f′'],['d vergessen','y = k·x als Ergebnis','<b>d</b> mit dem Punkt ausrechnen: y₀ = k·x₀ + d']],
 extrem:[['y-Wert','x in f′ oder f″ einsetzen','den y-Wert immer aus <b>f</b> ausrechnen'],['Hoch oder Tief?','f″ < 0 → Tiefpunkt','f″ < 0 → <b>Hochpunkt</b> (☹-Bogen), f″ > 0 → Tiefpunkt'],['Ränder','beim größten Wert nur f′ = 0','im Intervall auch die <b>Ränder</b> einsetzen und vergleichen']],
 wende:[['Welche Ableitung?','f′(x) = 0 lösen','Wendestelle: <b>f″(x) = 0</b>'],['y-Wert','y aus f″','den y-Wert aus <b>f</b>']],
 mono:[['Welche Funktion?','Vorzeichen von f prüfen','Vorzeichen von <b>f′</b>: plus = steigt, minus = fällt'],['Grenzen','irgendwo aufteilen','genau an den <b>Extremstellen</b> (f′ = 0) aufteilen']],
 kruem:[['Vorzeichen','f″ > 0 → ☹','f″ > 0 → <b>☺ positiv</b> gekrümmt (Linkskurve)']],
 weg:[['Was ist was?','s′ = Beschleunigung','s′ = <b>v</b> (Geschwindigkeit), s″ = <b>a</b> (Beschleunigung)'],['Einheiten','a in m/s','v in m/s, a in <b>m/s²</b>'],['km/h','m/s · 3600','m/s <b>· 3,6</b> = km/h'],['Stillstand','s(t) = 0','Stillstand heißt <b>v(t) = 0</b>']],
 int:[['Einheit','„steigt um 3“','„steigt um 3 <b>°C pro Stunde</b>“'],['Mittel oder momentan?','bei f′(3) „im Mittel“','f′(3) → „<b>momentan</b>“, Differenzenquotient → „im Mittel“'],['Zeitpunkt oder Zeitraum','„nach 3 Stunden“ beim Intervall [1; 3]','Intervall → „<b>zwischen</b> 1 und 3 Stunden“']],
 quad:[['−b in der Formel','bei b = −4 rechnen mit −4','bei b = −4 ist −b = <b>+4</b>'],['Zwei Lösungen','nur die positive Lösung','± beachten, dann prüfen, welche <b>passt</b> (z. B. Zeit ≥ 0)']],
 rund:[['Zwischenergebnisse','früh auf 2 Stellen runden','mit <b>vollen Werten</b> weiterrechnen, erst am Ende runden'],['Wie genau?','12,3456789 m','meist <b>2 Nachkommastellen</b> oder so genau wie die Angabe']],
 einheit:[['Einheit fehlt','Ergebnis „4,5“','„4,5 <b>m/s</b>“: jede Antwort mit Einheit'],['Bei Änderungsraten','nur die Einheit von f','Einheit von f <b>pro</b> Einheit von x (€ pro Jahr)']],
 deg:[['DEG oder RAD?','sin(x²/10) im DEG-Modus','Funktionen mit sin/cos: <b>RAD</b> (Bogenmaß). Nur Winkel in Grad: DEG'],['Steigungswinkel','tan(k) rechnen','Winkel α = <b>tan⁻¹(k)</b>, Rechner auf DEG']],
 tech:[['Komma','f(x)=0,5x^2','f(x)=<b>0.5</b>x^2: GeoGebra braucht den Punkt'],['Variable','s(t)=5t^2, dann s′(t)','GeoGebra rechnet mit <b>x</b>: s(x)=5x^2, dann s\'(3)'],['Klammern','f(5)-f(1)/5-1','<b>(</b>f(5)-f(1)<b>)/(</b>5-1<b>)</b>'],['DEG/RAD','Winkelfunktionen in Grad','GeoGebra rechnet sin/cos im <b>Bogenmaß</b>']]
};
const TRAP_LAB={abs:'Absolute Änderung',rel:'Relative Änderung',dq:'Mittlere Änderungsrate',mom:'Momentane Änderungsrate',abl:'Ableiten',tan:'Tangente',extrem:'Hoch- und Tiefpunkte',wende:'Wendepunkt',mono:'Monotonie',kruem:'Krümmung',weg:'Weg & Geschwindigkeit',int:'Antwortsatz',quad:'Gleichungen',rund:'Runden',einheit:'Einheiten',deg:'DEG / RAD',tech:'GeoGebra'};
const trapSeen={};
function trapKeys(low,k){const ks=[];if(k&&FALLEN[k])ks.push(k);if(/winkel|\b(a?sin|a?cos|a?tan|arctan)\b|grad\b|bogenmaß|\bdeg\b|\brad\b/.test(low))ks.push('deg');if(/runden|gerundet|nachkomma|genau(igkeit)?\b/.test(low))ks.push('rund');if(/einheit|m\/s|km\/h|°c|€|antwortsatz/.test(low))ks.push('einheit');if(/geogebra|befehl|eintipp/.test(low))ks.push('tech');return [...new Set(ks)]}
function trapItem([t,f,r]){return `<li><b>${t}</b><span class="tw">❌ ${f}</span><span class="tr">✅ ${r}</span></li>`}
function trapHTML(k,n,title){const L=FALLEN[k];if(!L)return '';let items;if(n==null||n>=L.length)items=L;else{const i=trapSeen[k]=((trapSeen[k]??-1)+1)%L.length;items=Array.from({length:n},(_,j)=>L[(i+j)%L.length])}
 return `<div class="trap"><p class="trapT">⚠️ ${title||'Typische Falle'}${n===1?'':`: ${TRAP_LAB[k]||''}`}</p><ul>${items.map(trapItem).join('')}</ul></div>`}
function trapLine(k){const L=FALLEN[k];if(!L)return '';const i=trapSeen[k]=((trapSeen[k]??-1)+1)%L.length;const [t,f,r]=L[i];return `<span class="trapLine">⚠️ <b>Häufige Falle:</b> ${r}</span>`}
const TRAPQ=/typische[nr]? (fehler|fallen?)|häufige[nr]? fehler|fehlerquelle|(worauf|auf was) (muss|soll|sollte) ich .{0,30}(achten|aufpassen)|stolperfalle|\bfallen\b|was (wird|macht man) (oft|häufig) falsch|typisch falsch/;
function trapCtxKey(){const r=ctx&&ctx.ref;if(!r)return null;const t=r.t||r.task,p=r.part||(r.cur?{q:r.cur.q,steps:r.cur.steps||[]}:null);return bTopic(p?strip(p.q||'')+' '+(t?t.t:''):'',t?t.t:'',r.ch?r.ch.t:'',r.box||'')}
function trapAnswer(q,low){const t0=topicOf(low);let k=t0?bKey(t0)||(t0==='tech'?'tech':null):null;if(!k)k=trapKeys(low,null)[0]||null;if(!k)k=trapCtxKey();
 if(k)return `<p>Gute Frage, genau da verlieren viele Punkte. Die häufigsten Fehler bei <b>${TRAP_LAB[k]}</b>:</p>${trapHTML(k,null,'Fallen')}${k!=='rund'&&k!=='einheit'?trapHTML(['rund','einheit'][Math.random()<.5?0:1],1,'Und immer gilt'):''}<div class="bRow">${ctx&&ctx.ref&&(ctx.ref.part||ctx.ref.t)?'<button data-bq="Erklär mir die Lösung Schritt für Schritt">🪜 Lösung Schritt für Schritt</button>':''}<button data-bzero="${BASE[k]?k:'abl'}">🧱 Thema von Null erklären</button><button data-beasy="${BASE[k]?k:'abl'}">🟢 Leichte Aufgabe</button></div>`;
 return `<p>Das sind die Fallen, die bei dieser Schularbeit am meisten Punkte kosten:</p>${trapHTML('einheit',1,'Einheiten')}${trapHTML('rund',1,'Runden')}${trapHTML('mom',1,'f oder f′')}${trapHTML('extrem',1,'y-Wert')}${trapHTML('deg',1,'DEG / RAD')}<p><b>Fallen zu einem Thema:</b></p><div class="bRow">${['abl','dq','mom','extrem','tan','weg','int','tech'].map(x=>`<button data-bq="Typische Fehler: ${TRAP_LAB[x]}">${TRAP_LAB[x]}</button>`).join('')}</div>`}
const LEARNQ=/worauf|achten|aufpass|runden|einheit|wie|was|warum|wieso|erklär|rechn|lös|berechn|ableit|bestimm|tipp|hilf|prüf|ergebnis|versteh|fang|anfang|schritt|geogebra|befehl|beispiel|aufgabe|übung|kapier|check|null|extrem|tangente|leite/;
function trapAuto(q0,h){try{if(EX.run||EX.self||!h||h.includes('class="trap"')||h.includes('class="prac ')||h.includes('planList')||h.includes('Probe-SA läuft')||h.includes('Selbsttest läuft'))return '';const low=normQ(q0);if(!LEARNQ.test(low)||/^(hallo|hi|hey|danke|ok|super)/.test(low))return '';
 const t0=topicOf(low);let k=t0?bKey(t0):null;if(!k&&/ableit|leite/.test(low))k='abl';if(!k)k=trapCtxKey();const ks=trapKeys(low,k);if(!ks.length)return '';return trapHTML(ks[0],1)}catch(e){return ''}}
/* --- Haupt-Antwort --- */
function lvAnswer(q0){if(EX.run||EX.self||(ST.on&&location.hash==='#aufgaben'))return null;const q=String(q0),low=q.toLowerCase().replace(/\s+/g,' ');const m=low.match(/(leicht|einfach|mittler|mittel|mittelschwer|normal|schwer|schwierig|sa-niveau|anfänger)\w*\s+(übungs)?aufgabe|aufgabe\w*\s.{0,25}?(leicht|einfach|schwer|schwierig|mittelschwer|mittleren? (?:stufe|niveau|schwierigkeit))|(🟢|🟡|🔴)/);if(m&&!grabFn(q)){const w=m[1]||m[3]||({'🟢':'leicht','🟡':'mittel','🔴':'schwer'})[m[4]]||'';const l=/schwer|schwierig|sa-niveau/.test(w)&&!/mittelschwer/.test(w)?'h':/mittl|mittel|normal/.test(w)?'m':'e';const t0=topicOf(low.replace(m[0],' '));let k=t0?bKey(t0)||t0:null;if(!k||!(BASE[k]||LVM[k]))k=trapCtxKey()||'abl';return `<p>${l==='e'?'Hier eine leichte Aufgabe zum Reinkommen.':l==='m'?'Hier eine mittlere Aufgabe.':'Hier eine schwere Aufgabe auf SA-Niveau.'} Tipp dein Ergebnis ein und drück „Prüfen“.</p>`+pracHTML(k,l)}return null}
function botAnswer(q0){const lv=lvAnswer(q0);if(lv)return lv;const h=botAnswer1(q0);return h+trapAuto(q0,h)}
function botAnswer1(q){q=normQ(q);const low=q;
 if(EX.self||(ST.on&&location.hash==='#aufgaben'))return '<p>Der <b>Selbsttest läuft</b>. 🙈 Jetzt helfe ich bewusst nicht, damit du siehst, was du schon alleine kannst. Gib ab (bzw. beende den Selbsttest), dann gehen wir jeden Fehler gemeinsam durch.</p>';
 if(EX.run)return '<p>Die Probe-SA läuft gerade. ⏱️ Während der Zeit verrate ich nichts, das wäre ja geschummelt. Nach der Abgabe helfe ich dir bei jeder Aufgabe.</p>';
 if(/^(hallo|hi|hey|servus|grüß|guten)/.test(low)&&low.length<25)return '<p>Hallo! 👋 Wobei kann ich helfen? Du kannst mich zu jeder Aufgabe, zur Theorie oder zum Rechnen fragen.</p>'+exampleBtns();
 if(/^(danke|merci|thx|super|cool|ok)/.test(low)&&low.length<25)return '<p>Gern! Viel Erfolg bei der Schularbeit am 10. Dezember. 💪</p>';
 if(/leicht|einfach|anfänger/.test(low)&&/aufgabe|beispiel|übung/.test(low)&&ctx.ref&&!grabFn(q)){const r=ctx.ref,t=r.t||r.task,p=r.part||(r.cur?{q:r.cur.q,steps:r.cur.steps||[]}:null);const bk=bTopic(p?strip(p.q||'')+' '+(t?t.t:''):'',t?t.t+' '+(t.parts||[]).map(x=>strip(x.q||'')).join(' '):'',r.box||'',r.ch?r.ch.t:'');if(bk)return `<p>Gern! Erst ganz leicht, dann wird's schrittweise schwerer. 🙂</p>`+easyHTML(bk,true)}
 if(PLANQ.test(low))return planAnswer();
 if(TRAPQ.test(low)&&!grabFn(q))return trapAnswer(q,low);
 if(GG_ASK.test(low)&&!/wo (ist|finde)|gibt es (hier )?(ein|einen)? ?(geogebra|plotter)|kann man .*einbetten/.test(low))return ggBot(q,low);
 const c=ctxAnswer(q,low);if(c)return c;
 // Einheiten
 let m=low.match(new RegExp("("+NUMRE+")\\s*m\\/s\\s*(?:in|zu|=)?\\s*km\\/h"));if(m)return `<p>\\(${fmt(num(m[1]))}\\ \\text{m/s}\\cdot3{,}6=${fmt(num(m[1])*3.6,4)}\\ \\text{km/h}\\)</p>`;
 m=low.match(new RegExp("("+NUMRE+")\\s*km\\/h\\s*(?:in|zu|=)?\\s*m\\/s"));if(m)return `<p>\\(${fmt(num(m[1]))}\\ \\text{km/h}:3{,}6=${fmt(num(m[1])/3.6,4)}\\ \\text{m/s}\\)</p>`;
 m=low.match(new RegExp("von\\s+("+NUMRE+")\\s*(?:€|euro|kg|m|cm|l)?\\s+auf\\s+("+NUMRE+")"));if(m){const a=num(m[1]),b=num(m[2]);return `<p>Von ${fmt(a)} auf ${fmt(b)}:</p><ul><li><b>absolute Änderung:</b> \\(${fmt(b)}-${fmt(a)}=${fmt(b-a,4)}\\)</li><li><b>relative Änderung:</b> \\(\\frac{${fmt(b-a,4)}}{${fmt(a)}}\\approx${fmt((b-a)/a,4)}=${fmt((b-a)/a*100,2)}\\,\\%\\)</li></ul>`}
 {const a1=low.match(new RegExp("("+NUMRE+")\\s*m\\/s")),b1=low.match(new RegExp("("+NUMRE+")\\s*km\\/h"));if(a1&&b1&&/schneller|langsamer|mehr|weniger|vergleich|größer|kleiner/.test(low)){const v1=num(a1[1]),v2=num(b1[1]),k1=v1*3.6;return `<p>Umrechnen, dann vergleichen:</p><p>\\(${fmt(v1)}\\ \\text{m/s}\\cdot3{,}6=${fmt(k1,3)}\\ \\text{km/h}\\)</p><p><b>${Math.abs(k1-v2)<1e-9?'Beide sind gleich schnell.':k1>v2?`${fmt(v1)} m/s ist schneller (${fmt(k1,3)} km/h &gt; ${fmt(v2)} km/h).`:`${fmt(v2)} km/h ist schneller (${fmt(v2)} km/h &gt; ${fmt(k1,3)} km/h).`}</b></p>`}}
 if((/km\/h/.test(low)&&/m\/s/.test(low)||/umrechn|umwandel/.test(low)&&/km\/h|m\/s/.test(low))&&!/\d/.test(low))return `<p><b>Umrechnen:</b> \\(1\\ \\text{m/s}=3{,}6\\ \\text{km/h}\\)</p><ul><li>m/s → km/h: <b>mal 3,6</b> (20 m/s = 72 km/h)</li><li>km/h → m/s: <b>durch 3,6</b> (90 km/h = 25 m/s)</li></ul><p><small>Warum? 1 m/s = 3600 m pro Stunde = 3,6 km/h.</small></p>`;
 if(/formel(sammlung|n)?\b|spickzettel/.test(low)&&!grabFn(q))return `<p><b>∑ Formelsammlung</b></p>${FORMELN}<div class="bRow"><button data-bform>Groß öffnen</button></div>`;
 if(!grabFn(q)){const k=topicOf(low),bk=k&&bKey(k);if(bk&&(ZERO.test(low)||/beispiel (zu|für|zum|zur)|zeig (mir )?(das|mal|wie)|erklär\w*[^?]*einfach|was (ist|sind|bedeutet|heißt)/.test(low)&&ZERO.test(low)||/beispiel (zu|für|zum|zur)/.test(low)))return zeroAns(bk);if(!k&&ZERO.test(low))return zeroPick()}
 {const k=!grabFn(q)&&topicOf(low);if(k&&KB[k]&&/beispiel (zu|für|zum|zur)|zeig (mir )?(das|mal|wie)|versteh\w*[^?]*nicht|kapier|erklär\w*[^?]*einfach|lern\w* (ich|man)/.test(low)){const e=KB[k];return `<p><b>${e.t}</b></p><div class="bQ">${e.a}</div>${e.ex?`<p><b>Beispiel:</b> ${e.ex}</p>`:''}${e.tip?`<p>💡 ${e.tip}</p>`:''}${e.mode?similar(e.mode):''}`}}
 if(!grabFn(q)){const fi=FAQ.findIndex(f=>f[0].test(low));if(fi>=0)return faqHTML(fi)}
 // Gleichung lösen
 if(/lös|solve|gleichung/.test(low)&&/=/.test(q)){const s=q.replace(/^.*?(lös\w*|gleichung)\s*:?/i,'').replace(/−/g,'-');const parts=s.split('=');if(parts.length===2){try{const L=cleanFn(parts[0]).replace(/(\d),(\d)/g,'$1.$2'),Rr=cleanFn(parts[1]).replace(/(\d),(\d)/g,'$1.$2')||'0';const fl=compileF(L).f,fr=compileF(Rr.includes('x')?Rr:Rr+'+0*x').f;const r=roots(x=>fl(x)-fr(x),-100,100,40000);return `<p>\\(${fTex(L)}=${fTex(Rr)}\\)</p><p>${r.length?r.map((x,i)=>`\\(x_${i+1}\\approx${fmt(x,5)}\\)`).join(', '):'Keine Lösung zwischen −100 und 100 gefunden.'}</p>`}catch(e){}}}
 // Aufgaben
 const PRACT=/übungsaufgabe|übung|zum üben|ähnliche|(gib|stell|mach|hast du|kannst du)( mir)?( mal)? (eine|noch eine|ne|paar|ein paar|mehr)\b[^?]{0,25}(aufgabe|beispiel|übung)/;
 if(/aufgabe|beispiel|\b[12][.,]\d{2}\b|probe|gruppe [ab]/.test(low)&&!PRACT.test(low)&&!/wie funktioniert|wo finde|wo ist|wie starte|wie geht|wie lange|dauer|wie viele? punkte|note|timer|starten|abgeben/.test(low)){const ts=findTasks(q);if(ts.length===1||(ts.length&&/\b[12][.,]\d{2}\b|gruppe/.test(low)))return taskCard(ts[0],true);if(ts.length)return `<p>Meinst du eine davon?</p>${ts.map(t=>taskCard(t,false)).join('<hr>')}`}
 // Funktion
 let g=grabFn(q);if(g&&/^\s*-?[\d.,\s+\-*/^()]+\s*$/.test(q))g=null;
 if(g){LASTF=g;store.set('lastF',g)}
 else if(LASTF&&/ableit|extrem|hochpunkt|tiefpunkt|wende|nullstell|monoton|tangente|zweite|dritte|f''|f'|s'|steigung|funktionswert|wert|bei x|bei t|stelle|\bx ?=|\bt ?=|geschwindigkeit|beschleunigung|stillstand|wertetabelle|y-achse|winkel|\b[fs] ?\(|kurvendiskussion|krümmung/.test(low)&&!/eselsbrücke|merk|tipp|was ist|was sind|was bedeutet|erklär|wie (funktioniert|rechne|berechne|macht|gehe)|warum|wieso|regel/.test(low)&&(FOLLOW.test(low)||/\d/.test(low)||low.split(' ').length<=2))g=LASTF;
 if(g){try{return (g===LASTF&&!grabFn(q)?`<p><small>Zur letzten Funktion:</small></p>`:'')+ansFn(q,low,g)}catch(e){}}
 // Rechnen
 const ar=q.replace(/^(berechne|rechne|was ist|wie viel ist|wieviel ist)\s*/i,'').replace(/[=?]\s*$/,'').trim();if(/^[-\d\s+*/^().,√π:x×÷%]+$/.test(ar)&&/\d/.test(ar)&&/[-+*/^:×÷√]/.test(ar)){try{const v=math.evaluate(calcPrep(ar.replace(/:/g,'/').replace(/(\d),(\d)/g,'$1.$2').replace(/√\s*(\d+(?:\.\d+)?)/g,'sqrt($1)')));if(typeof v==='number')return `<p>\\(${tex(ar.replace(/(\d),(\d)/g,'$1.$2').replace(/:/g,'/'))}=${fmt(v,8)}\\)</p>`}catch(e){}}
 // Übung, Lernkarte
 if(PRACT.test(low)){const k=topicOf(low);if(/sa-niveau|schwer|schwierig|prüfungs|normal|schularbeit/.test(low))return similar(k&&KB[k]&&KB[k].mode||'mix');let bk=k&&bKey(k);if(!bk||!BASE[bk]){const ks=['abl','dq','mom','extrem','tan','weg','abs','rel','wende'];bk=ks[Math.floor(Math.random()*ks.length)]}return `<p>Gern! Wir starten ganz leicht, damit du reinkommst. 🙂 Wenn das klappt, geht's auf SA-Niveau.</p>`+easyHTML(bk,true)}
 if(/lernkarte|frag mich|abfragen|quiz|prüf mich|teste? mich|stell mir (\w+ ){0,3}fragen?|frage?n? stellen/.test(low)&&!/wie funktioniert|wo |seite|was bringt|wofür|wozu|wie viele/.test(low)){const k=topicOf(low);return cardQuiz(k&&KB[k]&&KB[k].deck)}
 // Seite
 for(const [re,t,a,go] of SITE)if(re.test(low)&&(/seite|wo |wie funktioniert|was ist|gibt es|finde|kann|zeig|wie geht|wie lange|dauer|wie viele|was bringt|wofür|wozu/.test(low)||low.split(' ').length<4)){if(!a)return introHTML();return `<p><b>${t}</b></p><p>${a}</p><div class="bRow">${go.map(([h,l])=>`<a class="btn" href="${h}">${l}</a>`).join('')}</div>`}
 // Begriffe
 const k=topicOf(low);if(k){const wantEx=/beispiel/.test(low),wantTip=/merk|eselsbrücke|tipp/.test(low),bk=bKey(k);return kbHTML(k,wantEx?'ex':wantTip?'tip':null)+(bk&&BASE[bk]&&!wantTip?`<div class="zeroEx"><b>Ganz einfach, mit kleinen Zahlen:</b> ${BASE[bk].mini}</div><div class="bRow"><button data-bzero="${bk}">🧱 Noch einfacher erklären</button><button data-beasy="${bk}">🟢 Leichte Aufgabe dazu</button></div>`:'')}
 const ts=findTasks(q);if(ts.length)return `<p>Dazu habe ich diese Aufgaben gefunden:</p>${ts.map(t=>taskCard(t,false)).join('<hr>')}`;
 const fz=fuzzyAnswer(q);if(fz)return fz;const sugg=fuzzy(q).slice(0,3).filter(x=>x[0]>=0.5);
 if(sugg.length)return `<p>Hm, da bin ich mir nicht ganz sicher, was du meinst. 🤔 Meintest du eines davon?</p><div class="bRow">${sugg.map(([,m])=>`<button data-bq="${esc(m.q||m.lab)}">${esc(m.lab.length>48?m.lab.slice(0,46)+'…':m.lab)}</button>`).join('')}</div><p><small>Du kannst auch einfach eine Funktion schicken, z. B. „x^3-3x“, oder eine Aufgabennummer wie „1.14“.</small></p>`;
 return `<p>Das hab ich leider nicht ganz verstanden. Das liegt an mir, nicht an dir. 🙂 Probier's gern mit anderen Worten. Ich kann zum Beispiel:</p><ul><li><b>bei Null anfangen</b> („Ich verstehe Ableiten nicht“)</li></ul><p>oder:</p><ul><li>Begriffe erklären („Was ist der Differenzenquotient?“)</li><li>rechnen („leite 0,5x^3-2x ab“, „Extrempunkte von x^3-6x^2+9x+1“, „Tangente an x^2 bei x=3“)</li><li>Aufgaben zeigen („Aufgabe 1.14“, „Probe-SA Gruppe A Aufgabe 4“)</li><li>Übungsaufgaben und Lernkarten geben</li></ul>`+exampleBtns()}
function exampleBtns(){return `<div class="bRow">${['Was ist der Differenzenquotient?','leite 0,3x^4-4,5x^3+15x^2 ab','Extrempunkte von x^3-6x^2+9x+1','Wie interpretiere ich f′(3)?','Aufgabe 1.14','Gib mir eine Übungsaufgabe'].map(q=>`<button data-bq="${esc(q)}">${esc(q)}</button>`).join('')}</div>`}
function introHTML(){return `<p>Hey! 👋 Ich bin der <b>Mathe-Bot</b>. Du kannst mich alles fragen, auch Sachen, die dir peinlich vorkommen. Hier gibt's keine dummen Fragen.</p><p><b>Du fängst bei Null an?</b> Perfekt, dann gehen wir das gemeinsam Schritt für Schritt durch, mit ganz kleinen Zahlen.</p><p>Ich kenne jede Aufgabe auf dieser Seite und kann auch rechnen (ableiten, Hoch- und Tiefpunkte, Tangenten …). Klick bei einer Aufgabe auf ✷, dann weiß ich sofort, wo du gerade bist.</p><div class="bRow"><button data-bq="Ich verstehe das nicht, fang bei Null an">🧱 Bei Null anfangen</button><button data-bq="Gib mir eine ganz leichte Übungsaufgabe">🟢 Leichte Aufgabe</button></div>`+exampleBtns()}

/* ---------- Mathe-Bot: Oberfläche ---------- */
let hist2=store.get('chat2',[]),busy=null,img=null;
function setCtx(label,text,kind,ref){ctx={label,text,kind:kind||'allg',ref:ref||null};const c=$('#ctx');if(!c)return;c.innerHTML=`<span>Bezug: <b>${esc(label)}</b></span>${ref?'<button type="button" class="ctxX" id="ctxX" title="Bezug entfernen" aria-label="Bezug entfernen">×</button>':''}`;const x=$('#ctxX');if(x)x.onclick=()=>{setCtx('Allgemein','');quick()}}
const msgHTML=x=>x.role==='user'?`<div class="msg u">${esc(x.t)}</div>`:`<div class="msg a">${fixMath(x.h)}</div>`;
function showMsgs(){const m=$('#msgs');m.innerHTML=(hist2.length?'':`<div class="msg a">${fixMath(introHTML())}</div>`)+hist2.map(msgHTML).join('');mountFigs(m);typeset(m);m.scrollTop=m.scrollHeight}
function quick(){const list=QUICK[ctx&&ctx.kind]||QUICK.allg;$('#quick').innerHTML=list.map(x=>{const [l,q]=x.includes('|')?x.split('|'):[x,x];return `<button type="button" data-q="${esc(q)}">${esc(l)}</button>`}).join('');
 $$('#quick button').forEach(b=>b.onclick=()=>{if(/^Prüf meinen/.test(b.dataset.q)){$('#botTxt').value='Mein Ergebnis: ';$('#botTxt').focus();return}send(b.dataset.q)})}
let botFull=store.get('botFull',false);function botView(){const b=$('#bot');b.classList.toggle('full',botFull);document.body.classList.toggle('botSplit',b.classList.contains('open')&&!botFull);$('#scrim').classList.toggle('on',b.classList.contains('open')&&(botFull||!matchMedia('(min-width:900px)').matches));const m=$('#botMode');if(m){m.textContent=botFull?'◧ Seitenleiste':'⤢ Vollbild';m.setAttribute('aria-pressed',String(botFull))}}
function openBot(){$('#bot').classList.add('open');botView();quick();showMsgs();quick();if(!matchMedia('(pointer:coarse)').matches)setTimeout(()=>$('#botTxt').focus(),200)}
function closeBot(){$('#bot').classList.remove('open');$('#scrim').classList.remove('on');document.body.classList.remove('botSplit')}
function addBot(h){const x={role:'bot',h};hist2.push(x);store.set('chat2',hist2.slice(-24));const m=$('#msgs');const intro=m.querySelector('.msg.a:only-child');m.insertAdjacentHTML('beforeend',msgHTML(x));const el=m.lastElementChild;mountFigs(el);typeset(el);pop(el);requestAnimationFrame(()=>{m.scrollTop=Math.max(0,el.offsetTop-m.offsetTop-8)})}
function send(text){text=String(text||'').trim();if(!text||busy)return;const m=$('#msgs');if(!hist2.length)m.innerHTML='';hist2.push({role:'user',t:text});$('#botTxt').value='';m.insertAdjacentHTML('beforeend',msgHTML({role:'user',t:text}));pop(m.lastElementChild);
 m.insertAdjacentHTML('beforeend','<div class="msg a typing" id="typing"><span></span><span></span><span></span></div>');m.scrollTop=m.scrollHeight;busy=1;
 let h;try{h=botAnswer(text)}catch(e){console.error(e);h='<p>Da ist etwas schiefgelaufen. Formuliere die Frage bitte etwas anders, z. B. „leite x^2+3x ab“.</p>'}
 setTimeout(()=>{const t=$('#typing');if(t)t.remove();busy=null;addBot(h)},RM.matches?0:380)}
function openTask(id){const t=findT(id);if(!t)return;closeBot();let target='#aufgaben';if(t.exam){EX.g=t.exam==='Gruppe A'?'A':'B';store.set('exG',EX.g);target='#probe'}else if(filt!=='alle'){filt='alle';store.set('filt',filt)}
 if(location.hash===target)route();else location.hash=target;setTimeout(()=>{const d=document.querySelector(`details.task[data-id="${CSS.escape(id)}"]`);if(d){d.open=true;d.scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'start'})}},650)}
$('#msgs').addEventListener('click',e=>{const b=e.target.closest('[data-bgg],[data-beasy],[data-bzero],[data-bq],[data-bopen],[data-bmode],[data-bcard],[data-bplot],[data-bform],a[href^="#"]');if(!b)return;if(b.dataset.bform!==undefined)return openForm();if(b.dataset.bgg)return ggSend(b.dataset.bgg.split('||'));if(b.dataset.beasy)return addBot(easyHTML(b.dataset.beasy,true));if(b.dataset.bzero)return addBot(baseHTML(b.dataset.bzero,true));
 if(b.matches('a[href^="#"]')){closeBot();return}
 if(b.dataset.bq)return send(b.dataset.bq);if(b.dataset.bopen)return openTask(b.dataset.bopen);
 if(b.dataset.bmode)return addBot(similar(b.dataset.bmode));if(b.dataset.bcard!==undefined)return addBot(cardQuiz(b.dataset.bcard||null));
 if(b.dataset.bplot){P.expr=b.dataset.bplot;store.set('pexpr',P.expr);P.x0=-5;P.x1=8;closeBot();if(location.hash==='#werkzeuge')route();else location.hash='#werkzeuge'}});

$('#botMode').onclick=()=>{botFull=!botFull;store.set('botFull',botFull);botView()};matchMedia('(min-width:900px)').addEventListener('change',()=>{if($('#bot').classList.contains('open'))botView()});botView();$('#fab').onclick=openBot;$('#formBtn').onclick=openForm;$('#formX').onclick=()=>$('#formDlg').close();$('#formDlg').addEventListener('click',e=>{if(e.target.id==='formDlg')e.target.close()});$('#botClose').onclick=closeBot;$('#scrim').onclick=closeBot;
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#bot').classList.contains('open'))closeBot()});
$('#botNew').onclick=()=>{hist2=[];store.set('chat2',[]);showMsgs()};
$('#botForm').addEventListener('submit',e=>{e.preventDefault();send($('#botTxt').value)});
$('#botTxt').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#botForm').requestSubmit()}});

setCtx('Allgemein','');
if(location.hash&&location.hash!=='#start'){try{history.replaceState(null,'','#start')}catch(e){}}
route();
}
(function(){const hd=document.querySelector('header');if(!hd)return;const set=()=>document.documentElement.style.setProperty('--hdr',hd.getBoundingClientRect().height+'px');set();if(window.ResizeObserver)new ResizeObserver(set).observe(hd)})();
