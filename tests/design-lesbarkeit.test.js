// Design-Feinschliff (22.12.2026): nichts abgeschnitten, nichts unlesbar, alles in der Flucht — auf 375/390/430 px.
// Prueft: jeder Uebungsname steht vollstaendig (kein Umbruch mitten im Wort) neben seinem Kategorie-Badge,
// Aufklappliste in voller Kartenbreite mit Stern in der Namenszeile, 5 Saetze in einer Zeile, "+" auf Hoehe der
// Rep-Felder, Auto-Satz-Hinweis und Vorgewicht mit genug Kontrast (4,5:1), Platzhalter passt, kein Ueberlauf.
// Peach-App Browser-Test — Aufruf ueber tests/run.sh (startet den lokalen Server).
const { chromium } = (()=>{try{return require('playwright')}catch(e){return require('/opt/node22/lib/node_modules/playwright')}})();
const PEACH_URL=process.env.PEACH_URL||'http://127.0.0.1:8765/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const lum=c=>{const v=c.match(/\d+/g).slice(0,3).map(x=>x/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const con=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
(async()=>{const b=await chromium.launch();const errs=[];
const d={pv__done:1,pv__v3:1,pv__bb3:1,pv__gm3:1,pv__gx48:1};
for(let w=1;w<=4;w++){d['cycle2__w'+w+'__d1__e4']={exercise:'KH Seitheben',extraSets:0,weight:'8',reps:['10','10','10']};
  d['cycle2__w'+w+'__d1__e2']={exercise:'Latzug (breit)',extraSets:2,weight:'45',reps:['8','8','8','8','8']}}
for(const W of [375,390,430]){
  const page=await (await b.newContext({viewport:{width:W,height:844}})).newPage();page.on('pageerror',e=>errs.push(e.message));
  await page.goto(PEACH_URL);
  await page.evaluate(d=>{localStorage.clear();localStorage.setItem('peach_mig_add','1');localStorage.setItem('peach_v4',JSON.stringify(d));localStorage.setItem('peach_ui',JSON.stringify({view:'training',week:5,cy:'cycle2',pt:'p4',openDays:{1:true}}));},d);
  await page.reload();await page.waitForLoadState('load');await page.waitForTimeout(200);
  const five=await page.evaluate(()=>{const r=document.querySelector('.ex-row:has(#pw-1-2) .reps-row'),f=[...r.querySelectorAll('.rep-inp')].map(e=>e.getBoundingClientRect()),c=r.lastElementChild.getBoundingClientRect(),R=r.getBoundingClientRect();
    return{n:f.length,rows:new Set(f.map(x=>Math.round(x.top))).size,over:c.right-R.right,mid:Math.abs((c.top+c.bottom)/2-(f[0].top+f[0].bottom)/2)}});
  ok(five.n===5&&five.rows===1&&five.over<=1&&five.mid<=2,W+' px: 5 Saetze in einer Zeile, Knopf auf Hoehe der Felder ('+JSON.stringify(five)+')');
  const t=await page.evaluate(()=>{const row=document.querySelector('.ex-row:has(#pw-1-4)'),a=row.querySelector('.auto-chip'),w=row.querySelector('.w-prev'),g=e=>getComputedStyle(e);
    return a&&w?{a:[g(a).color,g(a).backgroundColor],w:[g(w).color,g(row).backgroundColor],t:a.textContent}:null});
  ok(t&&t.t.includes('+1 Satz')&&con(...t.a)>=4.5&&con(...t.w)>=4.5,W+' px: Auto-Satz-Hinweis und "(zuletzt xx)" lesbar ('+(t&&con(...t.a).toFixed(1)+' / '+con(...t.w).toFixed(1))+':1)');
  const ph=await page.evaluate(()=>{const i=document.querySelector('.set-input'),c=document.createElement('canvas').getContext('2d'),s=getComputedStyle(i);c.font=getComputedStyle(i,'::placeholder').fontSize+' '+s.fontFamily;return c.measureText(i.placeholder).width<=i.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)});
  ok(ph,W+' px: Platzhalter der Einstellung passt ins Feld');
  await page.click('#pw-1-0 .pick-btn');await page.waitForFunction(()=>document.activeElement&&document.activeElement.id==='ds-1-0');
  const dd=await page.evaluate(()=>{const a=document.getElementById('dd-1-0').getBoundingClientRect(),r=document.querySelector('.ex-row:has(#pw-1-0) .ex-row-top').getBoundingClientRect();
    const o=[...document.querySelectorAll('.dropdown .drop-opt')].filter(x=>x.querySelector('.rec-star'));
    return{full:Math.abs(a.width-r.width)<=1,star:o.length>0&&o.every(x=>x.offsetHeight<50)}});
  ok(dd.full&&dd.star,W+' px: Aufklappliste in voller Kartenbreite, Stern in der Namenszeile ('+JSON.stringify(dd)+')');
  await page.keyboard.press('Escape');
  const n=await page.evaluate(()=>{const row=document.querySelector('.ex-row'),b=row.querySelector('.cat-badge'),t=row.querySelector('.pick-btn-txt');const cut=[],split=[];let tot=0;
    for(const cat in EXERCISES){b.textContent=cat;for(const n of EXERCISES[cat]){tot++;t.textContent=n;if(t.scrollWidth>t.clientWidth||t.scrollHeight>t.clientHeight+1)cut.push(n);
      for(const m of n.matchAll(/[^\s-]+/g)){const g=document.createRange();g.setStart(t.firstChild,m.index);g.setEnd(t.firstChild,m.index+m[0].length);if(new Set([...g.getClientRects()].map(q=>Math.round(q.top))).size>1){split.push(n);break}}}}
    return{tot,cut,split,ov:document.documentElement.scrollWidth>innerWidth}});
  ok(n.tot>100&&!n.cut.length,W+' px: alle '+n.tot+' Uebungsnamen vollstaendig'+(n.cut.length?' — abgeschnitten: '+n.cut.join(', '):''));
  // Ohne Google Fonts (Sandbox) ist die Ersatzschrift breiter — Wortumbruch dann nur melden
  const inter=await page.evaluate(()=>[...document.fonts].some(f=>/Inter/.test(f.family)&&f.status==='loaded'));
  if(inter)ok(!n.split.length,W+' px: kein Name mitten im Wort getrennt'+(n.split.length?': '+n.split.join(', '):''));else console.log('INFO '+W+' px: Inter nicht geladen, Wortumbruch nicht geprueft');
  ok(!n.ov,W+' px: kein seitlicher Ueberlauf');
  await page.close();
}
ok(!errs.length,'keine JS-Fehler '+errs.join(' | '));
await b.close();console.log(fails?'FAILS: '+fails:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('ABBRUCH '+e.message);process.exit(1)});
