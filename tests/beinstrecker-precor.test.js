// Beinstrecker (27.12.2026): die allgemeine "Beinstrecker Maschine" aus Zyklus 2 war immer die Precor. migBeinstrecker
// benennt die Eintraege um, damit die Vorwerte in Zyklus 3 bei "(Precor)" stehen. Panatta bleibt eine eigene Uebung.
// Peach-App Browser-Test — Aufruf ueber tests/run.sh (startet den lokalen Server).
const { chromium } = (()=>{try{return require('playwright')}catch(e){return require('/opt/node22/lib/node_modules/playwright')}})();
const PEACH_URL=process.env.PEACH_URL||'http://127.0.0.1:8765/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const sortKeys=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
(async()=>{const b=await chromium.launch();const page=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const errs=[];page.on('pageerror',e=>errs.push(e.message));
await page.goto(PEACH_URL);
const GEN='Beinstrecker Maschine',PR=GEN+' (Precor)',PA=GEN+' (Panatta)';
const M={pv__done:1,pv__v3:1,pv__bb3:1,pv__gm3:1,pv__gx48:1};
const setData=async(data,ui)=>{await page.evaluate(([d,u])=>{localStorage.clear();localStorage.setItem('peach_mig_add','1');localStorage.setItem('peach_v4',JSON.stringify(d));localStorage.setItem('peach_ui',JSON.stringify(u));},[data,ui]);await page.reload();await page.waitForTimeout(300);};
const store=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('peach_v4')));
const row=(di,ei)=>page.$eval('#pw-'+di+'-'+ei,e=>{const r=e.closest('.ex-row');return{ex:r.querySelector('.pick-btn-txt').textContent,w:(r.querySelector('.w-prev')||{}).textContent||'-',h:(r.querySelector('.phint')||{}).textContent||'-',set:(r.querySelector('.set-input')||{}).value,reps:[...r.querySelectorAll('.rep-prev')].map(x=>x.textContent).join(',')}});
const Z3={view:'training',week:1,cy:'cycle3',pt:'p4',openDays:{3:true}};
const z2={...M};for(let w=1;w<=11;w++)z2['cycle2__w'+w+'__d3__e4']={exercise:GEN,extraSets:0,weight:String(40+w),reps:['12','11']};
// a) Zyklus 3 noch ohne Auswahl  b) (Precor) in Zyklus 3 von Hand gewaehlt
for(const [n,extra] of [['ohne Auswahl',{}],['Precor von Hand gewaehlt',{'cycle3__w1__d3__e4':{exercise:PR,extraSets:0}}]]){
  await setData({...z2,...extra,['set__ex__'+GEN]:'Lehne 3'},Z3);
  const r=await row(3,4);
  ok(r.ex===PR&&r.w==='(zuletzt 51)'&&r.h==='zuletzt: Z2 W11 · Tag D'&&r.reps==='12,11'&&r.set==='Lehne 3','Z3 W1 '+n+': Precor mit Gewicht, Wiederholungen, Herkunft und Einstellung ('+JSON.stringify(r)+')');
}
let st=await store();
ok(Object.keys(z2).filter(k=>/^cycle2/.test(k)).every(k=>JSON.stringify(st[k])===JSON.stringify({...z2[k],exercise:PR})),'Alle 11 Wochen heissen Precor, Werte unveraendert');
ok(await page.evaluate(G=>{const c=JSON.parse(localStorage.getItem('peach_v4_pre_bsp')||'null');return !!c&&c['cycle2__w1__d3__e4'].exercise===G},GEN),'Sicherheitskopie peach_v4_pre_bsp mit dem Stand davor');
await page.reload();await page.waitForTimeout(300);
ok(sortKeys(await store())===sortKeys(st),'Zweiter Start aendert nichts');
// 3-Tage-Woche: Tag C, Zeile 6 (Partnerzeile)
await setData({...z2,wt__cycle3__w1:'p3'},{view:'training',week:1,cy:'p3cycle3',pt:'p3',openDays:{2:true}});
let r=await row(2,5);ok(r.ex===PR&&r.w==='(zuletzt 51)','Z3 W1 als 3-Tage-Woche: Precor mit Vorwert');
// Panatta bleibt getrennt, Auswahl unveraendert, vorhandene Precor-Einstellung bleibt
await setData({...z2,'cycle2__w5__d3__e4':{exercise:PA,extraSets:0,weight:'30',reps:['10','10']},['set__ex__'+GEN]:'Lehne 3',['set__ex__'+PR]:'Lehne 4'},Z3);
st=await store();r=await row(3,4);
ok(st['cycle2__w5__d3__e4'].exercise===PA,'Panatta-Eintrag bleibt Panatta');
ok(r.set==='Lehne 4'&&st['set__ex__'+GEN]==='Lehne 3','Vorhandene Precor-Einstellung bleibt, die alte bleibt gespeichert');
await page.click('#pw-3-4 .pick-btn');await page.waitForTimeout(120);
const opts=await page.$$eval('.dropdown .drop-opt:not(.drop-empty-opt)',e=>e.map(x=>x.getAttribute('data-val')));
ok(JSON.stringify(opts)===JSON.stringify([PA,PR,'Beinstrecker einbeinig']),'Auswahl: '+opts.join(', '));
// Backup-Import
await setData({...M},{view:'overview',week:1,cy:'cycle3',pt:'p4',openDays:{}});
await page.evaluate(d=>{window.confirm=()=>true;document.getElementById('bk-ta').value=JSON.stringify({app:'peach',v:1,data:d});impBackup()},z2);
await page.waitForTimeout(200);st=await store();
ok(st['cycle2__w11__d3__e4'].exercise===PR,'Backup-Import: allgemeiner Name wird Precor');
ok(errs.length===0,'keine JS-Fehler '+errs.join(' | '));console.log(fails?'FAILS '+fails:'ALL PASS');process.exitCode=fails?1:0;await b.close();})();
