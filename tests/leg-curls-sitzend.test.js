// Leg Curls sitzend ohne Hersteller (Screenshot 27.12.2026): Zyklus 2 lief unter "Leg Curls sitzend", Zyklus 3 unter
// "Leg Curls sitzend (Precor)" — fuer die App zwei Uebungen, deshalb fehlte in Z3 W1 der Vorwert. Es gibt davon nur
// eine Maschine: migLegCurlSitz fuehrt alles unter "Leg Curls sitzend" zusammen (Start und Backup-Import).
// Peach-App Browser-Test — Aufruf ueber tests/run.sh (startet den lokalen Server).
const { chromium } = (()=>{try{return require('playwright')}catch(e){return require('/opt/node22/lib/node_modules/playwright')}})();
const PEACH_URL=process.env.PEACH_URL||'http://127.0.0.1:8765/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const sortKeys=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
(async()=>{const b=await chromium.launch();const page=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const errs=[];page.on('pageerror',e=>errs.push(e.message));
await page.goto(PEACH_URL);
const GEN='Leg Curls sitzend',PR='Leg Curls sitzend (Precor)',LI='Leg Curls liegend (Panatta)';
const M={pv__done:1,pv__v3:1,pv__bb3:1,pv__gm3:1,pv__gx48:1};
const setData=async(data,ui)=>{await page.evaluate(([d,u])=>{localStorage.clear();localStorage.setItem('peach_mig_add','1');localStorage.setItem('peach_v4',JSON.stringify(d));localStorage.setItem('peach_ui',JSON.stringify(u));},[data,ui]);await page.reload();await page.waitForTimeout(300);};
const store=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('peach_v4')));
const row=()=>page.$eval('#pw-2-4',e=>{const r=e.closest('.ex-row');return{ex:r.querySelector('.pick-btn-txt').textContent,w:(r.querySelector('.w-prev')||{}).textContent||'-',h:(r.querySelector('.phint')||{}).textContent||'-',set:(r.querySelector('.set-input')||{}).value,reps:[...r.querySelectorAll('.rep-prev')].map(x=>x.textContent).join(',')}});
const Z3={view:'training',week:1,cy:'cycle3',pt:'p4',openDays:{2:true}};
// Zyklus 2 W1-11 allgemein, Zyklus 3 W1 von Hand auf (Precor), Einstellung unter (Precor)
const d={...M,['set__ex__'+PR]:'Hebel Einstellung 4/3, Polster 3','cycle3__w1__d2__e4':{exercise:PR,extraSets:0}};
for(let w=1;w<=11;w++)d['cycle2__w'+w+'__d2__e4']={exercise:GEN,extraSets:0,weight:String(24+w),reps:['12','11','10']};
await setData(d,Z3);
let r=await row();console.log('  ',JSON.stringify(r));
ok(r.ex===GEN,'Z3 W1: Zeile heisst "Leg Curls sitzend"');
ok(r.w==='(zuletzt 35)'&&r.h==='zuletzt: Z2 W11 · Tag C'&&r.reps==='12,11,10','Z3 W1: Gewicht, Wiederholungen und Herkunft aus Z2 W11');
ok(r.set==='Hebel Einstellung 4/3, Polster 3','Einstellung bleibt stehen');
let st=await store();
ok(!Object.values(st).some(v=>v&&typeof v==='object'&&(v.exercise===PR||v.base===PR))&&!(('set__ex__'+PR) in st),'Kein Eintrag mehr unter (Precor)');
ok(Object.keys(d).filter(k=>/^cycle2/.test(k)).every(k=>JSON.stringify(st[k])===JSON.stringify(d[k])),'Alle 11 Wochen aus Zyklus 2 unveraendert');
ok(await page.evaluate(PR=>{const c=JSON.parse(localStorage.getItem('peach_v4_pre_lcs')||'null');return !!c&&c['cycle3__w1__d2__e4'].exercise===PR},PR),'Sicherheitskopie peach_v4_pre_lcs mit dem Stand davor');
await page.reload();await page.waitForTimeout(300);
ok(sortKeys(await store())===sortKeys(st),'Zweiter Start aendert nichts');
// Woche 2 vergleicht normal
await page.evaluate(()=>{S.data['cycle3__w1__d2__e4']={exercise:'Leg Curls sitzend',extraSets:0,weight:'36',reps:['10','10','10']};save();S.week=2;render()});
r=await row();ok(r.ex===GEN&&r.w==='(zuletzt 36)'&&r.h.startsWith('zuletzt: Z3 W1'),'Z3 W2: Vorwert aus Z3 W1');
// Auswahl
await page.click('#pw-2-4 .pick-btn');await page.waitForTimeout(120);
const opts=await page.$$eval('.dropdown .drop-opt:not(.drop-empty-opt)',e=>e.map(x=>x.getAttribute('data-val')+(x.textContent.includes('★')?'*':'')));
ok(JSON.stringify(opts)===JSON.stringify([GEN+'*',LI+'*','Leg Curls liegend (Precor)*','Leg Curls stehend*','Nordic Curls']),'Auswahl: '+opts.join(', '));
ok(await page.evaluate(([G,P])=>!!TIPS[G]&&CATOF[G]==='Beinbeuger'&&!RETIRED[G]&&RETIRED[P]==='Beinbeuger',[GEN,PR]),'Tipp + Kategorie vorhanden, (Precor) nur noch als alter Name bekannt');
// Beide Schreibweisen gemischt in Zyklus 2: eine durchgehende Reihe, neuer Zyklus schlaegt sie vor
const mix={...M};for(let w=1;w<=11;w++)mix['cycle2__w'+w+'__d2__e4']={exercise:w<6?PR:GEN,extraSets:0,weight:String(24+w),reps:['12','11','10']};
await setData(mix,Z3);r=await row();
ok(r.ex===GEN&&r.w==='(zuletzt 35)','Neuer Zyklus uebernimmt "Leg Curls sitzend" samt Vorwert ohne neue Auswahl');
ok(await page.evaluate(()=>{S.cy='cycle2';S.week=6;render();return exState(2,4).prv.weight})==='29','Z2 W6: Vorwert aus W5 (vorher anderer Name)');
// Einmaliger Wechsel + beide Namen mit eigener Einstellung und Notiz
await setData({...M,'cycle2__w1__d2__e4':{exercise:GEN,extraSets:0,weight:'25',reps:['10','10','10']},
 'cycle2__w2__d2__e4':{exercise:LI,base:PR,extraSets:0,weight:'30',reps:['10','10','10']},
 'cycle2__w3__d2__e4':{exercise:GEN,base:PR,extraSets:0,weight:'26',reps:['10','10','10']},
 ['set__ex__'+GEN]:'Polster 2',['set__ex__'+PR]:'Polster 3',['tip__ex__'+GEN]:'alt',['tip__ex__'+PR]:'neu'},Z3);
st=await store();
ok(st['cycle2__w2__d2__e4'].base===GEN&&st['cycle2__w2__d2__e4'].exercise===LI&&!('base' in st['cycle2__w3__d2__e4']),'Einmaliger Wechsel: base umbenannt, base = gleiche Uebung entfernt');
ok(st['set__ex__'+GEN]==='Polster 3'&&st['set__ex__'+PR]==='Polster 2'&&st['tip__ex__'+GEN]==='neu'&&st['tip__ex__'+PR]==='alt','Zwei Einstellungen/Notizen: zuletzt gezeigte gilt, die andere bleibt gespeichert');
await page.reload();await page.waitForTimeout(300);
ok(sortKeys(await store())===sortKeys(st),'Zweiter Start tauscht nicht zurueck');
// Backup-Import mit altem Namen
await setData({...M},{view:'overview',week:1,cy:'cycle3',pt:'p4',openDays:{}});
await page.evaluate(d=>{window.confirm=()=>true;document.getElementById('bk-ta').value=JSON.stringify({app:'peach',v:1,data:d});impBackup()},d);
await page.waitForTimeout(200);st=await store();
ok(st['cycle3__w1__d2__e4'].exercise===GEN&&st['set__ex__'+GEN]==='Hebel Einstellung 4/3, Polster 3','Backup-Import: (Precor) wird umbenannt');
// Ohne betroffene Daten keine Sicherheitskopie
await setData({...M,'cycle2__w1__d2__e4':{exercise:GEN,extraSets:0,weight:'25',reps:['10','10','10']}},Z3);
ok(await page.evaluate(()=>localStorage.getItem('peach_v4_pre_lcs')===null),'Ohne (Precor)-Daten: keine Sicherheitskopie');
ok(errs.length===0,'keine JS-Fehler '+errs.join(' | '));console.log(fails?'FAILS '+fails:'ALL PASS');process.exitCode=fails?1:0;await b.close();})();
