// Kompakter Kopf beim Scrollen + deutliche Balken in der Uebersicht (22.12.2026, Version -02).
// Kopf: oben unveraendert (Rex, Wortmarke, alle Knoepfe), nach dem Scrollen eine Zeile mit Tabs + Wochenwahl,
// ohne dass Inhalt springt oder die Seite kuerzer/laenger wird; Bedienung im kompakten Zustand funktioniert.
// Balken: Ausschnitt statt ab 0 kg (130 und 140 kg sichtbar verschieden), 1 kg bleibt ein kleiner Unterschied.
// Peach-App Browser-Test — Aufruf ueber tests/run.sh (startet den lokalen Server).
const { chromium } = (()=>{try{return require('playwright')}catch(e){return require('/opt/node22/lib/node_modules/playwright')}})();
const PEACH_URL=process.env.PEACH_URL||'http://127.0.0.1:8765/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
const d={pv__done:1,pv__v3:1,pv__bb3:1,pv__gm3:1,pv__gx48:1,cyc__n:12};
const E=(ex,w)=>({exercise:ex,extraSets:0,weight:String(w),reps:['8','8','8']});
[130,130,135,140].forEach((w,i)=>d['cycle2__w'+(i+1)+'__d0__e0']=E('Hip Thrusts Langhantel',w));
[60,60,100,102].forEach((w,i)=>d['cycle2__w'+(i+1)+'__d0__e1']=E(i<2?'Kickback Maschine':'Kabel Kickback Schrägbank',w));
for(const W of [320,375,390,430,700]){
  const page=await (await b.newContext({viewport:{width:W,height:800}})).newPage();page.on('pageerror',e=>errs.push(e.message));
  await page.goto(PEACH_URL);
  await page.evaluate(d=>{localStorage.clear();localStorage.setItem('peach_mig_add','1');localStorage.setItem('peach_v4',JSON.stringify(d));localStorage.setItem('peach_ui',JSON.stringify({view:'training',week:4,cy:'cycle2',pt:'p4',openDays:{0:true}}));},d);
  await page.reload();await page.waitForLoadState('load');await page.waitForTimeout(200);
  const st=()=>page.evaluate(()=>{const q=s=>document.querySelector(s),r=e=>e.getBoundingClientRect(),vis=s=>{const e=q(s);return !!e.offsetParent&&getComputedStyle(e).visibility==='visible'},h=q('#header');
    const t=r(q('.header-right')),w=r(q('.week-nav'));
    return{c:h.classList.contains('compact'),top:r(h).top,h:r(h).height,bottom:r(h).bottom,inhalt:r(q('#content')).top+scrollY,doc:document.documentElement.scrollHeight,rex:vis('.hdr-rex'),plan:vis('.plan-group'),zyk:vis('.cycle-group'),
      platz:w.left-t.right,links:t.left,rechts:innerWidth-w.right,einzeilig:r(q('#week-label')).height<36,ov:document.documentElement.scrollWidth>innerWidth}});
  const zu=y=>page.evaluate(y=>new Promise(res=>{scrollTo(0,y);requestAnimationFrame(()=>requestAnimationFrame(res))}),y);
  const a=await st();
  ok(!a.c&&a.top===0&&a.rex&&a.plan&&a.zyk,W+' px: oben der volle Kopf mit Rex, Tagen und Zyklus ('+Math.round(a.h)+' px)');
  await page.evaluate(()=>{const s=document.getElementById('cycle-btns');s.scrollLeft=60});
  const sl=await page.evaluate(()=>document.getElementById('cycle-btns').scrollLeft);
  const off=await page.evaluate(()=>hdrOff);
  await zu(off-1);const v=await st();await zu(off);const k=await st();
  ok(!v.c&&k.c&&Math.abs(v.bottom-k.bottom)<=1.5,W+' px: Umschalten ohne Sprung der Kopf-Unterkante ('+v.bottom.toFixed(1)+' / '+k.bottom.toFixed(1)+')');
  ok(v.inhalt===a.inhalt&&k.inhalt===a.inhalt&&k.doc===a.doc,W+' px: Inhalt und Seitenhoehe bleiben gleich');
  await page.evaluate(()=>{S.week=12;render()});await zu(700);await page.waitForTimeout(300);const s=await st();
  ok(s.c&&s.top===0&&s.h<=58&&!s.rex&&!s.plan&&!s.zyk,W+' px: beim Scrollen eine Zeile ('+Math.round(s.h)+' px)');
  ok(s.platz>=2&&s.links>=8&&s.rechts>=8&&s.einzeilig&&!s.ov,W+' px: "W 12 / 12" passt neben die Tabs (Luft '+Math.round(s.platz)+' px)');
  await page.click('.week-nav .week-arrow >> nth=0');ok(await page.textContent('#week-label')==='W 11 / 12',W+' px: Pfeil im kompakten Kopf wechselt die Woche');
  await page.click('#week-label');await page.waitForTimeout(200);
  const pk=await page.evaluate(()=>{const r=document.getElementById('week-pick').getBoundingClientRect();return{o:r.top>=document.getElementById('header').getBoundingClientRect().bottom,l:r.left>=0,r:r.right<=innerWidth}});
  ok(pk.o&&pk.l&&pk.r,W+' px: Wochen-Fenster klappt unter dem kompakten Kopf auf');
  await page.click('.wk-btn >> nth=3');ok(await page.evaluate(()=>S.week===4),W+' px: Woche direkt gewaehlt');
  await zu(0);const z=await st();
  ok(!z.c&&z.rex&&Math.round(z.h)===Math.round(a.h)&&await page.evaluate(sl=>document.getElementById('cycle-btns').scrollLeft===sl,sl),W+' px: ganz oben wieder der volle Kopf, Zyklus-Leiste an derselben Stelle');
  await zu(700);await page.click('#btn-overview');ok(await page.evaluate(()=>S.view==='overview'),W+' px: Tab "Uebersicht" im kompakten Kopf');
  if(W===390){
    const ov=await page.evaluate(()=>{const e=document.querySelectorAll('.ov-day')[0].querySelectorAll('.ov-ex'),h=x=>[...x.querySelectorAll('.ov-bar-fill')].map(f=>parseInt(f.style.height));return{a:h(e[0]),b:h(e[1]),txt:document.querySelector('.ov-sub').textContent}});
    ok(ov.a[3]===100&&ov.a[0]===ov.a[1]&&ov.a[2]-ov.a[0]>=12&&ov.a[3]-ov.a[0]>=30&&ov.a[4]===0,'Balken: 130/130/135/140 kg deutlich verschieden ('+ov.a.slice(0,4).join('/')+')');
    ok(ov.b[3]===100&&ov.b[2]<100&&ov.b[2]>=80&&ov.b[0]>0&&ov.b[0]<ov.b[2],'Balken: 100 -> 102 kg bleibt ein kleiner Unterschied, andere Uebung (60 kg) darunter ('+ov.b.slice(0,4).join('/')+')');
    ok(ov.txt.includes('nicht bei 0 kg'),'Hinweis, dass die Balken nicht bei 0 kg beginnen');
    const u=await page.evaluate(()=>{const n=ovScale([130,150],false),h=ovScale([20,10],true),g=ovScale([50,50],false),o=ovScale([0,0],true),k=ovScale([1,10],false);return{n:[n(130),n(150),n(60),n(200)],h:[h(20),h(10)],g:g(50),o:o(0),k:[k(1),k(10)]}});
    ok(u.n[1]===100&&u.n[0]>=25&&u.n[0]<45&&u.n[2]===12&&u.n[3]===100,'ovScale: beste Woche 100, andere Uebung gekappt ('+u.n+')');
    ok(u.h[1]===100&&u.h[0]===25,'ovScale: weniger Hilfe = hoeherer Balken ('+u.h+')');
    ok(u.g===100&&u.o===100&&u.k[0]===25&&u.k[1]===100,'ovScale: gleichbleibend 100, 0 kg Hilfe ohne Fehler, nie unter 25 ('+u.g+'/'+u.o+'/'+u.k+')');
  }
  await page.close();
}
ok(!errs.length,'keine JS-Fehler '+errs.join(' | '));
await b.close();console.log(fails?'FAILS: '+fails:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('ABBRUCH '+e.message);process.exit(1)});
